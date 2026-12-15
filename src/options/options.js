/*
 * Options：自動送出、通知、輪詢頻率、自動重設、debug log、模擬用量已滿、清除所有資料。
 * 版面是左側區塊導覽加右側內容（見 options.css），控制項 id 與儲存邏輯跟舊版相同。
 */
(function () {
  const { STORAGE_KEYS: K, MSG } = GQ;
  const t = GQ.t;
  const $ = (id) => document.getElementById(id);

  GQ.i18n.applyI18n(document);
  document.title = t('optionsTitle');
  $('version').textContent = 'v' + chrome.runtime.getManifest().version;
  $('guideLink').href = GQ.version.GUIDE_URL;
  $('guideLink').textContent = t('optGuideLink');

  // ───────────── 區塊導覽：標示目前捲到哪一區 ─────────────

  const nav = $('sideNav');
  nav.setAttribute('aria-label', t('optNavLabel'));
  const navLinks = [...nav.querySelectorAll('a[href^="#"]')];
  const navSections = navLinks.map((a) => $(a.getAttribute('href').slice(1)));
  let navCurrent = null;
  let navLock = null; // 點了導覽之後、捲動完成之前，標示固定在被點的那一項
  let navLockTimer = null;

  function setNavCurrent(idx) {
    if (idx === navCurrent) return;
    navCurrent = idx;
    navLinks.forEach((a, i) => {
      if (i === idx) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
    // 窄版的導覽是橫向捲動列，把目前項目帶進可見範圍
    if (nav.scrollWidth > nav.clientWidth) {
      const a = navLinks[idx];
      nav.scrollTo({ left: a.offsetLeft - (nav.clientWidth - a.offsetWidth) / 2, behavior: 'smooth' });
    }
  }

  function updateNav() {
    if (navLock !== null) return;
    // 目前區塊：頂端已捲過基準線的最後一個；捲到頁尾時一律算最後一區（它可能短到碰不到基準線）
    const navBottom = nav.getBoundingClientRect().bottom;
    const line = navBottom < 120 ? navBottom + 24 : 120;
    let idx = 0;
    navSections.forEach((sec, i) => {
      if (sec.getBoundingClientRect().top <= line) idx = i;
    });
    const doc = document.documentElement;
    if (window.innerHeight + window.scrollY >= doc.scrollHeight - 2) idx = navSections.length - 1;
    setNavCurrent(idx);
  }

  function unlockNav() {
    clearTimeout(navLockTimer);
    navLock = null;
  }

  // 自己處理點擊，不依賴原生 #錨點（頁面有 <base> 時錨點會被導到別的網址）
  navLinks.forEach((a, i) => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      navLock = i;
      setNavCurrent(i);
      clearTimeout(navLockTimer);
      navLockTimer = setTimeout(unlockNav, 1000);
      navSections[i].scrollIntoView();
      history.replaceState(null, '', location.href.split('#')[0] + a.getAttribute('href'));
    });
  });
  // 使用者自己捲動（滾輪、觸控、鍵盤）就解除固定，標示重新跟著捲動位置走
  ['wheel', 'touchstart', 'keydown'].forEach((ev) => window.addEventListener(ev, unlockNav, { passive: true }));
  window.addEventListener('scroll', updateNav, { passive: true });
  window.addEventListener('resize', updateNav);
  updateNav();

  let savedTimer = null;
  function flashSaved(msg = t('optSaved')) {
    const el = $('saved');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(savedTimer);
    savedTimer = setTimeout(() => el.classList.remove('show'), 1500);
  }

  function render(s) {
    $('replyQueue').checked = s.replyQueue;
    $('autoSend').checked = s.autoSend;
    $('notifications').checked = s.notifications;
    $('updateCheck').checked = s.updateCheck;
    $('autoReset').checked = s.autoReset;
    if (document.activeElement !== $('autoResetText')) $('autoResetText').value = s.autoResetText;
    $('autoResetModel').value = s.autoResetModel;
    $('autoResetEffort').value = s.autoResetEffort;
    $('pollMinutes').value = s.pollMinutes;
    $('debugLog').checked = s.debugLog;
    $('debugSimulate').checked = s.debugSimulate;
    $('debugSimulateMinutes').value = s.debugSimulateMinutes;
    renderSimulateStatus(s);
  }

  function renderSimulateStatus(s = GQ.settings.get()) {
    const el = $('simulateStatus');
    if (!s.debugSimulate) {
      el.textContent = '';
      return;
    }
    const left = s.debugSimulateUntil - Date.now();
    el.textContent =
      left > 0
        ? t('optSimulateActive', { time: GQ.i18n.formatClock(s.debugSimulateUntil), countdown: GQ.i18n.formatCountdown(left) })
        : t('optSimulateEnded');
  }

  async function save(patch) {
    const s = await GQ.settings.update(patch);
    render(s);
    flashSaved();
  }

  $('replyQueue').addEventListener('change', (e) => save({ replyQueue: e.target.checked }));
  $('autoSend').addEventListener('change', async (e) => {
    if (e.target.checked && !confirm(t('optAutoSendConfirm'))) {
      e.target.checked = false;
      return;
    }
    save({ autoSend: e.target.checked });
  });
  $('autoReset').addEventListener('change', (e) => {
    if (e.target.checked && !confirm(t('optAutoResetConfirm'))) {
      e.target.checked = false;
      return;
    }
    save({ autoReset: e.target.checked });
  });
  $('autoResetText').addEventListener('change', (e) => save({ autoResetText: e.target.value }));
  $('autoResetModel').addEventListener('change', (e) => save({ autoResetModel: e.target.value }));
  $('autoResetEffort').addEventListener('change', (e) => save({ autoResetEffort: e.target.value }));
  $('notifications').addEventListener('change', (e) => save({ notifications: e.target.checked }));
  $('updateCheck').addEventListener('change', (e) => save({ updateCheck: e.target.checked }));
  $('pollMinutes').addEventListener('change', (e) => save({ pollMinutes: Number(e.target.value) }));
  $('debugLog').addEventListener('change', (e) => save({ debugLog: e.target.checked }));
  $('debugSimulate').addEventListener('change', (e) => {
    const minutes = Number($('debugSimulateMinutes').value) || 2;
    save({
      debugSimulate: e.target.checked,
      debugSimulateMinutes: minutes,
      debugSimulateUntil: e.target.checked ? Date.now() + minutes * 60000 : 0
    });
  });
  $('debugSimulateMinutes').addEventListener('change', (e) => {
    const minutes = Number(e.target.value) || 2;
    const s = GQ.settings.get();
    save({
      debugSimulateMinutes: minutes,
      debugSimulateUntil: s.debugSimulate ? Date.now() + minutes * 60000 : 0
    });
  });

  // ───────────── 自動重設：最後一次檢查（不需開 debug log） ─────────────

  const CHECK_RESULT_KEYS = {
    triggered: 'kaResultTriggered',
    'session-active': 'kaResultSessionActive',
    'recently-sent': 'kaResultRecentlySent',
    'weekly-full': 'kaResultWeeklyFull',
    'no-usage-data': 'kaResultNoUsageData',
    cooldown: 'kaResultCooldown',
    paused: 'kaResultPaused',
    'queue-busy': 'kaResultQueueBusy',
    'already-queued': 'kaResultAlreadyQueued',
    disabled: 'kaResultDisabled'
  };

  const MODEL_FAIL_KEYS = { 'new-chat': 'kaModelNewChat' };

  function renderKeepaliveCheck(st) {
    const el = $('keepaliveLastCheck');
    const c = st && st.lastCheck;
    if (!c) {
      el.textContent = t('kaLastCheckNone');
      return;
    }
    let text = t('kaLastCheck', {
      time: new Date(c.at).toLocaleString(),
      result: t(CHECK_RESULT_KEYS[c.result] || 'kaResultUnknown', { result: c.result })
    });
    if (c.endAt) text += ' · ' + t('kaSessionEnd', { time: GQ.i18n.formatClock(c.endAt) });
    if (st.lastSentAt) text += ' · ' + t('kaLastSent', { time: new Date(st.lastSentAt).toLocaleString() });
    const m = st.lastModelSwitch;
    if (m) {
      text +=
        ' · ' +
        (m.ok
          ? t('kaModelOk', { model: m.model || '' })
          : t(MODEL_FAIL_KEYS[m.reason] || 'kaModelFailed', { reason: m.reason || '', model: m.model || '' }));
    }
    el.textContent = text;
  }

  chrome.storage.local.get(K.KEEPALIVE).then((d) => renderKeepaliveCheck(d[K.KEEPALIVE]));
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes[K.KEEPALIVE]) renderKeepaliveCheck(changes[K.KEEPALIVE].newValue);
  });

  // ───────────── 新版本檢查狀態 ─────────────

  async function renderUpdateStatus(st) {
    const el = $('updateStatus');
    let dev = true;
    try {
      dev = (await chrome.management.getSelf()).installType === 'development';
    } catch (_) {}
    if (!dev) {
      el.textContent = t('optUpdateStore');
      return;
    }
    if (!st || !st.checkedAt) {
      el.textContent = t('optUpdateNever');
      return;
    }
    const time = new Date(st.checkedAt).toLocaleString();
    const current = chrome.runtime.getManifest().version;
    if (st.error) el.textContent = t('optUpdateError', { time, error: st.error });
    else if (st.latest && GQ.version.compare(st.latest, current) > 0)
      el.textContent = t('optUpdateNewer', { time, version: st.latest });
    else el.textContent = t('optUpdateLatest', { time, version: st.latest || current });
  }

  chrome.storage.local.get(K.UPDATE).then((d) => renderUpdateStatus(d[K.UPDATE]));
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes[K.UPDATE]) renderUpdateStatus(changes[K.UPDATE].newValue);
  });

  // ───────────── logs ─────────────

  function formatLog(e) {
    const d = new Date(e.ts);
    const time = d.toLocaleString('sv-SE').replace(' ', 'T') + '.' + String(d.getMilliseconds()).padStart(3, '0');
    const data = e.data !== undefined ? ' ' + JSON.stringify(e.data) : '';
    return `${time} ${e.level.toUpperCase().padEnd(5)} [${e.context}] ${e.msg}${data}`;
  }

  async function loadLogs() {
    const logs = (await chrome.storage.local.get(K.LOGS))[K.LOGS] || [];
    $('logs').value = logs.map(formatLog).join('\n');
    $('logs').scrollTop = $('logs').scrollHeight;
    $('logCount').textContent = t('optLogCount', { count: logs.length });
  }

  $('refreshLogs').addEventListener('click', loadLogs);
  $('copyLogs').addEventListener('click', async () => {
    const header = [
      `Gemini Queue ${chrome.runtime.getManifest().version}`,
      navigator.userAgent,
      `settings: ${JSON.stringify(GQ.settings.get())}`,
      '---'
    ].join('\n');
    try {
      await navigator.clipboard.writeText(header + '\n' + $('logs').value);
      flashSaved(t('toastCopied'));
    } catch (_) {
      $('logs').select();
    }
  });
  $('clearLogs').addEventListener('click', async () => {
    await chrome.storage.local.set({ [K.LOGS]: [] });
    loadLogs();
  });

  $('clearAll').addEventListener('click', async () => {
    if (!confirm(t('optClearAllConfirm'))) return;
    await chrome.runtime.sendMessage({ type: MSG.CLEAR_ALL });
    render(await GQ.settings.load());
    loadLogs();
    flashSaved(t('optCleared'));
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes[K.LOGS]) loadLogs();
  });
  GQ.settings.onChange(render);

  GQ.settings.load().then(render);
  loadLogs();
  setInterval(() => renderSimulateStatus(), 1000);
})();
