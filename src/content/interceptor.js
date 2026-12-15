/*
 * 攔截送出：監聽輸入框的 Enter（不含 Shift+Enter、不含輸入法選字中的 Enter）與送出按鈕點擊。
 *
 * 判斷是否攔截必須是「同步」的（preventDefault 只能在事件當下呼叫），所以：
 *   1. 同步依據：模擬狀態 → 頁面上的上限提示 → 最近一次的用量快照（每 2 分鐘輪詢，
 *      且在你聚焦輸入框時會額外刷新，讓快照在送出前盡量是新的）
 *   2. 若同步判斷為「已滿」，先擋下，再非同步重新查一次用量（最多 3 秒）：
 *      - 其實已恢復 → 不排隊，提示你再按一次送出（文字仍在輸入框）
 *      - 仍然已滿 → 存入佇列，確認存檔成功後才清空輸入框
 *   3. 用量未滿，但 Gemini 正在生成回應（或這個分頁已有排隊等回應的訊息）→「生成中排隊」：
 *      存入佇列並標記 afterReply，回應完成後由 reply-queue.js 依序自動送出（設定可關閉）
 *   4. 其他情況 → 完全不干涉
 *
 * 附件：輸入區有附件時，用 GQ.attachments.collect() 取得你加入的檔案，連同文字一起排隊。
 * 對不上（例如 Google Drive 附件）或超過大小限制 → 照原本行為放行並提示。沒有文字只有附件 → 不排隊。
 */
(function (root) {
  const GQ = (root.GQ = root.GQ || {});
  const log = GQ.logger.createLogger('interceptor');
  const { MSG, TIMING, STATUS } = GQ;
  const t = GQ.t;

  let allowUntil = 0;
  let handling = false;
  // 新對話群組：同一次停留在新對話頁時排入的訊息共用一個 id，之後依序送進同一個新對話
  let newChatGroup = null;

  function onNavigate() {
    newChatGroup = null;
  }

  function currentNewChatGroup() {
    if (!GQ.text.isNewChatUrl(location.href)) return null;
    if (!newChatGroup) newChatGroup = GQ.text.uuid();
    return newChatGroup;
  }

  function allowNextSend() {
    allowUntil = Date.now() + 2000;
  }

  /** 我們的送出已派送完（click / keydown 是同步派送）→ 之後你自己按的送出照常判斷（例如生成中排隊） */
  function endAllow() {
    allowUntil = 0;
  }

  function stop(e) {
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
  }

  /** 同步判斷：目前是否應攔截 */
  function decideSync(now = Date.now()) {
    const sim = GQ.usage.simulatedStatus(now);
    if (sim) return sim.full ? { block: true, ...pickReset(sim) } : { block: false };

    const dom = GQ.usage.detectLimitFromDom(now);
    if (dom.limited) {
      return { block: true, resetAt: dom.resetAt, estimated: dom.estimated, reasons: ['dom'] };
    }
    const snap = GQ.usageState.current();
    if (snap && snap.full === true && (!snap.resetAt || snap.resetAt > now)) {
      return { block: true, ...pickReset(snap) };
    }
    return { block: false };
  }

  /** Gemini 正在生成回應（送出鈕變成停止鈕） */
  function isGenerating() {
    return !!GQ.selectors.find('stopButton');
  }

  /** 生成中排隊：這次送出要不要先排隊、等回應完成再送 */
  function shouldQueueAfterReply() {
    if (!GQ.settings.get().replyQueue) return false;
    if (GQ.text.isUsageUrl(location.href)) return false;
    // 生成中 Gemini 本來就送不出去 → 一律排隊（包括我們剛自動送出、還原流程還在收尾的時候）
    if (isGenerating()) return true;
    // 正在還原或倒數：交給 trackManualSend（你自己按送出會被偵測到並移除該項目，不會重複送）
    if (GQ.restore && GQ.restore.getCurrentId()) return false;
    return !!(GQ.replyQueue && GQ.replyQueue.hasPending());
  }

  function pickReset(snap) {
    return { resetAt: snap.resetAt, estimated: !!snap.estimated, reasons: snap.fullReasons || [] };
  }

  function onKeydown(e) {
    if (e.key !== 'Enter' || e.shiftKey || e.isComposing || e.keyCode === 229) return;
    if (!e.isTrusted) return;
    if (!GQ.selectors.closestEditor(e.target)) return;
    handleSendAttempt(e, 'enter');
  }

  function onClick(e) {
    if (!e.isTrusted) return;
    const btn = GQ.selectors.closestSendButton(e.target);
    if (!btn) return;
    handleSendAttempt(e, 'click');
  }

  // 用量已滿時 gemini.google.com 可能把送出按鈕設為 disabled，disabled 按鈕不會觸發 click，
  // 所以在 pointerdown 階段處理「disabled 的送出按鈕」
  function onPointerDown(e) {
    if (!e.isTrusted || e.button !== 0) return;
    const btn = GQ.selectors.closestSendButton(e.target);
    if (!btn || !(btn.disabled || btn.getAttribute('aria-disabled') === 'true')) return;
    handleSendAttempt(e, 'pointerdown-disabled');
  }

  function handleSendAttempt(e, via) {
    if (Date.now() < allowUntil) return; // 我們自己觸發的送出
    if (handling) {
      stop(e);
      return;
    }
    const decision = decideSync();
    const text = GQ.editor.getText();
    const reply = !decision.block && shouldQueueAfterReply();

    if (!decision.block && !reply) {
      if (text) trackManualSend(text);
      return; // 不干涉
    }
    if (!text) return; // 沒有文字可保存，維持原本行為

    let files = [];
    if (GQ.editor.hasAttachments()) {
      const got = GQ.attachments.collect();
      // 看得到附件卻一張卡片都數不到（選擇器對不上）→ 也當作無法保存，不排一則少了附件的訊息
      if (got.ok && !got.files.length) Object.assign(got, { ok: false, reason: 'untracked' });
      if (!got.ok) {
        log.info('attachments not queueable, letting through', { via, reason: got.reason });
        GQ.ui.toast(t(ATTACH_REASON_TOAST[got.reason] || 'toastHasAttachment'), { kind: 'warn', duration: 8000 });
        return; // 放行原本行為
      }
      files = got.files;
    }

    stop(e);
    handling = true;
    if (reply) {
      log.info('send queued until the response is done', { via, length: text.length, files: files.length });
    } else {
      log.info('send blocked (usage full)', {
        via,
        length: text.length,
        files: files.length,
        reasons: decision.reasons
      });
    }
    (reply ? queueAfterReply(text, files) : queueMessage(text, decision, files))
      .catch((err) => {
        log.error('queue message failed', err);
        GQ.ui.toast(t('toastSaveFailed'), { kind: 'error' });
      })
      .finally(() => {
        handling = false;
      });
  }

  const ATTACH_REASON_TOAST = {
    untracked: 'toastHasAttachment',
    'too-large': 'toastAttachmentTooLarge',
    'too-many': 'toastAttachmentTooMany'
  };
  const STAGE_ERROR_TOAST = { 'storage-full': 'toastAttachmentStorageFull' };

  async function queueMessage(text, decision, files = []) {
    // 送出前再查一次
    const fresh = await GQ.usageState.refresh({ timeout: TIMING.PRE_SEND_RECHECK_TIMEOUT_MS });
    if (fresh && fresh.full === false) {
      log.info('usage recovered on re-check, not queueing');
      GQ.ui.toast(t('toastUsageRecovered'), { kind: 'success' });
      return;
    }
    const d = fresh && fresh.full === true ? { ...pickReset(fresh) } : decision;
    let resetAt = d.resetAt;
    let estimated = d.estimated;
    if (!resetAt) {
      resetAt = Date.now() + TIMING.FALLBACK_RESET_MS;
      estimated = true;
    }

    const stageIds = await stageFiles(files);
    if (!stageIds) return;

    const res = await GQ.bg.send(MSG.QUEUE_ADD, {
      item: {
        text,
        url: location.href,
        resetAt,
        resetEstimated: !!estimated,
        reasons: d.reasons || [],
        newChatGroup: currentNewChatGroup(),
        attachments: stageIds,
        model: currentModel()
      }
    });
    if (!res || !res.ok || !res.item) {
      GQ.ui.toast(t('toastSaveFailed'), { kind: 'error' });
      return;
    }
    await clearQueued(text, files);

    const clock = GQ.i18n.formatClock(res.item.resetAt);
    GQ.ui.toast(
      (files.length
        ? t('toastQueuedWithFiles', { time: clock, count: files.length })
        : t('toastQueued', { time: clock })) + (res.item.resetEstimated ? t('estimatedSuffix') : ''),
      { kind: 'info', duration: 8000 }
    );
  }

  /** 生成中排隊：存入佇列，回應完成後由 reply-queue.js 依序送出 */
  async function queueAfterReply(text, files = []) {
    let url = location.href;
    if (GQ.text.isNewChatUrl(url)) {
      // 新對話的第一則還在生成，網址還沒變成 /app/<id> → 等它出現，排隊的訊息才知道要送去哪個對話
      url = await GQ.sender.waitForConversationUrl();
      if (!url) {
        log.warn('new chat url not found, not queueing after reply');
        GQ.ui.toast(t('toastReplyNewChatFailed'), { kind: 'warn', duration: 8000 });
        return;
      }
    }

    const stageIds = await stageFiles(files);
    if (!stageIds) return;

    const res = await GQ.bg.send(MSG.QUEUE_ADD, {
      item: { text, url, afterReply: true, attachments: stageIds, model: currentModel() }
    });
    if (!res || !res.ok || !res.item) {
      GQ.ui.toast(t('toastSaveFailed'), { kind: 'error' });
      return;
    }
    await clearQueued(text, files);
    GQ.ui.toast(
      files.length ? t('toastReplyQueuedWithFiles', { count: files.length }) : t('toastReplyQueued'),
      { kind: 'info' }
    );
  }

  /**
   * 定時送出（由 popup 觸發）：把輸入框裡的訊息排到指定時間，用量沒滿也可以用。
   * 到時間後走的流程和額度重置後一樣（再確認用量 → 確認列或自動送出），不會提早送，也不會繞過上限。
   * @returns {Promise<{ok: boolean, error?: 'busy'|'empty'|'attachments'|'save-failed', resetAt?: number}>}
   */
  async function scheduleFromEditor(at) {
    // 正在攔截，或輸入框裡是還原中的佇列訊息：不能把它當成新訊息再排一次
    if (handling || (GQ.restore && GQ.restore.getCurrentId())) return { ok: false, error: 'busy' };
    const text = GQ.editor.getText();
    if (!text) return { ok: false, error: 'empty' };
    let files = [];
    if (GQ.editor.hasAttachments()) {
      const got = GQ.attachments.collect();
      if (!got.ok || !got.files.length) return { ok: false, error: 'attachments' };
      files = got.files;
    }
    handling = true;
    try {
      const stageIds = await stageFiles(files);
      if (!stageIds) return { ok: false, error: 'save-failed' };
      const res = await GQ.bg.send(MSG.QUEUE_ADD, {
        item: {
          text,
          url: location.href,
          scheduledAt: Number(at),
          resetAt: Number(at),
          resetEstimated: false,
          reasons: ['scheduled'],
          newChatGroup: currentNewChatGroup(),
          attachments: stageIds,
          model: currentModel()
        }
      });
      if (!res || !res.ok || !res.item) {
        GQ.ui.toast(t('toastSaveFailed'), { kind: 'error' });
        return { ok: false, error: 'save-failed' };
      }
      await clearQueued(text, files);
      log.info('scheduled', { length: text.length, files: files.length });
      GQ.ui.toast(t('toastScheduled', { time: GQ.i18n.formatClock(res.item.resetAt) }), { kind: 'info', duration: 8000 });
      return { ok: true, resetAt: res.item.resetAt };
    } catch (err) {
      log.error('schedule failed', err);
      return { ok: false, error: 'save-failed' };
    } finally {
      handling = false;
    }
  }

  /** 排隊當下選的模型（設定關閉或讀不到就不記）；還原時切回去 */
  function currentModel() {
    if (!GQ.settings.get().restoreModel || !GQ.model) return null;
    try {
      return GQ.model.current();
    } catch (_) {
      return null;
    }
  }

  /** 附件先交給 SW 暫存。失敗回傳 null（不排隊，輸入框與附件都保持原樣） */
  async function stageFiles(files) {
    if (!files.length) return [];
    const staged = await GQ.attachments.stageAll(files);
    if (!staged.error) return staged.ids;
    log.warn('stage attachments failed', { error: staged.error });
    GQ.ui.toast(t(STAGE_ERROR_TOAST[staged.error] || 'toastAttachmentSaveFailed'), {
      kind: 'error',
      duration: 8000
    });
    return null;
  }

  /** 已確認存檔成功，才清空輸入框與附件 */
  async function clearQueued(text, files) {
    // 若等待期間內容被改過，就不清空
    if (GQ.text.sameText(GQ.editor.getText(), text)) {
      const cleared = await GQ.editor.clear();
      if (!cleared) GQ.ui.toast(t('toastClearFailed'), { kind: 'warn' });
    } else {
      GQ.ui.toast(t('toastEditorChangedNotCleared'), { kind: 'warn' });
    }
    // 附件也移除（等待期間附件數被改過就不動）
    if (files.length) {
      const removed = GQ.attachments.count() === files.length && (await GQ.attachments.removeAll());
      if (!removed) GQ.ui.toast(t('toastAttachmentsNotRemoved'), { kind: 'warn', duration: 8000 });
    }
  }

  /** 你在額度可用時手動送出了與佇列中相同的內容 → 確認送出後將該項目標記為已送出 */
  function trackManualSend(text) {
    const key = GQ.text.conversationKey(location.href);
    const match = GQ.queueCache
      .get()
      .find(
        (it) =>
          it.status !== STATUS.SENT &&
          !it.claim &&
          GQ.text.conversationKey(it.url) === key &&
          GQ.text.sameText(it.text, text)
      );
    if (!match) return;
    const before = GQ.sender.snapshotMessages();
    GQ.sender.detectSent(text, before).then((r) => {
      if (!r.ok) return;
      log.info('manual send of queued text detected', { id: match.id });
      GQ.bg
        .send(MSG.QUEUE_MARK_SENT_BY_TEXT, { id: match.id, by: 'manual' })
        .then(() => GQ.ui.toast(t('toastManualSendDetected'), { kind: 'success' }))
        .catch(() => {});
    });
  }

  function install() {
    // capture 階段掛在 window：會在 gemini.google.com（Angular 元件）處理之前執行
    window.addEventListener('keydown', onKeydown, true);
    window.addEventListener('pointerdown', onPointerDown, true);
    window.addEventListener('click', onClick, true);
    log.debug('interceptor installed');
  }

  // _handleSendAttempt：測試頁用（合成的鍵盤事件不是 isTrusted）
  GQ.interceptor = {
    install,
    allowNextSend,
    endAllow,
    decideSync,
    isGenerating,
    onNavigate,
    scheduleFromEditor,
    _handleSendAttempt: handleSendAttempt
  };
})(globalThis);
