/*
 * 頁面內 UI：提示（toast）、浮動確認列（bar）、生成中排隊的提示列（chip），
 * 以及右下角的用量小標（usage tag，選用）。
 * 放在 Shadow DOM 裡，樣式不會與 gemini.google.com 互相影響。
 */
(function (root) {
  const GQ = (root.GQ = root.GQ || {});

  const STYLE = `
    :host { all: initial; }
    .wrap { position: fixed; z-index: 2147483646; left: 50%; transform: translateX(-50%);
      bottom: 140px; display: flex; flex-direction: column; gap: 8px; align-items: center;
      font: 14px/1.45 system-ui, -apple-system, "PingFang TC", "Noto Sans TC", sans-serif;
      pointer-events: none; max-width: min(640px, calc(100vw - 32px)); }
    .toast, .bar { pointer-events: auto; box-shadow: 0 6px 24px rgba(0,0,0,.18);
      border-radius: 12px; padding: 10px 14px; color: #1f1f1f; background: #f8f9fc;
      border: 1px solid #d3dbe8; }
    .toast { animation: in .18s ease-out; }
    .toast.warn { border-color: #e7b45a; background: #fff7e6; }
    .toast.error { border-color: #d9534f; background: #fdecea; }
    .toast.success { border-color: #6aa86a; background: #edf7ed; }
    .bar { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; border-color: #1a73e8; }
    .bar .msg { flex: 1 1 260px; }
    .bar .sub { display: block; font-size: 12px; color: #5f6368; margin-top: 2px; }
    .bar .btns { display: flex; gap: 6px; flex-wrap: wrap; }
    button { font: inherit; font-size: 13px; padding: 5px 12px; border-radius: 8px; cursor: pointer;
      border: 1px solid #c4c7c5; background: #fff; color: #1f1f1f; }
    button:hover { filter: brightness(.96); }
    button.primary { background: #1a73e8; border-color: #1557b0; color: #fff; }
    button.danger { color: #b3261e; }
    .tag { font-size: 11px; font-weight: 600; color: #1a73e8; margin-right: 6px; }
    .chip { order: -1; pointer-events: auto; display: flex; flex-wrap: wrap; align-items: center; gap: 4px 10px;
      padding: 6px 8px 6px 12px; border-radius: 999px; font-size: 13px; color: #1f1f1f;
      background: #eef3fd; border: 1px solid #c6d6f5; box-shadow: 0 2px 10px rgba(0,0,0,.10); }
    .chip .msg { flex: 1 1 auto; min-width: 0; }
    .chip .sub { color: #5f6368; margin-left: 6px; }
    .chip .btns { display: flex; gap: 4px; }
    .chip button { font-size: 12px; padding: 2px 10px; border-radius: 999px; }
    button:disabled { opacity: .5; cursor: default; filter: none; }
    .usage-tag { position: fixed; z-index: 2147483645; right: 12px; bottom: 10px; pointer-events: none;
      font: 11px/1.3 system-ui, -apple-system, "PingFang TC", "Noto Sans TC", sans-serif;
      font-variant-numeric: tabular-nums; padding: 3px 9px; border-radius: 999px; opacity: .88;
      color: #5f6368; background: #f8f9fc; border: 1px solid #d3dbe8; white-space: nowrap; }
    .usage-tag.full { color: #b3261e; border-color: #e3a19c; }
    .usage-tag[hidden] { display: none; }
    @media (prefers-color-scheme: dark) {
      .toast, .bar { background: #1e1f20; color: #e3e3e3; border-color: #444746; }
      .toast.warn { background: #3a3020; } .toast.error { background: #3d2322; }
      .toast.success { background: #1f3322; }
      .bar { border-color: #8ab4f8; }
      .bar .sub { color: #9aa0a6; }
      .tag { color: #8ab4f8; }
      .chip { background: #1e2a3d; color: #e3e3e3; border-color: #3c4a63; }
      .chip .sub { color: #9aa0a6; }
      .usage-tag { background: #1e1f20; color: #9aa0a6; border-color: #444746; }
      .usage-tag.full { color: #f28b82; border-color: #7a3b37; }
      button { background: #2d2e30; color: #e3e3e3; border-color: #5f6368; }
      button.primary { background: #8ab4f8; border-color: #8ab4f8; color: #062e6f; font-weight: 600; }
      button.danger { color: #f28b82; }
    }
    @keyframes in { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
  `;

  let host = null;
  let wrap = null;
  let barEl = null;
  let barResolve = null;
  let chipEl = null;
  let tagEl = null;

  function ensureHost() {
    if (host && host.isConnected) return;
    host = document.createElement('gemini-queue-ui');
    const shadow = host.attachShadow({ mode: 'open' });
    const style = document.createElement('style');
    style.textContent = STYLE;
    wrap = document.createElement('div');
    wrap.className = 'wrap';
    wrap.setAttribute('role', 'status');
    wrap.setAttribute('aria-live', 'polite');
    tagEl = document.createElement('div');
    tagEl.className = 'usage-tag';
    tagEl.hidden = true;
    tagEl.setAttribute('aria-hidden', 'true'); // 純顯示用，資訊在 popup 裡都有，不打擾螢幕閱讀器
    shadow.append(style, wrap, tagEl);
    document.documentElement.appendChild(host);
  }

  /**
   * @param {string} message
   * @param {{kind?: 'info'|'warn'|'error'|'success', duration?: number}} opts
   */
  function toast(message, opts = {}) {
    ensureHost();
    const el = document.createElement('div');
    el.className = `toast ${opts.kind || 'info'}`;
    const tag = document.createElement('span');
    tag.className = 'tag';
    tag.textContent = 'Gemini Queue';
    el.append(tag, document.createTextNode(message));
    wrap.appendChild(el);
    const duration = opts.duration ?? (opts.kind === 'error' ? 10000 : 6000);
    if (duration > 0) setTimeout(() => el.remove(), duration);
    return el;
  }

  /**
   * 顯示浮動確認列，回傳使用者點選的按鈕 id。
   * 同時只會有一個 bar；開新的會讓舊的以 'dismissed' 結束。
   * @param {{message: string, sub?: string, focus?: boolean, buttons: Array<{id, label, kind?: 'primary'|'danger'}>}} opts
   *   focus: false 時不把焦點移到主要按鈕（使用者可能正在輸入框打字）
   * @returns {Promise<string>}
   */
  function showBar(opts) {
    ensureHost();
    hideBar('dismissed');
    barEl = document.createElement('div');
    barEl.className = 'bar';
    const msg = document.createElement('div');
    msg.className = 'msg';
    const tag = document.createElement('span');
    tag.className = 'tag';
    tag.textContent = 'Gemini Queue';
    const text = document.createElement('span');
    text.className = 'text';
    text.textContent = opts.message;
    msg.append(tag, text);
    if (opts.sub) {
      const sub = document.createElement('span');
      sub.className = 'sub';
      sub.textContent = opts.sub;
      msg.appendChild(sub);
    }
    const btns = document.createElement('div');
    btns.className = 'btns';
    for (const b of opts.buttons) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = b.label;
      btn.dataset.id = b.id;
      if (b.kind) btn.className = b.kind;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (b.keepOpen) {
          b.onClick && b.onClick(e);
          return;
        }
        hideBar(b.id);
      });
      btns.appendChild(btn);
    }
    barEl.append(msg, btns);
    wrap.appendChild(barEl);
    const primary = btns.querySelector('button.primary');
    if (primary && opts.focus !== false) primary.focus({ preventScroll: true });
    return new Promise((resolve) => {
      barResolve = resolve;
    });
  }

  function updateBar(message) {
    if (!barEl) return;
    const text = barEl.querySelector('.text');
    if (text) text.textContent = message;
  }

  function hideBar(result = 'dismissed') {
    if (barEl) barEl.remove();
    barEl = null;
    if (barResolve) {
      const r = barResolve;
      barResolve = null;
      r(result);
    }
  }

  function isBarOpen() {
    return !!barEl;
  }

  /**
   * 輸入框上方的常駐小提示列（生成中排隊用），與確認列互不干擾。再次呼叫會更新內容。
   * @param {{message: string, sub?: string, buttons?: Array<{id, label, disabled?: boolean, onClick: Function}>}} opts
   */
  function setChip(opts) {
    ensureHost();
    if (!chipEl || !chipEl.isConnected) {
      chipEl = document.createElement('div');
      chipEl.className = 'chip';
      wrap.appendChild(chipEl);
    }
    const msg = document.createElement('span');
    msg.className = 'msg';
    const tag = document.createElement('span');
    tag.className = 'tag';
    tag.textContent = 'Gemini Queue';
    msg.append(tag, document.createTextNode(opts.message));
    if (opts.sub) {
      const sub = document.createElement('span');
      sub.className = 'sub';
      sub.textContent = opts.sub;
      msg.appendChild(sub);
    }
    const btns = document.createElement('span');
    btns.className = 'btns';
    for (const b of opts.buttons || []) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = b.label;
      btn.dataset.id = b.id;
      btn.disabled = !!b.disabled;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!btn.disabled && b.onClick) b.onClick(e);
      });
      btns.appendChild(btn);
    }
    chipEl.replaceChildren(msg, btns);
  }

  function hideChip() {
    if (chipEl) chipEl.remove();
    chipEl = null;
  }

  /**
   * 右下角的用量小標。text 為空字串或 null 就隱藏。
   * 固定位置、不接收滑鼠事件，不會擋到 gemini.google.com 的任何按鈕，也不依賴它的 DOM 結構。
   */
  function setUsageTag(text, { full = false } = {}) {
    if (!text && !host) return; // 沒開過就不為了隱藏而建立
    ensureHost();
    tagEl.hidden = !text;
    tagEl.textContent = text || '';
    tagEl.classList.toggle('full', !!full);
  }

  GQ.ui = { toast, showBar, updateBar, hideBar, isBarOpen, setChip, hideChip, setUsageTag };
})(globalThis);
