/*
 * Popup：顯示用量、重置倒數、佇列清單（刪除 / 編輯 / 立即嘗試）。
 */
(function () {
  const { STORAGE_KEYS: K, MSG, STATUS } = GQ;
  const t = GQ.t;
  const { formatClock, formatCountdown } = GQ.i18n;

  let queue = [];
  let usage = null;
  let keepalive = null; // 自動重設狀態
  let update = null; // 新版本檢查狀態
  let autoReset = false;
  let pollMs = 2 * 60 * 1000; // 用量輪詢間隔（估計下次檢查時間用）
  let alarmAt = null; // 自動重設 alarm 的排程時間
  let staleRequestedAt = 0; // 上次因為快照過時而要求重抓的時間
  let sourceNote = ''; // 暫時提示（例如沒有開著的 gemini.google.com 分頁）
  const editing = new Set(); // 正在編輯的項目 id（重繪時保留狀態）

  GQ.i18n.applyI18n(document);

  function send(type, payload = {}) {
    return chrome.runtime.sendMessage({ type, ...payload });
  }

  // ───────────── 用量 ─────────────

  function renderMeter(el, bucket) {
    const pctEl = el.querySelector('.pct');
    const fill = el.querySelector('.fill');
    const reset = el.querySelector('.reset');
    if (!bucket || bucket.pct == null) {
      pctEl.textContent = '--';
      fill.style.width = '0';
      reset.textContent = '';
      return;
    }
    const pct = Math.round(bucket.pct);
    pctEl.textContent = `${pct}%`;
    fill.style.width = `${Math.min(100, pct)}%`;
    fill.classList.toggle('full', pct >= 100);
    reset.textContent = bucket.resetsAt
      ? t('usageResetAt', { time: formatClock(bucket.resetsAt), countdown: formatCountdown(bucket.resetsAt - Date.now()) })
      : '';
  }

  function renderUsage() {
    renderMeter(document.getElementById('sessionMeter'), usage && usage.session);
    renderMeter(document.getElementById('weeklyMeter'), usage && usage.weekly);

    const status = document.getElementById('usageStatus');
    const source = document.getElementById('usageSource');
    status.className = 'status-line';
    if (!usage) {
      status.textContent = sourceNote || t('usageUnknownOpenGemini');
      source.textContent = '';
      return;
    }
    if (GQ.session.staleAfterReset(usage)) {
      status.textContent = t('usageResetPassed');
    } else if (usage.full === true) {
      status.classList.add('full');
      status.textContent =
        t('usageFullUntil', {
          time: formatClock(usage.resetAt),
          countdown: formatCountdown(usage.resetAt - Date.now())
        }) + (usage.estimated ? t('estimatedSuffix') : '');
    } else if (usage.full === false) {
      status.classList.add('ok');
      status.textContent = t('usageAvailable');
    } else if (usage.source === 'dom' && !usage.error) {
      status.classList.add('ok');
      status.textContent = t('usageDomStandby');
    } else {
      status.textContent = t('usageUnknown');
    }
    const srcKey = {
      api: 'sourceApi',
      'api+dom': 'sourceApiDom',
      dom: 'sourceDom',
      simulated: 'sourceSimulated',
      none: 'sourceNone'
    }[usage.source] || 'sourceNone';
    const ago = Math.max(0, Math.round((Date.now() - usage.fetchedAt) / 60000));
    source.textContent =
      t('usageSourceLine', { source: t(srcKey), ago }) +
      (usage.error ? ` · ${t('usageEndpointError')}` : '') +
      (sourceNote ? ` · ${sourceNote}` : '');
  }

  // ───────────── 佇列 ─────────────

  function badgeFor(item) {
    if (item.claim) return { cls: 'sending', label: t('statusSending') };
    if (item.keepalive) return { cls: 'keepalive', label: t('popupKeepaliveTag') };
    if (item.draft && item.status === STATUS.READY) return { cls: 'draft', label: t('popupDraftTag') };
    if (item.afterReply && item.status === STATUS.READY) return { cls: 'reply', label: t('statusAfterReply') };
    return (
      {
        [STATUS.WAITING]: { cls: 'waiting', label: t('statusWaiting') },
        [STATUS.READY]: { cls: 'ready', label: t('statusReady') },
        [STATUS.FAILED]: { cls: 'failed', label: t('statusFailed') }
      }[item.status] || { cls: '', label: item.status }
    );
  }

  function convLabel(url) {
    try {
      const u = new URL(url);
      const p = GQ.text.stripAccountPrefix(u.pathname);
      if (GQ.text.isNewChatUrl(url)) return p.startsWith('/gem/') ? t('convGem') : t('convNew');
      const parts = p.split('/').filter(Boolean);
      const id = parts[parts.length - 1] || p;
      return id.slice(0, 8) + '…';
    } catch (_) {
      return url;
    }
  }

  function errorText(code) {
    const map = {
      'tab-closed-during-send': 'errTabClosed',
      'send-interrupted': 'errInterrupted',
      'not-detected': 'errNotDetected',
      'send-button-unavailable': 'errSendButton',
      'conversation-missing': 'reasonConversationMissing',
      'not-sent': 'reasonNotSent',
      uncertain: 'reasonUncertain',
      'fill-failed': 'reasonFillFailed',
      'editor-missing': 'reasonEditor',
      'stale-limit': 'reasonStaleLimit',
      duplicate: 'reasonDuplicate',
      'new-chat-url-unknown': 'reasonNewChatUrl',
      'attach-failed': 'reasonAttachFailed',
      'attachments-missing': 'reasonAttachmentsMissing',
      'composer-has-attachments': 'reasonComposerHasAttachments',
      'draft-save-failed': 'reasonGeneric',
      generic: 'reasonGeneric'
    };
    return map[code] ? t(map[code]) : t('errGeneric', { code });
  }

  function renderQueue() {
    const list = document.getElementById('queueList');
    const tpl = document.getElementById('itemTpl');
    const active = queue.filter((i) => i.status !== STATUS.SENT);
    const countable = active.filter((i) => !i.keepalive);
    document.getElementById('queueCount').textContent = countable.length ? String(countable.length) : '';
    document.getElementById('queueEmpty').hidden = active.length > 0;

    // 保留正在編輯的 textarea 內容
    const drafts = {};
    list.querySelectorAll('.item').forEach((li) => {
      const ta = li.querySelector('.editor');
      if (!ta.hidden) drafts[li.dataset.id] = ta.value;
    });
    list.textContent = '';

    for (const item of active) {
      const li = tpl.content.firstElementChild.cloneNode(true);
      GQ.i18n.applyI18n(li);
      li.dataset.id = item.id;
      const b = badgeFor(item);
      const badge = li.querySelector('.badge');
      badge.textContent = b.label;
      badge.classList.add(b.cls);
      const conv = li.querySelector('.conv');
      conv.textContent = convLabel(item.url);
      conv.href = item.url;
      conv.title = item.url;
      li.querySelector('.time').textContent = formatClock(item.createdAt);
      li.querySelector('.text').textContent = item.text;

      const atts = item.attachments || [];
      if (atts.length) {
        const files = li.querySelector('.files');
        files.hidden = false;
        files.textContent = t('popupFiles', {
          count: atts.length,
          size: GQ.text.formatBytes(atts.reduce((n, a) => n + (a.size || 0), 0)),
          names: atts.map((a) => a.name).join('、')
        });
        files.title = files.textContent;
      }

      const meta = li.querySelector('.meta');
      if (item.status === STATUS.WAITING) {
        meta.textContent = t('metaResetAt', {
          time: formatClock(item.resetAt),
          countdown: formatCountdown(item.resetAt - Date.now())
        });
        if (item.resetEstimated) {
          const est = document.createElement('span');
          est.className = 'est';
          est.textContent = t('estimatedSuffix');
          meta.appendChild(est);
        }
        if (item.checkGaveUp) meta.textContent += ' · ' + t('metaGaveUp');
      } else if (item.status === STATUS.READY && item.afterReply) {
        meta.textContent = t('metaAfterReply');
      } else if (item.status === STATUS.READY) {
        meta.textContent = item.unverified ? t('metaReadyUnverified') : t('metaReady');
      }
      meta.dataset.resetAt = item.status === STATUS.WAITING ? item.resetAt : '';
      meta.dataset.estimated = item.resetEstimated ? '1' : '';

      if (item.lastError) {
        const err = li.querySelector('.error');
        err.hidden = false;
        err.textContent = errorText(item.lastError);
      }

      const sending = !!item.claim;
      li.querySelectorAll('button').forEach((btn) => (btn.disabled = sending));
      // 生成中排隊的項目由原分頁在回應完成後送出，不提供「立即嘗試」
      if (item.afterReply && item.status === STATUS.READY) li.querySelector('.btn-try').hidden = true;
      wireItem(li, item);
      if (editing.has(item.id)) enterEdit(li, item, drafts[item.id]);
      list.appendChild(li);
    }
  }

  function enterEdit(li, item, draft) {
    editing.add(item.id);
    const ta = li.querySelector('.editor');
    ta.hidden = false;
    ta.value = draft ?? item.text;
    li.querySelector('.text').hidden = true;
    li.querySelector('.btn-edit').hidden = true;
    li.querySelector('.btn-try').hidden = true;
    li.querySelector('.btn-save').hidden = false;
    li.querySelector('.btn-cancel-edit').hidden = false;
  }

  function wireItem(li, item) {
    li.querySelector('.btn-edit').addEventListener('click', () => {
      enterEdit(li, item);
      li.querySelector('.editor').focus();
    });
    li.querySelector('.btn-cancel-edit').addEventListener('click', () => {
      editing.delete(item.id);
      renderQueue();
    });
    li.querySelector('.btn-save').addEventListener('click', async () => {
      const text = li.querySelector('.editor').value;
      if (!text.trim()) return;
      const res = await send(MSG.QUEUE_UPDATE, { id: item.id, text });
      if (res && res.ok) editing.delete(item.id);
      else alert(t('popupSaveFailed'));
      renderQueue();
    });
    li.querySelector('.btn-try').addEventListener('click', async () => {
      await send(MSG.QUEUE_TRY_NOW, { id: item.id });
      window.close();
    });
    const del = li.querySelector('.btn-delete');
    let confirmTimer = null;
    del.addEventListener('click', async () => {
      if (!del.classList.contains('confirming')) {
        del.classList.add('confirming');
        del.textContent = t('btnDeleteConfirm');
        confirmTimer = setTimeout(() => {
          del.classList.remove('confirming');
          del.textContent = t('btnDelete');
        }, 3000);
        return;
      }
      clearTimeout(confirmTimer);
      editing.delete(item.id);
      await send(MSG.QUEUE_DELETE, { id: item.id });
    });
  }

  // ───────────── 自動重設 ─────────────

  function renderKeepalive() {
    const el = document.getElementById('keepaliveStatus');
    if (!autoReset) {
      el.hidden = true;
      return;
    }
    el.hidden = false;
    const st = keepalive || {};
    const s = GQ.session.keepaliveStatus(usage, st, { queue, alarmAt, pollMs });
    const time = s.time ? formatClock(s.time) : '?';
    let text = {
      paused: () => t('popupKeepalivePaused'),
      sending: () => t('popupKeepaliveSending'),
      next: () => t('popupKeepaliveNext', { time }),
      'weekly-full': () => t('popupKeepaliveWeeklyFull', { time }),
      'no-data': () => t('popupKeepaliveNoData'),
      'queue-busy': () => t('popupKeepaliveQueueBusy'),
      cooldown: () => t('popupKeepaliveCooldown', { time }),
      soon: () => (s.time ? t('popupKeepaliveSoon', { time }) : t('popupKeepaliveSoonNoTime'))
    }[s.kind]();
    if (st.lastError) text += ' · ' + t('popupKeepaliveLastError', { reason: errorText(st.lastError) });
    el.textContent = text;
  }

  /** 快照的重置時間已經過了 → 請 SW 叫 gemini.google.com 分頁重抓（最多每 30 秒一次） */
  function refreshIfStale() {
    if (!GQ.session.staleAfterReset(usage) || Date.now() - staleRequestedAt < 30000) return;
    staleRequestedAt = Date.now();
    send(MSG.USAGE_REFRESH_REQUEST).catch(() => {});
  }

  async function loadAlarm() {
    try {
      const a = await chrome.alarms.get(GQ.ALARMS.KEEPALIVE);
      alarmAt = a ? a.scheduledTime : null;
    } catch (_) {
      alarmAt = null;
    }
  }

  // 每秒只更新倒數文字，不整個重繪（避免打斷編輯）
  function tick() {
    refreshIfStale();
    if (autoReset) loadAlarm();
    renderUsage();
    renderKeepalive();
    document.querySelectorAll('.item .meta').forEach((meta) => {
      const resetAt = Number(meta.dataset.resetAt);
      if (!resetAt) return;
      const li = meta.closest('.item');
      const item = queue.find((i) => i.id === li.dataset.id);
      if (!item) return;
      meta.textContent = t('metaResetAt', {
        time: formatClock(resetAt),
        countdown: formatCountdown(resetAt - Date.now())
      });
      if (meta.dataset.estimated) {
        const est = document.createElement('span');
        est.className = 'est';
        est.textContent = t('estimatedSuffix');
        meta.appendChild(est);
      }
      if (item.checkGaveUp) meta.textContent += ' · ' + t('metaGaveUp');
    });
  }

  // ───────────── 新版本／已更新提示 ─────────────

  function renderUpdate() {
    const box = document.getElementById('updateNotice');
    const current = chrome.runtime.getManifest().version;
    const st = update || {};
    let kind = null;
    if (st.latest && GQ.version.compare(st.latest, current) > 0 && st.dismissedVersion !== st.latest) kind = 'newer';
    else if (st.updatedFrom && GQ.version.compare(current, st.updatedFrom) > 0) kind = 'updated';
    box.hidden = !kind;
    if (!kind) return;
    const howto = box.querySelector('.howto');
    const changes = box.querySelector('.changes');
    const version = kind === 'newer' ? st.latest : current;
    box.querySelector('.msg').textContent = t(kind === 'newer' ? 'updateAvailable' : 'updateDone', { version });
    // 有新版本：如何更新＋新版改了什麼；已更新：只看這版改了什麼
    howto.hidden = kind !== 'newer';
    howto.textContent = t('updateHowTo');
    howto.href = GQ.version.UPDATE_GUIDE_URL;
    changes.textContent = t('updateChanges');
    changes.href = GQ.version.changesUrl(t('htmlLang'), version);
    box.dataset.kind = kind;
  }

  document.querySelector('#updateNotice .close').addEventListener('click', () => {
    const kind = document.getElementById('updateNotice').dataset.kind;
    if (kind) send(MSG.UPDATE_DISMISS, { kind });
  });
  document.querySelector('#updateNotice .changes').addEventListener('click', () => {
    if (document.getElementById('updateNotice').dataset.kind === 'updated') send(MSG.UPDATE_DISMISS, { kind: 'updated' });
  });

  // ───────────── 初始化 ─────────────

  async function init() {
    document.getElementById('version').textContent = 'v' + chrome.runtime.getManifest().version;
    const data = await chrome.storage.local.get([K.QUEUE, K.USAGE, K.KEEPALIVE, K.UPDATE]);
    update = data[K.UPDATE] || null;
    renderUpdate();
    queue = data[K.QUEUE] || [];
    usage = data[K.USAGE] || null;
    keepalive = data[K.KEEPALIVE] || null;
    const settings = await GQ.settings.load();
    autoReset = settings.autoReset;
    pollMs = settings.pollMinutes * 60 * 1000;
    await loadAlarm();
    refreshIfStale();
    document.getElementById('autoSendWarning').hidden = !settings.autoSend;
    renderKeepalive();
    renderUsage();
    renderQueue();
    setInterval(tick, 1000);

    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== 'local') return;
      if (changes[K.QUEUE]) {
        queue = changes[K.QUEUE].newValue || [];
        renderQueue();
      }
      if (changes[K.USAGE]) {
        usage = changes[K.USAGE].newValue || null;
        renderUsage();
      }
      if (changes[K.SETTINGS]) {
        const ns = changes[K.SETTINGS].newValue || {};
        document.getElementById('autoSendWarning').hidden = !ns.autoSend;
        autoReset = !!ns.autoReset;
        if (ns.pollMinutes) pollMs = ns.pollMinutes * 60 * 1000;
        renderKeepalive();
      }
      if (changes[K.KEEPALIVE]) {
        keepalive = changes[K.KEEPALIVE].newValue || null;
        renderKeepalive();
      }
      if (changes[K.UPDATE]) {
        update = changes[K.UPDATE].newValue || null;
        renderUpdate();
      }
    });

    document.getElementById('openOptions').addEventListener('click', () => chrome.runtime.openOptionsPage());
    const refreshBtn = document.getElementById('refresh');
    async function triggerRefresh() {
      if (refreshBtn.disabled) return;
      refreshBtn.disabled = true;
      sourceNote = t('usageFetchingPage');
      renderUsage();
      try {
        const res = await send(MSG.USAGE_REFRESH_REQUEST);
        if (res && res.snapshot) usage = res.snapshot;
        sourceNote = res && res.noTab ? t('usageNeedTab') : '';
        renderUsage();
      } finally {
        refreshBtn.disabled = false;
      }
    }
    refreshBtn.addEventListener('click', triggerRefresh);

    // 初次開啟或尚未抓到 /usage 結構化百分比時，自動觸發一次背景讀取
    if (!usage || (!usage.session && !usage.weekly && usage.source !== 'simulated')) {
      triggerRefresh();
    }
  }

  init();
})();
