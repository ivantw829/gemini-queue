/*
 * 生成中排隊：Gemini 回應生成中按送出時，interceptor.js 會把訊息存入佇列（item.afterReply）。
 * 這個模組在同一個分頁等回應完成（停止鈕消失並穩定一段時間），再把下一則交給 restore.js
 * 以自動模式送出（3 秒倒數，可取消）。送出後等下一則回應完成，再送下一則，依排入順序。
 *
 * 只處理「這個分頁、目前這個對話」排入的項目；切到別的對話時暫停，切回來後繼續。
 * 輸入框有你正在打的內容時不送，等你送出（會排到最後）或清空後再繼續。
 * 輸入框上方會顯示一個小提示列，可以取消下一則或全部清除。
 */
(function (root) {
  const GQ = (root.GQ = root.GQ || {});
  const log = GQ.logger.createLogger('reply');
  const { MSG, STATUS, TIMING } = GQ;
  const t = GQ.t;
  const keyOf = (url) => GQ.text.conversationKey(url);

  let installed = false;
  let myTabId = null;
  let timer = null;
  let idleSince = 0; // 停止鈕從什麼時候開始一直不在
  let sentAt = 0; // 上一則送出的時間（還沒看到生成開始前不送下一則）
  let startedAt = 0; // 上一則開始還原（倒數）的時間
  let genSeenAt = 0; // 最近一次看到停止鈕的時間
  let starting = false;
  let chipKey = '';

  /** 這個分頁、目前對話中等回應的項目（依排入順序，含送出中的） */
  function pending() {
    if (myTabId == null) return [];
    const key = keyOf(location.href);
    return GQ.queueCache
      .get()
      .filter(
        (it) =>
          it.afterReply &&
          it.afterReply.tabId === myTabId &&
          it.status === STATUS.READY &&
          !it.draft &&
          !it.manualOnly &&
          keyOf(it.url) === key
      ); // 佇列已依送出順序排好（含你在工具列小視窗調整過的順序），和 REPLY_NEXT 一致
  }

  function hasPending() {
    return pending().length > 0;
  }

  function composerEmpty() {
    return !!GQ.editor.getEditor() && GQ.editor.isEmpty() && GQ.attachments.count() === 0;
  }

  function hideChip() {
    if (chipKey) GQ.ui.hideChip();
    chipKey = '';
  }

  function renderChip(items) {
    // 倒數或確認列顯示時，由確認列說明，不重複顯示
    if (GQ.restore.getCurrentId()) {
      hideChip();
      return;
    }
    const busy = !GQ.interceptor.isGenerating() && !composerEmpty();
    const message = t(busy ? 'chipReplyEditorBusy' : 'chipReplyPending', { count: items.length });
    const sub = GQ.text.preview(items[0].text, 40);
    const key = [message, sub, ...items.map((i) => i.id + (i.claim ? '*' : ''))].join('|');
    if (key === chipKey) return;
    chipKey = key;
    const buttons = [
      {
        id: 'skip',
        label: t('btnSkipNext'),
        disabled: !!items[0].claim,
        onClick: () => remove([items[0].id])
      }
    ];
    if (items.length > 1) {
      buttons.push({
        id: 'clear',
        label: t('btnClearReplyQueue'),
        onClick: () => remove(items.filter((i) => !i.claim).map((i) => i.id))
      });
    }
    GQ.ui.setChip({ message, sub, buttons });
  }

  async function remove(ids) {
    if (!ids.length) return;
    log.info('reply queue items removed', { count: ids.length });
    for (const id of ids) {
      try {
        await GQ.bg.send(MSG.QUEUE_DELETE, { id });
      } catch (e) {
        log.warn('remove failed', { error: e.message });
      }
    }
    GQ.ui.toast(t('toastReplyRemoved', { count: ids.length }), { kind: 'info' });
  }

  function stopTimer() {
    if (timer) clearInterval(timer);
    timer = null;
  }

  function ensureTimer() {
    if (!timer) timer = setInterval(tick, TIMING.REPLY_POLL_MS);
  }

  function tick() {
    const items = pending();
    if (!items.length) {
      stopTimer();
      hideChip();
      idleSince = 0;
      return;
    }
    renderChip(items);

    const now = Date.now();
    if (GQ.interceptor.isGenerating()) {
      idleSince = 0;
      sentAt = 0;
      genSeenAt = now;
      return;
    }
    if (!idleSince) idleSince = now;
    if (now - idleSince < TIMING.REPLY_IDLE_MS) return;
    // 剛送出，還沒看到生成開始（停止鈕可能晚一點才出現）→ 再等一下
    if (sentAt && now - sentAt < TIMING.REPLY_AFTER_SEND_WAIT_MS) return;
    if (starting || GQ.restore.getCurrentId() || GQ.ui.isBarOpen()) return;
    if (!composerEmpty()) return; // 你正在輸入框打字或加了附件，等你送出或清空
    if (items.every((i) => i.claim)) return;
    startNext();
  }

  async function startNext() {
    starting = true;
    try {
      const res = await GQ.bg.send(MSG.REPLY_NEXT, { url: location.href });
      // 查詢期間狀態可能變了：開始生成、你開始打字、或已有還原在進行
      if (!res || !res.item) return;
      if (GQ.interceptor.isGenerating() || !composerEmpty() || GQ.restore.getCurrentId()) return;
      log.info('response done, sending next queued message', { id: res.item.id });
      hideChip();
      startedAt = Date.now();
      GQ.restore.start(res.item, 'auto');
    } catch (e) {
      log.warn('reply next failed', { error: e.message });
    } finally {
      starting = false;
    }
  }

  /**
   * 佇列有變動、或一次還原結束時呼叫（由 main.js / restore.js）。
   * sent：剛送出一則 → 從現在重新計算回應是否完成
   */
  function refresh({ sent = false } = {}) {
    if (!installed) return;
    // 剛送出一則：如果送出過程中已經看到生成開始，就不必再等它出現
    if (sent) sentAt = genSeenAt > startedAt ? 0 : Date.now();
    idleSince = 0;
    if (chipKey) chipKey += '~'; // 強制重畫
    if (hasPending()) ensureTimer();
    tick();
  }

  /** SPA 換頁：只處理目前對話的項目 */
  function onNavigate() {
    idleSince = 0;
    sentAt = 0;
    refresh();
  }

  function install() {
    if (installed) return;
    installed = true;
    GQ.bg
      .send(MSG.TAB_INFO, {})
      .then((res) => {
        myTabId = res && res.tabId != null ? res.tabId : null;
        refresh();
      })
      .catch((e) => log.warn('tab info failed', { error: e.message }));
  }

  GQ.replyQueue = { install, refresh, onNavigate, hasPending, _tick: tick };
})(globalThis);
