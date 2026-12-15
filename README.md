<div align="center">

<img src="icons/icon128.png" width="96" height="96" alt="Gemini Queue 圖示">

# Gemini Queue

**Gemini 用量滿了，訊息先幫你排隊，額度恢復後再送出。**

**繁體中文** ・ [简体中文](README.zh-CN.md) ・ [English](README.en.md) ・ [日本語](README.ja.md)

[![Chrome 線上應用程式商店](https://img.shields.io/chrome-web-store/v/migfemmibpedmkkgdjbekjeeiohpcnei?label=Chrome%20%E5%95%86%E5%BA%97&logo=googlechrome&logoColor=white)](https://chromewebstore.google.com/detail/migfemmibpedmkkgdjbekjeeiohpcnei?utm_source=item-share-cb)
[![測試](https://github.com/ivantw829/gemini-queue/actions/workflows/test.yml/badge.svg)](https://github.com/ivantw829/gemini-queue/actions/workflows/test.yml)
[![授權：MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

[**安裝到 Chrome**](https://chromewebstore.google.com/detail/migfemmibpedmkkgdjbekjeeiohpcnei?utm_source=item-share-cb) ・ [官方網站與新手教學](https://ivantw829.github.io/gemini-queue/) ・ [Discord 討論群組](https://discord.gg/yEpS7vSJtv) ・ [更新紀錄](https://ivantw829.github.io/gemini-queue/changelog/)

<img src="docs/og-image.jpg" width="720" alt="Gemini Queue：用量滿了，訊息先排隊。右側是工具列 popup，上方是 5 小時與每週用量，下方是排隊中的訊息">

<sub>右側是工具列 popup：上方是 5 小時與每週用量條，卡片底部顯示「用量已滿」；下方是佇列，每則訊息有狀態標籤、對話 id、建立時間與附件。</sub>

</div>

> Gemini Queue 是**非官方**的社群開源專案，與 Google 沒有隸屬、合作或背書關係。「Gemini」是 Google LLC 的商標，這裡只用來說明本工具適用的網站。

## 目錄

- **使用說明**：[這是什麼？](#這是什麼) ・ [功能](#功能) ・ [安裝](#安裝) ・ [使用方式](#使用方式) ・ [隱私與安全](#隱私與安全) ・ [常見問題](#常見問題) ・ [取得協助](#取得協助)
- **技術文件**：[設計原則](#設計原則) ・ [整體流程](#整體流程) ・ [用量偵測](#用量偵測) ・ [攔截與附件](#攔截與附件) ・ [生成中排隊](#生成中排隊) ・ [填入輸入框](#填入輸入框) ・ [自動重設](#自動重設) ・ [設定頁其他項目](#設定頁其他項目) ・ [邊緣情況處理](#邊緣情況處理) ・ [gemini.google.com 改版時最容易壞的地方](#geminigooglecom-改版時最容易壞的地方) ・ [專案結構](#專案結構) ・ [開發與測試](#開發與測試) ・ [發版](#發版) ・ [參與貢獻](#參與貢獻) ・ [AI 輔助維護](#ai-輔助維護) ・ [授權](#授權)

## 這是什麼？

你在 Gemini 打完一大段訊息，還附了幾個檔案，按下送出才發現用量已經滿了。這時通常只能把文字複製到別處，記住幾點要回來，到時候再找回原本的對話，重新上傳、重新貼上。

Gemini Queue 是一個 Chrome 擴充功能，幫你把這些事做完：

1. **用量滿了，照常按送出**：訊息和附件會存進你電腦裡的佇列，並記下是哪一個對話。
2. **額度恢復時通知你**：擴充功能會確認額度真的重置了，再發出桌面通知。
3. **點一下就回到原對話**：文字與附件自動填回輸入框，由你按下送出。

另外，Gemini 還在回覆時本來不能送出下一則，裝了之後可以照常按送出，訊息會先排隊，等回完再自動送出。除了這兩種情況，它不會攔截任何東西。

## 功能

- **訊息不會弄丟**：確認存好之後才清空輸入框。任何一步失敗，訊息都會留在佇列裡，也可以直接複製文字。
- **回覆中也能先送**：Gemini 還在回覆時按送出，訊息會先排隊，回完後倒數 3 秒自動送出，一則接一則。不需要的話，可以在設定頁關閉「回應生成中也能送出（排隊等回完）」。
- **附件一起排隊**：從電腦選取、拖放或貼上的圖片、PDF 等檔案會連同文字保存，額度恢復後自動加回，等上傳完成才送出。
- **用量一目了然**：點工具列圖示，就能看到「目前用量（5 小時）」與「每週上限」的百分比和重置時間。
- **由你決定何時送出**：預設是通知加確認，不會擅自送出。想要全自動，可以到設定頁開啟「重置後自動送出」。
- **自動重設（選用）**：5 小時工作階段歸零時，自動送出一則短訊息，讓下一輪馬上開始倒數。睡一覺起來可以接連用到兩個工作階段。
- **支援多帳號與 Gems**：不同 Google 帳號的對話和用量分開處理，不會送錯帳號。
- **不會重複送出**：開了多個分頁、自己先手動送出、送出途中關掉分頁，這些情況都有保護。
- **四種介面語言**：繁體中文、简体中文、English、日本語，跟著 Chrome 的介面語言自動切換。

## 安裝

1. 到 **[Chrome 線上應用程式商店的 Gemini Queue 頁面](https://chromewebstore.google.com/detail/migfemmibpedmkkgdjbekjeeiohpcnei?utm_source=item-share-cb)**，按「加到 Chrome」。
2. 把 Gemini Queue 釘選到工具列（拼圖圖示 🧩 → 圖釘 📌）。
3. 已經開著的 Gemini 分頁要**重新整理一次**，擴充功能才會開始運作。

之後有新版本時，Chrome 會自動更新。

第一次使用的話，可以看[官方網站的新手教學](https://ivantw829.github.io/gemini-queue/)，裡面有從零開始的步驟、睡前自動重設的檢查清單與疑難排解。

## 使用方式

### 平常

什麼都不用做。想看用量時，點一下工具列圖示。

### Gemini 還在回覆時

Gemini 回覆到一半，你已經想好下一句了：照常輸入、按 Enter 就好。訊息會先排隊，頁面下方顯示：

> Gemini 還在回覆，訊息已排隊，回完後會自動送出

輸入框上方會出現一個小提示列，例如「回應完成後將送出 2 則」，可以按「取消下一則」或「全部清除」。回完之後會出現「回應已完成，3 秒後送出下一則」的倒數列，你可以按「立即送出」或「取消自動送出」，不按就會自動送出，送完再等下一則回完。

- 只會送進你排隊時所在的對話。切到別的對話會暫停，切回來後繼續。
- 輸入框裡有你正在打的內容時不會送，等你送出（會排到最後）或清空之後再繼續。
- 回完時剛好用量滿了，排隊的訊息會自動改成等額度重置，就跟下面的「用量滿了」一樣。
- 關掉這個分頁的話，訊息會留在佇列裡，之後可以從工具列圖示送出。

不需要這個功能的話，到設定頁「送出」區關閉「回應生成中也能送出（排隊等回完）」，就會恢復 Gemini 原本的行為。

### 用量滿了

照常輸入訊息、加上附件，按 Enter 或送出按鈕。擴充功能會攔下這次送出，把訊息存進佇列，頁面下方會顯示：

> 用量已滿，訊息已排入佇列，預計 HH:MM 重置

如果重置時間是推估的，後面會加註「（時間為估計）」。工具列圖示上的數字是佇列裡的訊息數量：藍色是等待中，綠色是可以送出，紅色是有訊息送出失敗。

### 額度恢復後

你會收到桌面通知「Gemini 額度已重置」。點通知後會開啟原本的對話，文字與附件自動填回輸入框，頁面下方出現確認列：

| 選項 | 結果 |
|---|---|
| **送出** | 送出訊息，確認它出現在對話裡之後才從佇列移除 |
| **取消** | 從佇列移除，文字留在輸入框讓你自己處理 |
| **保留在佇列** | 清空輸入框，訊息留在佇列，之後可以再試 |

同一個對話排了好幾則訊息時，會等 Gemini 回應完，再依序處理下一則。

### 管理佇列

點工具列圖示可以看到佇列清單，每則訊息都能**編輯**文字、**立即嘗試**（開啟原對話並還原）或**刪除**。Gemini 回覆中排隊的訊息會標成「等回應」，由原分頁在回完後送出，所以沒有「立即嘗試」。右上角有兩個圖示：循環箭頭是「重新查詢用量」，滑桿圖示會開啟設定頁，可以調整生成中排隊、通知、用量更新頻率、自動送出與自動重設。

### 自動重設（選用，預設關閉）

Gemini 的 5 小時額度歸零後，要等你**送出下一則訊息**才會開始算新的一輪。如果工作階段在你睡覺時結束，額度會一直停在 0%，直到你起床送出第一則訊息才重新起算。

開啟「自動重設」後，擴充功能會在工作階段歸零時，到一個專用對話送出一則短訊息（預設是 `Hello World!`，並切到最省額度的模型），讓下一輪立刻開始倒數。舉例來說，凌晨 3 點自動送出，早上 7 點起床時，這一輪 8 點就會重置。你可以先用 1 小時，8 點再接上一個完整的新工作階段。

使用前請留意：

- Chrome 必須開著，電腦不能進入睡眠，Gemini 要保持登入。
- 送出時會把 Chrome 視窗帶到最前面，白天也一樣。
- 連續失敗 3 次會自動暫停並通知你。

## 隱私與安全

- **資料只留在你的電腦**：佇列的文字與附件都存在你自己的 Chrome 裡，訊息送出或刪除時一併清除。這個專案沒有伺服器，不會上傳任何資料。
- **權限很少**：只在 `gemini.google.com` 運作，只要求儲存、排程與通知三項權限。
- **不繞過用量限制**：它只是幫你**延後**送出。送出時用的是頁面上的輸入框與送出按鈕，跟你自己晚點回來操作一樣。
- **程式碼完全公開**：以 MIT 授權開源，任何人都能檢查它做了什麼。

完整說明見[隱私權政策](PRIVACY.md)。

## 常見問題

**這會讓我多用額度，或繞過 Google 的限制嗎？**
不會。它只在你被擋下時把訊息存起來，等額度恢復後再透過頁面上的送出按鈕送出，跟你自己晚點回來貼上送出完全一樣。

**我的訊息與附件會被傳到哪裡？**
哪裡都不會。佇列文字只存在你自己 Chrome 的 `chrome.storage.local`，附件存在擴充功能自己的本機 IndexedDB（`gq-files`），訊息送出或刪除時就會一併清除。詳見 [PRIVACY.md](PRIVACY.md)。

**為什麼偶爾會看到背景閃過一個 `gemini.google.com/usage` 分頁，又馬上關掉？**
Gemini 的用量頁無法內嵌讀取，所以擴充功能會在背景開一個不搶焦點的 `/usage` 分頁，讀到最新百分比後（約 1–2 秒）立刻關閉。不想看到它開關分頁的話，可以在設定頁把「用量輪詢頻率」調長（最長 30 分鐘），或自己把一個 `/usage` 分頁釘選在瀏覽器裡，擴充功能會直接使用那個分頁。

**可以傳圖片或 PDF 附件嗎？**
可以。從電腦選取、拖放或從剪貼簿貼上的檔案都會連同文字一起排隊。Google 雲端硬碟的附件無法保存，遇到時會提示你，並照原本的方式處理。單一檔案上限 30MB，每則訊息最多 20 個檔案。

**支援多個 Google 帳號或 Gems 嗎？**
支援。排隊時會保留帳號路徑（`/u/0`、`/u/1`…）與 Gem，查詢用量時也會對應同一個帳號，不會送錯帳號或讀錯額度。

**電腦睡眠或 Chrome 關閉時會怎樣？**
Chrome 關閉時無法執行排程。下次打開 Chrome 會自動重建排程；如果重置時間已經過了，會立刻檢查並通知你。

**支援 Gemini 手機 App 或 Google AI Studio 嗎？**
不支援，目前只支援 `https://gemini.google.com/` 網頁版。

## 取得協助

- 使用上的問題，歡迎到 [Discord 討論群組](https://discord.gg/yEpS7vSJtv)發問。
- 發現問題請開 [GitHub Issue](https://github.com/ivantw829/gemini-queue/issues)，說明 Chrome 版本與重現步驟。可以的話，先在設定頁開啟 debug log、重現問題，再按「複製 log」附上（log 不含訊息內容與檔名）。
- 如果你用的是 Claude，可以看姊妹專案 [Claude Queue](https://github.com/ivantw829/claude-queue)。
- 如果你用的是 ChatGPT，可以看姊妹專案 [ChatGPT Queue](https://github.com/ivantw829/chatgpt-queue)（預覽版，尚未在實際碰到上限時驗證）。

---

# 技術文件

以下內容寫給想了解運作原理、協助修正或參與開發的人。一般使用不需要閱讀。

## 設計原則

- Manifest V3、純 JavaScript，**零依賴、不需要建置**
- 只在 `https://gemini.google.com/*` 運作；權限只有 `storage`、`alarms`、`notifications`
- 沒有自己的伺服器、不上傳任何資料、不載入遠端程式碼；唯一的外部連線是每天讀一次 GitHub 上的 `manifest.json` 版本號（不帶參數與 cookie，可關閉，商店版不會連）
- 不重放或偽造 `gemini.google.com` 的內部請求：送出一律透過頁面上的輸入框與送出按鈕，跟使用者自己操作完全一樣
- 不會繞過任何用量限制，只是延後送出
- DOM 選擇器與用量解析各自集中在單一檔案，Gemini 改版時好修；找不到元素會明確提示

## 整體流程

```
你按下送出 ──► 偵測到用量已滿 ──► 存入佇列（含對話網址與附件）──► 清空輸入框
                                                    │
            重置時間到 ◄────────────────────────────┘
                │
                ▼
  透過 /usage 確認已重置 ──► 桌面通知 ──► 你點通知 ──► 開啟原對話、自動加回附件與文字
                                                                │
                                                                ▼
                                                  你按「送出」（或開啟自動送出）
```

排入佇列時：

1. 攔下送出後，會再確認一次用量確實已滿，然後把文字、附件、對話網址、重置時間存入佇列
2. **確認存檔成功後**才清空輸入框（附件也會從輸入區移除）
3. 重置時間是推估或解析不到時（預設 5 小時後），提示會加註「（時間為估計）」

額度重置後：

1. 到了重置時間（＋30 秒緩衝），透過 `/usage` 確認額度真的已重置；還沒重置就每 2 分鐘重試，最多 10 次
2. 發出桌面通知，點通知後開啟（或切換到）原對話分頁，附件與文字自動填回輸入框
3. 開啟「重置後自動送出（不需確認）」時，會在重置時自動開啟分頁、填入，3 秒倒數後送出（開啟此設定前會跳出確認對話框）
4. 同一對話若有多則排隊訊息，會等 Gemini 回應生成完畢（停止按鈕消失）後依序還原下一則

## 用量偵測

相關檔案：`src/content/usage.js`、`src/background/service-worker.js`

`gemini.google.com` 不允許被內嵌（`X-Frame-Options: DENY`），用量數字又是 Angular 前端動態載入的，所以擴充功能用兩條路線判斷用量。

1. **讀取 `/usage` 頁面**（主要來源）
   - 已經開著 `/usage` 分頁時，直接讀「目前用量」與「每週上限」兩張卡片。分頁在背景的話會先重新整理一次，拿到最新的百分比。使用者自己開的分頁不會被關掉。
   - 沒有開著的話，service worker 會在背景開一個不搶焦點的分頁（`active: false`），並保留 `/u/0`、`/u/1` 這類帳號路徑。等百分比與重置時間渲染出來（約 1–2 秒）就讀取並關閉，同一時間只會開一個。
   - 剛過重置時間時（例如 13:08 讀到「下午 1:07」），不會誤判成隔天的 1:07。
2. **聊天頁的上限橫幅**（備援）
   - 只掃描 `rate-limit-banner`、`message-banner`、`role=alert/status` 這類提示區的短文字，排除輸入框與對話氣泡，再比對英文、繁中、簡中、日文的上限句型。
   - 某個模型單獨達到上限、`/usage` 卻還沒滿的時候，靠這條路線攔截。

用量預設每 2 分鐘更新一次，多個分頁共用同一份結果。

## 攔截與附件

相關檔案：`src/content/interceptor.js`、`src/content/attachments.js`

- 在 `window` 的 capture 階段監聽 `keydown`（Enter，排除 Shift+Enter 與輸入法選字中的 Enter）、`click`（送出按鈕）與停用送出鈕上的 `pointerdown`，只處理 `isTrusted` 真實使用者事件
- Gemini 在生成回應時可能把 `.send-button` 切換為停止鈕（`.stop` / `Stop` / `停止`），`selectors.js` 會自動排除停止狀態避免誤觸
- 有附件時：
  - 在選檔、拖放、貼上圖片當下記下 `File`，排隊時與輸入區的附件預覽卡片比對
  - 對不上的附件（例如 Google 雲端硬碟檔案、擴充功能載入前已加入的檔案）→ 提示並照原本行為放行，不冒險排入缺件訊息
  - 單檔上限 30MB、每則上限 20 個、佇列總量上限 300MB；檔案透過 Service Worker 存入擴充功能專屬的 IndexedDB（`gq-files`），送出或刪除時自動 GC 清理

## 生成中排隊

相關檔案：`src/content/interceptor.js`、`src/content/reply-queue.js`、`src/content/restore.js`

Gemini 生成回應時，`.send-button` 會變成停止鈕，按 Enter 也送不出去。設定「回應生成中也能送出（排隊等回完）」開啟時（預設開啟）：

1. **攔截**：用量未滿、但頁面上有停止鈕（或這個分頁已有等回應的訊息，避免後送的插隊）時，攔下送出。新對話（`/app`）會先等網址變成 `/app/<id>` 才存，存檔成功後才清空輸入框與附件。
2. **佇列項目**：`QUEUE_ADD` 帶 `afterReply`，service worker 存成 `ready` 並記下 `afterReply.tabId`。這類項目不排重置 alarm，SW 也不會自己開分頁去送（`isAutoEligible`、`openNext`、`RESTORE_NEXT` 都排除它們）。
3. **等回完**：`reply-queue.js` 每 500ms 檢查一次。停止鈕消失並穩定 1.5 秒、輸入框是空的、沒有其他還原在進行時，用 `REPLY_NEXT` 取這個分頁、這個對話最早排入的一則，交給 `restore.js` 以自動模式送出。送出後要先看到生成開始（最多等 8 秒），才會送下一則。
4. **送出**：沿用還原流程的 claim token、填入、附件、按真實送出鈕與確認 `user-query`，不重複送出的保護都一樣。差別是走輕量分支：不在原對話就放回佇列（不重新開分頁）；只用頁面上限提示與用量快照判斷，不在背景開 `/usage`；不做重複內容檢查；輸入框有你的內容時放回佇列、不覆蓋。

轉成一般佇列項目（拿掉 `afterReply`）的時機：用量已滿（改成 `waiting` 並帶重置時間）、倒數時取消並選「保留在佇列」、分頁被關閉、瀏覽器重啟後分頁已不存在，以及送出失敗。

## 填入輸入框

相關檔案：`src/content/editor.js`

`gemini.google.com` 的輸入框是 `rich-textarea` 內的 Quill（`.ql-editor[contenteditable="true"]`）富文字編輯器。依序嘗試並讀回驗證：

1. **`document.execCommand('insertText')` ＋ 派發 bubbling `input` 事件**：讓 Quill 與外層 Angular 同步更新內容與送出按鈕啟用狀態
2. **逐行 `insertText` + `insertParagraph`**：處理多行換行段落
3. **合成 `paste` 事件**（`ClipboardEvent` + `DataTransfer`，2000 字以內）
4. **保底備援**：全部失敗時於確認列提供「複製文字」，訊息保留在佇列絕不遺失

## 自動重設

相關檔案：`src/shared/session.js`、`src/content/model.js`

1. 工作階段結束（＋90 秒緩衝）時，透過 `/usage` 確認目前用量已歸零、且每週上限未滿
2. 開啟一個**專用對話**（第一次會自動開新對話並記住網址，之後都固定用同一個；被刪除時會自動再開一個），填入短訊息（預設 `Hello World!`，可在設定頁修改），倒數 3 秒後送出
3. 送出前會在專用對話的模型選單切到設定的模型與思考程度（預設 **4 Hydrogen／低**，快速且最省額度；未解鎖帶有鎖頭 🔒 的模型如 Pro 方案下的 `4 Carbon` 會自動避開，不會誤觸升級視窗。專用對話剛建立時的第一則用目前模型送出，之後才切換）
4. 下一個 5 小時工作階段立即開始倒數

其他行為：

- 電腦不能睡眠（macOS 可在終端機執行 `caffeinate -i`，或調整「電池／能源」設定）
- 如果佇列裡有排隊訊息正在自動送出，就不另外送；連續失敗 3 次會自動暫停並發通知
- 設定頁可調整的項目：訊息內容、模型（`4 Hydrogen`／`自動`／`4 Neon`／`4 Carbon`／`不切換`）與思考程度（`低`／`中等`／`高`／`不調整`）

## 設定頁其他項目

設定頁左側是區塊導覽（視窗較窄時變成頂端的橫列），分成「送出」「通知」「自動重設」「資料」「除錯」「關於」六區，「更新」放在「關於」底下。勾選項目都是切換開關，深色模式跟隨系統外觀。

- 桌面通知開關、用量輪詢頻率、新版本自動檢查開關
- debug log 開關與檢視／複製／清除、模擬「用量已滿」（測試用，見 [TESTING.md](TESTING.md)）、清除所有資料
- Popup 另外會顯示用量的重置倒數，用量卡片底部的狀態欄顯示是否已滿與資料來源；刪除佇列項目採兩段式確認

## 邊緣情況處理

| 情況 | 處理方式 |
|---|---|
| 分頁被關閉（等待中） | 不影響；重置時會開啟新分頁 |
| 送出過程中分頁被關閉 | 標記 `failed`（「請確認是否已送出」），**絕不自動重送** |
| 瀏覽器重啟、alarm 遺失 | `onStartup` 與每次 SW 喚醒都會依佇列重建排程，並清理殘留暫時分頁 |
| 多個 Gemini 分頁／多 Google 帳號 | 用量快照共用；`/u/0` 與 `/u/1` 對話網址嚴格區隔，不會跨帳號誤送；claim token 互斥防重複 |
| 原對話已刪除／網址變了 | 手動模式詢問「要在目前這個對話送出嗎？」；自動模式嘗試重開一次，仍不符則停止並通知 |
| 在 `/app` 新對話連續排入多則 | 第一則送出建立 `/app/<id>` 後，後續同群組訊息自動重新綁定並依序送進同一個對話 |
| 你已經手動送出相同內容 | 偵測到後自動從佇列移除；還原時若對話最後 3 則已有相同文字也會先詢問 |
| 輸入框已有草稿 | 手動模式詢問是否覆蓋；自動模式會先把原草稿存進佇列（標記「草稿」不自動送）再覆蓋 |
| 生成中排隊後切到別的對話 | 暫停，不會送進目前的對話；切回原對話後繼續 |
| 生成中排隊後關掉分頁、或瀏覽器重啟 | 留成一般的「可送出」項目，可從工具列圖示送出 |

支援的網址形式：`/app/<id>`、Google 多帳號路徑 `/u/0/app/...`、`/u/1/app/...`（自動對應同帳號的 `/u/<n>/usage`）以及 `/gem/<id>`。

## gemini.google.com 改版時最容易壞的地方

| 症狀 | 原因 | 要改的檔案 |
|---|---|---|
| Popup 顯示「讀取 /usage 失敗」或百分比一直是 `--` | `gemini.google.com/usage` 的標題文字（「目前用量／每週上限」）或百分比格式改了 | `src/content/usage.js`：`parseUsagePageText()`、`parseUsageCardSlice()` |
| 用量滿了卻沒攔截（`/usage` 未滿但特定模型被擋時） | 聊天頁上限橫幅的位置或文字句型改了 | `src/content/selectors.js` 的 `limitBanner`；`src/content/usage.js` 的 `LIMIT_PATTERNS` |
| 頁面跳出「找不到頁面元素『editor／sendButton／userMessage』」 | DOM 結構或 aria-label 改了 | `src/content/selectors.js`：在對應清單最前面加上新的選擇器 |
| 還原時顯示「無法自動填入輸入框」 | 編輯器不再是 Quill `.ql-editor` 或事件機制變更 | `src/content/editor.js` 的 `fill()` / `getText()` |
| 送出後被標記「失敗」，但其實有送出 | 使用者訊息氣泡選擇器改了（不再是 `user-query`） | `src/content/selectors.js` 的 `userMessage` |
| 有附件時提示「無法保存的附件」或排隊後附件沒移除 | 附件預覽卡片或移除按鈕選擇器改了 | `src/content/selectors.js` 的 `attachmentItem`、`attachmentRemove` |
| 還原時附件加不回去或上傳逾時 | `<input type="file">` 或上傳中指示選擇器改了 | `src/content/selectors.js` 的 `fileInput`、`attachmentUploading` |
| 設定頁「最後一次檢查」顯示「模型切換失敗」 | 模型選單按鈕或選項名稱（如 `4 Hydrogen`／`思考程度`）改版了 | `src/content/selectors.js` 的 `modelSelector`；`src/content/model.js` |

## 專案結構

```
manifest.json
_locales/
  zh_TW/messages.json        繁體中文（所有介面文字的基準）
  zh_CN/messages.json        简体中文
  ja/messages.json           日本語
  en/messages.json           English（default_locale，不支援的語言會退回英文）
icons/                       16/32/48/128 px 原創藍紫佇列圖示
src/
  shared/                    service worker、content script、popup、options 共用（globalThis.GQ）
    constants.js             storage key、狀態、時間常數、訊息類型
    i18n.js                  t()、applyI18n()、時間格式化
    settings.js              設定預設值（含 Gemini 4 模型選項）、讀寫、同步
    logger.js                debug log（環狀緩衝 500 筆，前綴 [GeminiQueue:*]）
    text.js                  文字比對、多帳號 /u/<n> 與 /app、/gem、/usage 網址工具
    session.js               工作階段與自動重設狀態判斷
    version.js               版本比較與 GitHub 更新檢查網址
  background/
    service-worker.js        佇列（唯一寫入者）、alarms、通知、背景 /usage 擷取與分頁協調
    filestore.js             佇列附件存放（擴充功能專屬 IndexedDB: gq-files）
  content/                   依 manifest 順序載入
    selectors.js             ⚠ 所有 Gemini DOM 選擇器與停止鈕排除邏輯
    usage.js                 ⚠ /usage 頁面解析、DOM 橫幅備援、重置時間解析、模擬
    editor.js                ⚠ Quill (.ql-editor) 讀取／清空／填入
    model.js                 ⚠ 自動重設切換模型（自動 / 4 Hydrogen / 4 Neon / 4 Carbon ＋ 思考程度）
    attachments.js           ⚠ 捕捉本機檔案、排隊對應、還原加回
    ui.js                    頁面內提示與確認列（Shadow DOM: <gemini-queue-ui>）
    sender.js                與 SW 溝通、按送出、確認送出成功
    interceptor.js           攔截 Enter 與送出按鈕（用量已滿、或回應生成中）
    restore.js               重置後還原流程（生成中排隊也用它送出）
    reply-queue.js           生成中排隊：等回應完成後依序送出、輸入框上方的提示列
    main.js                  進入點：用量輪詢、/usage 自動回報、SPA 換頁偵測
  popup/                     工具列彈出視窗
  options/                   設定頁
test/                        Node 單元測試與瀏覽器端對端模擬測試頁（test/harness/index.html）
docs/                        官方網站（GitHub Pages，四個語系）
scripts/package.sh           檢查版本號並打包商店用的 zip
scripts/changelog.py         產生四個語系的更新紀錄頁
store/                       商店上架文案與分享預覽圖的產生頁
GUIDE.md                     新手教學：從安裝到使用
TESTING.md                   手動測試清單
PRIVACY.md                   中英雙語隱私權政策
```

標有 ⚠ 的檔案最容易受 Gemini 改版影響。

## 開發與測試

不需要建置，也沒有外部相依套件。要在 Chrome 實測時，到 `chrome://extensions` 開啟開發人員模式，用「載入未封裝項目」選擇專案根目錄即可。設定頁的「模擬「用量已滿」」開關可以在額度沒用完時測試整個流程，手動測試清單在 [TESTING.md](TESTING.md)。

| 指令 | 說明 |
| :--- | :--- |
| `node --test test/` | 執行全部測試 |
| `node --test --test-name-pattern="<名稱>" test/` | 只跑名稱符合的測試 |
| `for f in $(find src -name '*.js'); do node --check "$f"; done` | JS 語法檢查 |
| `python3 -m http.server 8765` | 啟動本機伺服器，再開 `http://localhost:8765/test/harness/index.html` 跑模擬頁面的端對端測試 |
| `python3 scripts/changelog.py` | 產生四個語系的更新紀錄頁 |
| `scripts/package.sh` | 檢查版本號、跑完測試，再打包商店用的 `dist/gemini-queue-<版本>.zip` |

推送到 `main` 或開 PR 時，GitHub Actions 會自動跑全部測試與打包前檢查。

## 發版

修 bug 升 patch 版號，加新功能升 minor 版號，並另開一個「Release x.y.z」commit。以下三處的版本號要一致：

- `manifest.json` 的 `version`
- 官網四個語系頁（`docs/index.html`、`docs/{en,zh-CN,ja}/index.html`）的 `softwareVersion` 與版本標籤
- `store/STORE_LISTING.md` 的版本列

每次發版都要在 `scripts/changelog.py` 的 `RELEASES` 最前面加一筆更新紀錄，四個語系都寫，內容是使用者會看到的改變。升完版號後執行 `python3 scripts/changelog.py`，重新產生更新紀錄頁。

推送到 `main` 之後：

- 有改到 `docs/**` 時，[pages.yml](.github/workflows/pages.yml) 會自動部署官網。
- 不是從商店安裝的擴充功能，每天會讀一次 `main` 上的 `manifest.json`，發現新版本就在 popup 提示，並附上「看更新內容」連結。商店版由 Chrome 自動更新，不做這項檢查。

上架商店前執行 `scripts/package.sh`，它會確認版本號與更新紀錄一致、跑完測試，再產生 zip。上架表單要填的內容在 [store/STORE_LISTING.md](store/STORE_LISTING.md)。

## 參與貢獻

歡迎各種形式的貢獻：

- **回報問題**：開 [GitHub Issue](https://github.com/ivantw829/gemini-queue/issues)，說明 Chrome 版本、重現步驟，並附上設定頁「複製 log」的內容
- **`gemini.google.com` 改版修正**：請參考上方[改版對照表](#geminigooglecom-改版時最容易壞的地方)，通常只需修改 `selectors.js`、`usage.js` 或 `model.js`
- **翻譯**：複製 `_locales/zh_TW/messages.json` 到 `_locales/<語系>/messages.json`，翻譯 `message` 欄位（保留 `{name}` 具名佔位符）；新增介面文字時四個語系都要補上，測試會檢查鍵值一致

開 PR 前請保持：零外部依賴與免建置、不新增權限、不偽造聊天 API 請求、介面文字放入 `_locales`，並通過 `test/` 測試。

## AI 輔助維護

[CLAUDE.md](CLAUDE.md) 是寫給 Claude Code 等 AI 程式助理的專案說明，記錄架構重點、防止重複送出的不變量、發版步驟與設計約束（例如不新增權限、debug log 不記錄訊息內容）。請 AI 協助修改前會自動讀取這份文件，人類貢獻者也可以拿它當作快速了解架構的入口。修改架構或流程時，請一併更新 CLAUDE.md。

## 授權

[MIT License](LICENSE)。可以自由使用、修改、散布，但請保留授權聲明。本軟體依「現狀」提供，不附任何保證。
