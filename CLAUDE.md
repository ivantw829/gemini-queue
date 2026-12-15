# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 專案定位

**Gemini Queue**：給 `https://gemini.google.com/*` 使用的 Chrome MV3 擴充功能，純 JavaScript（零依賴、不需建置），改編自原專案 Claude Queue。當 Gemini 的 5 小時算力循環或每週額度達上限時，攔截送出的訊息（含本機附件），存入本機佇列，並在額度重置後協助還原或自動送出。另有「生成中排隊」（預設開啟）：Gemini 還在回覆時按送出，訊息先排隊，回完後依序自動送出。以及選用的「自動重設」：工作階段歸零後自動在專用對話送一則短訊息，讓下一個 5 小時視窗立刻開始計時。佇列另外支援定時送出、記住模型、調整順序、批次操作、「這則要我確認」，周邊有用量預警、工具列徽章、頁面右下角用量小標、用量統計、已送出紀錄與備份匯出入。

介面支援繁體中文（`_locales/zh_TW`，文字基準）、简体中文（`zh_CN`）、日本語（`ja`）、English（`en`，`manifest.json` 的 `default_locale`），依 Chrome 介面語言自動切換。`zh_HK` 是 `zh_TW` 的完整複本（讓香港中文顯示繁中，而不是退回英文），改 `zh_TW` 後要 `cp _locales/zh_TW/messages.json _locales/zh_HK/`，`test/gemini-adapt.test.js` 會檢查兩份相同。請以繁體中文與使用者溝通。

README 有四個語系：`README.md`（繁中，內容基準）、`README.zh-CN.md`、`README.en.md`、`README.ja.md`。改內容時四份要同步，引用介面文字時用該語系 `messages.json` 裡的實際字串。

`HANDOFF.md` 已列入 .gitignore，是原專案 Claude Queue 的舊交接紀錄（命名空間 `CQ`、claude.ai），內容已過時，不要當作目前架構的依據。

## 常用指令

```bash
node --test test/                                          # 執行全部測試
node --test test/sw.test.js                                # 只跑單一檔案
node --test --test-name-pattern="Gemini URL routing" test/ # 依測試名稱篩選
for f in $(find src -name '*.js'); do node --check "$f"; done   # JS 語法檢查
python3 -m http.server 8765   # 再開 http://localhost:8765/test/harness/index.html 跑模擬頁面測試
scripts/package.sh            # 檢查並產生商店用的 dist/gemini-queue-<版本>.zip
```

沒有建置步驟與 linter。推送到 `main` 或開 PR 時，`.github/workflows/test.yml` 會跑全部測試與 `scripts/package.sh --skip-tests` 的打包前檢查。要在 Chrome 實測時，到 `chrome://extensions` 用「載入未封裝項目」選擇專案根目錄，手動測試清單在 `TESTING.md`（設定頁的「模擬用量已滿」開關不必真的用完額度）。

- 測試用 Node `vm` 載入真正的原始碼，再搭配記憶體版的 `chrome.*` stub（`test/helpers/sw-env.js`）。`chrome.i18n.getMessage` 的 stub 讀的是 `_locales/zh_TW`，所以斷言訊息內容時要用繁中字串。
- `test/gemini-adapt.test.js` 涵蓋路由、`/usage` 頁面解析、多語系上限提示與時間解析，以及各語系 `messages.json` 的鍵值與佔位符一致性。
- `test/harness/index.html` 模擬 Gemini 的 DOM（`<input-area-v2>`、`<rich-textarea><div class="ql-editor">`、`<user-query>`、`<uploader-file-preview>`、`<bard-mode-switcher>`），並依序載入真正的 content scripts 跑端對端情境。

## 架構重點

- **共用命名空間 `globalThis.GQ`**：所有模組都是 classic script，掛在 `GQ` 下（`GQ.STORAGE_KEYS`、`GQ.MSG`、`GQ.TIMING`、`GQ.settings`、`GQ.t`…）。Service worker 以 `importScripts` 載入，popup/options 以 `<script>` 載入，content scripts 嚴格依 `manifest.json` 的順序載入，後面的模組依賴前面的模組。新增模組時要同時更新 manifest、需要載入它的 HTML，以及 `test/harness/index.html`。
- **訊息類型集中在 `src/shared/constants.js` 的 `MSG`**：content、popup 與 service worker 之間都透過 `chrome.runtime.sendMessage` 溝通。
- **Service worker 是佇列的唯一寫入者**：所有異動都經過 `src/background/service-worker.js` 的 `handlers`，並用 `locked()` mutex 序列化。附件存在 service worker 的 IndexedDB（`src/background/filestore.js`，`gq-files`）。
- **防重複送出的核心不變量**：
  - 送出前必須取得 `QUEUE_CLAIM` token。
  - 已送出的 ID 要寫入 `sentIds`。
  - `pendingRestore` 只能被領取一次。
  - 自動模式絕不在非目標對話送出。
  - `uncertain` 狀態要標為失敗，絕不自動重試。
- **送出流程**：`interceptor.js` 在 capture 階段攔截 Enter 與送出鈕（只處理 `isTrusted`），排入佇列。重置後由 service worker 開啟原對話，`restore.js` 領取 `pendingRestore`，用 `editor.js` 填入並附回附件，最後由 `sender.js` 點擊真實送出鈕並確認 `user-query` 氣泡出現。`sender.js` 點擊前呼叫 `interceptor.allowNextSend()`，點完立刻 `endAllow()`，之後使用者自己按的送出照常判斷。
- **佇列項目的選用欄位**（都由 service worker 寫入）：
  - `order`：popup 調整過的順序，排序鍵是 `order ?? createdAt`（`saveQueue` 會依此排好），自動送出、`REPLY_NEXT`、popup 都照這個順序。移動以 `text.js` 的 `queueBlocks()` 為單位，新對話群組整組移動。
  - `scheduledAt`：定時送出（popup 經 `SCHEDULE_FROM_EDITOR` 請 content 的 `interceptor.scheduleFromEditor()` 取走輸入框）。存成 `waiting`、`resetAt = scheduledAt`，輪詢看到用量未滿也不提早 ready。不能和 `afterReply` 並存。
  - `model`：`auto`／`hydrogen`／`neon`／`carbon`，排隊時由 `model.js` 的 `current()` 讀取（設定 `restoreModel` 關閉時不記）。`restore.js` 在原對話切回，只切模型不動思考程度；新對話頁、自動重設項目不切。
  - `manualOnly`：「這則要我確認」，套用到整個新對話群組；`isAutoEligible()` 排除它，以及 `session.js` 的 `isStale()` 判定為放太久的項目。
- **其他周邊（都在 service worker 與 `session.js`）**：用量預警 `warnCheck()`、工具列徽章 `badgeInfo()`（佇列空時才顯示用量或倒數，倒數模式才開 `gq-badge` 每分鐘 alarm）、用量統計 `recordUsage()`／`recordWeekly()`（只記 source 為 `api`／`api+dom` 的快照，週重置前 `TIMING.WEEKLY_SNAPSHOT_LEAD_MS` 由 `gq-weekly-snapshot` 再抓一次）、已送出紀錄 `addSentLog()`（設定 `sentHistory` 關閉時整份刪除）、自動送出成功通知（十分鐘內合併）、備份 `DATA_IMPORT`（`app: 'gemini-queue'`，匯入的訊息一律是草稿，自動送出與自動重設維持目前的值）。
- **頁面上的兩種小元件**（都在 `ui.js` 的 Shadow DOM）：`setChip()` 是生成中排隊的提示列（輸入框上方，可按）；`setUsageTag()` 是右下角用量小標（設定 `usageTag`，`pointer-events: none`，由 `main.js` 的 `renderUsageTag()` 更新）。名稱不要混用。
- **生成中排隊（`src/content/reply-queue.js`，設定 `replyQueue`）**：
  - 用量未滿但頁面有停止鈕（或這個分頁已有等回應項目）時，`interceptor.js` 以 `afterReply: true` 排入。SW 存成 `READY` 並記下 `afterReply.tabId`，不排 alarm，`isAutoEligible`／`openNext`／`RESTORE_NEXT` 都排除它，只由排入它的分頁用 `REPLY_NEXT` 取出。
  - `reply-queue.js` 等停止鈕消失並穩定 `TIMING.REPLY_IDLE_MS`、輸入框為空，才交給 `restore.start(item, 'auto')`。`restore.js` 看到 `item.afterReply` 走輕量分支：不 reopen、只用 `decideSync()` 判斷用量（不開 `/usage`）、不做重複檢查、輸入框有內容就放回佇列。
  - 用量已滿、倒數取消後「保留」、分頁關閉或重啟後不存在、送出失敗時，會拿掉 `afterReply`，變成一般佇列項目（`QUEUE_RELEASE` 的 `detach`）。
  - 正在生成時一律排隊；沒在生成、但有還原進行中時不攔，交給 `trackManualSend`。
- **用量偵測（雙軌）**：
  1. **`/usage` 頁面擷取**：content script 送 `USAGE_FETCH_PAGE` 給 service worker。它會先找同帳號已開著的 `/usage` 分頁；找不到就開一個 `active: false` 的暫時分頁，讀完後關閉（`runUsagePageProbe`）。實際解析由 `usage.js` 的 `parseUsagePageText()` 與 `parseUsageCardSlice()` 處理。
  2. **聊天頁上限橫幅**：`detectLimitFromDom()` 只掃 `selectors.limitBanner` 範圍內的短文字，並排除輸入框與訊息氣泡，再用 `LIMIT_PATTERNS` 與 `parseResetTimeFromText()` 判斷。
  - `setUsageProvider(fn)` 與 `parseUsageResponse()` 是給測試或自訂資料來源注入用的。
- **自動重設（keepalive）**：判斷邏輯在 `src/shared/session.js`，只看 `/usage` 或模擬的結構化資料（`hasApiData`），不看頁面橫幅，避免過期提示讓它卡住。沒有資料時回報 `no-usage-data`，不會盲目送出。`keepaliveCheck(…, keepaliveOptions(settings))` 另外處理時段（`outside-window`，alarm 排到時段開始）與每週上限（`weekly-threshold`）；popup、設定頁與 service worker 共用同一套判斷。模型與思考程度的切換在 `src/content/model.js`，以操作頁面選單完成，失敗時照樣用目前模型送出。
- **Gemini 路由（`src/shared/text.js`）**：
  - `conversationKey(url)` 保留 `/u/<index>`，以區隔不同 Google 帳號。
  - `isNewChatUrl(url)` 會先去掉選用的 `/u/<index>`，再把 `/`、`/app`、`/gem/<gemId>` 視為新對話起點；`/app/<chatId>` 與 `/gem/<gemId>/<chatId>` 則是既有對話。
  - 在新對話連續排入的多則訊息屬於同一群組：第一則送出、取得 `/app/<id>` 後，其餘訊息會重新綁定到該對話。
- **編輯器與選擇器**：
  - 所有 DOM 選擇器都集中在 `src/content/selectors.js`，每項都有多個備援；改版時把新選擇器加在清單最前面（README「gemini.google.com 改版時最容易壞的地方」有症狀對照表）。
  - 輸入框是 `rich-textarea .ql-editor`（Quill）。`editor.js` 會處理 `.ql-blank` 與 `<p><br></p>`，每次變更後觸發 bubbling `input` 事件，讓 Angular 同步狀態。
  - Gemini 生成回應時，同一個 `.send-button` 可能變成停止鈕（`.stop` class 或 `aria-label` 改成「停止」），所以 `isStopButtonElement()` 會在找送出鈕時排除這個狀態。
- **設定頁與 popup 設計（`src/options/`、`src/popup/`）**：先載入 `src/shared/ui.css`（色票、各語系 `:lang()` 字型、`.ico-*` 遮罩圖示），再載入 `options.css`。popup 也先載入 `ui.css` 再載入 `popup.css`，用同一套色票與圖示（`popup.js` 依賴 `.pct`、`.fill`、`.badge.<狀態>`、`.confirming` 等 class，改名要一起改）。色票取自官網 `docs/styles.css` 的品牌藍，改色時兩邊同步；深色模式只跟隨 `prefers-color-scheme`。`ui.css` 讓 `[hidden]` 一律優先，元件設了 `display` 也藏得起來。版面是 sticky 區塊導覽（860px 以下變成頂端橫列）加八個區塊（`#send`、`#notify`、`#display`、`#auto-reset`、`#stats`、`#data`、`#debug`、`#about`），新增區塊時導覽連結與 `data-i18n` 一起加。checkbox 以 CSS 畫成切換開關；同一列還有其他輸入框時，checkbox 必須排在 DOM 最前面（CSS `order` 把它移到最右），點標題文字才會切換它。導覽點擊由 JS 處理，不依賴原生 `#錨點`。
- **新版本檢查**：service worker 每天讀一次 GitHub `main` 上的 `manifest.json`（`src/shared/version.js` 的 `MANIFEST_URL`）比較版本號；從商店安裝時略過。因此推送到 `main` 的 `manifest.json` 版本號就是對使用者發布的版本。

## 發版

推送會影響擴充功能行為的改動時，要同步升版號（修 bug 升 patch，新功能升 minor），三處要一致：

- `manifest.json` 的 `version`
- `docs/index.html` 與 `docs/{en,zh-CN,ja}/index.html` 的 `softwareVersion` 與 `version-tag`（四個語系頁都要改）
- `store/STORE_LISTING.md` 的版本列

升版另開一個「Release x.y.z」commit。要上架商店時執行 `scripts/package.sh`，它會先檢查三處版本號是否一致並跑完測試，再打包；上架表單要填的內容在 `store/STORE_LISTING.md`。`docs/` 是 GitHub Pages 官網，推送到 `main` 且改到 `docs/**` 時，會由 `.github/workflows/pages.yml` 自動部署。官網有繁中（根目錄）、`zh-CN/`、`en/`、`ja/` 四頁，以 hreflang 互相標註；改內容時四頁要同步，hero 示範動畫的文字放在各頁的 `<script id="demoStrings">`，新增或移除頁面時也要更新 `docs/sitemap.xml`。

每次發版都要寫更新紀錄：在 `scripts/changelog.py` 的 `RELEASES` 最前面加一筆，四個語系都寫，寫給一般使用者看（說明使用者會看到什麼改變，不寫 commit 或內部實作），再執行 `python3 scripts/changelog.py` 產生 `docs/{,zh-CN/,en/,ja/}changelog/index.html`。這四頁的 header 與 footer 取自各語系首頁，所以要在升版號之後重跑，首頁導覽或頁尾改版後也要重跑。`scripts/package.sh` 會檢查四頁的最新一筆與版本標籤是否等於 `manifest.json` 的版本。popup 的「有新版本」與「已更新」提示都有「看更新內容」連結，由 `GQ.version.changesUrl()` 依介面語言開對應語系的頁面，並以 `#v<版本>` 錨點跳到該版（有新版本時是新版的版號）。

官網 hero 的示範圖（`.demo-popup`）與分享預覽圖右側都是照擴充功能 popup 畫的（線條圖示、用量卡片底部狀態欄、佇列數量標籤、柔和色塊的狀態標籤），「進階功能」的設定總覽（`.settings-panel`）照設定頁的列與開關畫；popup 或設定頁改版時這三處要一起改。示範的佇列數量由 `script.js` 的 `queueNum` 控制。

官網分享預覽圖每個語系各一張：繁中是 `docs/og-image.jpg`，英文、日文、簡中是 `docs/og-image-{en,ja,zh-CN}.jpg`，分別由 `store/og-image-{zh-TW,en,ja,zh-CN}.html` 用 Chrome 無頭模式截圖產生，指令寫在各檔開頭的註解；四份共用 `store/og-image.css`（色票與官網淺色主題一致），改版型時四張都要重新產生。換圖時，該頁的 `og:image`、`twitter:image`、JSON-LD 的 `image`／`screenshot`／`primaryImageOfPage`，以及 `sitemap.xml` 對應項目都要一起改。

## 設計約束

- 最小權限：只有 `storage`、`alarms`、`notifications`，host 權限僅 `https://gemini.google.com/*`。不新增權限，也不新增外部依賴。
- 絕不偽造或重放 `gemini.google.com` 的內部聊天請求，一律透過填入編輯器並點擊真實送出按鈕完成。
- Debug log 嚴禁記錄訊息內文或附件檔名。
- 所有新增介面文字必須同時加入 `_locales/` 下四個語系的 `messages.json`，並使用 `{placeholder}` 具名佔位符（由 `src/shared/i18n.js` 自行替換，不用 chrome.i18n 的 `$` 語法）。HTML 用 `data-i18n`、`data-i18n-title`、`data-i18n-placeholder` 標註。
- 頁面偵測（選擇器的 aria-label、上限提示、`/usage` 與時間解析）需同時涵蓋英文、繁中、簡中、日文，因為 Gemini 的介面語言跟隨 Google 帳號，而不是 Chrome。
