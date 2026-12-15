# Chrome Web Store 上架資料（Gemini Queue）

這份文件整理「開發人員主控台」表單需要填的所有文字與數值。最後更新：2026-12-09。

## 1. 基本資訊

| 欄位 | 值 |
|---|---|
| 名稱 | Gemini Queue |
| 類別 (Category) | Productivity（生產力工具） |
| 語言 (Language) | 繁體中文、简体中文、日本語、English（預設） |
| 版本 | 0.3.0（照 `manifest.json`） |

## 2. 單一用途說明（Single purpose）

> 在 gemini.google.com 暫時無法送出訊息時（用量達到上限，或 Gemini 還在回覆上一則），或你想晚點再送時，先把你要送出的訊息排進佇列，等可以送出時再協助你送出。
>
> (EN) Queues the message you tried to send on gemini.google.com when it can't be sent yet (the usage limit is reached, or Gemini is still replying) or when you want it sent later, and helps you send it once it can be.

## 3. 簡短描述（Short description，上限 132 字元）

商店的簡短描述直接取自各語系 `_locales/*/messages.json` 的 `extDescription`，不必另外填。內容如下：

| 語系 | 內容 |
|---|---|
| 繁體中文 | gemini.google.com 用量達上限時保存你要送出的訊息，額度重置後協助你送出。 |
| 简体中文 | gemini.google.com 用量达到上限时保存你要发送的消息，额度重置后协助你发送。 |
| 日本語 | gemini.google.com の利用上限に達したときに送信しようとしたメッセージを保存し、上限がリセットされたあとに送信をお手伝いします。 |
| English | Saves messages you try to send when gemini.google.com usage reaches its limit, and helps you send them after the quota resets. |

## 4. 詳細描述（Detailed description）

### 繁體中文版

```
⚠️ 這是非官方的社群專案，與 Google 沒有隸屬、合作或背書關係。「Gemini」是 Google LLC 的商標，這裡僅用來說明本工具適用的網站。

Gemini Queue 解決重度使用者常遇到的困擾：訊息打完按下送出時，剛好遇到 5 小時算力額度或每週額度上限，寫好的長篇提示詞與附件還得手動複製、記時間回來重送。

【運作方式】
1. 當頁面上顯示用量已達上限時，你照常按送出，Gemini Queue 會攔下訊息與本機附件存入本機佇列，並清空輸入框。
2. 到了重置時間，發出桌面通知提醒。
3. 點擊通知會開啟原本的對話（支援多帳號 /u/N 與 Gems），自動填回文字與附件並顯示確認列。
4. 也可在設定頁開啟「重置後自動送出」（預設關閉，附有明確警告）。

【回覆中也能先送】
Gemini 還在回覆時，本來不能送出下一則。現在可以照常按送出，訊息會先排隊，回完後倒數 3 秒依序自動送出。輸入框上方的提示列可以取消下一則或全部清除；你正在打字時不會送，切到別的對話也會暫停。不需要的話可以在設定頁關閉。

【定時送出與記住模型】
額度還有剩時，也能把打好的訊息排到指定時間送出（最遠 30 天內）。排隊時選的模型（4 Hydrogen、4 Neon、4 Carbon）會記下來，送出前切回去；新對話頁不切換。

【用量進度條與提醒】
工具列小視窗會顯示 5 小時與每週用量百分比及重置時間。資料來自你自己的 gemini.google.com/usage 頁面：若沒有開著的用量頁，擴充功能會在背景開一個不搶焦點的分頁讀取後立即關閉。用量超過門檻（預設 80%、95%）時發通知提醒；也可以讓工具列圖示顯示用量或倒數，或在 Gemini 頁面右下角顯示用量小標。設定頁會列出最近的工作階段與每週最高用量。

【自動重設（選用，預設關閉）】
5 小時工作階段歸零時，自動在一個專用對話送出一則短訊息（文字可自訂），讓下一個工作階段立刻開始計時。只會在你開啟後運作，且只在專用對話送出，不會碰你其他的對話。可以限定時段，每週用量達到設定的百分比就暫停。

【特色】
- 完全在本機運作：沒有外部伺服器、不上傳任何資料、不載入遠端程式碼
- 支援文字與本機加入的附件排隊（圖片、PDF 等存在本機 IndexedDB，送出後自動清除）
- 佇列可隨時編輯、刪除、調整順序，或立即嘗試送出；失敗的訊息可以一次重試或清除
- 開啟自動送出時，個別訊息可以設成「這則要我確認」；放太久的訊息不會突然自動送出
- 設定與佇列文字可以匯出成檔案備份，再匯入回來
- 多分頁防重複送出鎖定機制

【權限說明】
- storage／alarms／notifications：本機儲存佇列與設定、排程重置檢查、發送通知
- 僅要求 https://gemini.google.com/* 網站權限，不會存取其他網站

【隱私與開源】
所有資料只存在本機瀏覽器，開發者完全不收集任何資料。
隱私權政策：https://github.com/ivantw829/gemini-queue/blob/main/PRIVACY.md
開源專案（MIT）：https://github.com/ivantw829/gemini-queue
Discord 社群：https://discord.gg/yEpS7vSJtv
```

### English version

```
⚠️ This is an unofficial, community-built project. It is not affiliated with, endorsed by, or sponsored by Google. "Gemini" is a trademark of Google LLC, used here only to describe the site this tool works with.

Gemini Queue helps when you hit a 5-hour or weekly usage limit on gemini.google.com right as you press send: it saves your prompt and local file attachments into a local queue, notifies you when your quota resets, and fills everything back into the original conversation for you to review and send.

FEATURES
- 100% local: no external server, no data collection, no remote code
- Supports queuing text and local file attachments (stored in local IndexedDB and deleted once sent)
- Supports multi-account URLs (/u/0, /u/1) and Gems (/gem/...)
- Multi-tab coordination prevents duplicate sends
- Usage bars: shows your 5-hour and weekly usage and reset times, read from your own gemini.google.com/usage page (if it isn't open, a background tab is opened without stealing focus and closed right after)
- Optional auto-reset (off by default): when the 5-hour session ends, sends one short message (customizable) in a dedicated conversation so the next session starts counting right away. It never posts in your other conversations.
- Auto-send after reset is also optional and off by default
- Send while Gemini is still replying: press send mid-reply and the message is queued, then sent automatically, in order, after a 3-second countdown once the reply ends. A small bar above the input box lets you cancel the next one or clear them all. Can be turned off in Options.
- Send at a set time: schedule a typed message for later, even when you have quota left (up to 30 days ahead)
- Remembers the model (4 Hydrogen, 4 Neon, 4 Carbon) each message was queued with and switches back before sending; not on the new-chat page
- Usage warnings at thresholds you choose (80% and 95% by default), an optional toolbar badge with usage or a countdown, and an optional usage label on the Gemini page
- Queue management: reorder, retry or clear failed messages in bulk, mark single messages "Ask me first", and export or import a backup of your settings and queued text
- Usage history: peak usage of recent sessions and weeks, kept on your computer as numbers only
- Auto reset can be limited to certain hours and pauses when weekly usage reaches a set percentage

PRIVACY & SOURCE
Privacy policy: https://github.com/ivantw829/gemini-queue/blob/main/PRIVACY.md
Source code (MIT): https://github.com/ivantw829/gemini-queue
```

## 5. 隱私權政策網址（Privacy policy URL）

```
https://github.com/ivantw829/gemini-queue/blob/main/PRIVACY.md
```

## 6. 權限理由（Permission justification）

| 權限 | 理由 |
|---|---|
| `storage` | 在使用者本機儲存待送出的訊息佇列、狀態快照與設定，不涉及任何伺服器端儲存。 |
| `alarms` | 在預估的額度重置時間與使用者指定的定時送出時間排程檢查與通知，避免持續背景輪詢消耗資源。 |
| `notifications` | 額度重置、自動送出需要使用者處理，或用量快滿（使用者可關閉）時，發送桌面通知提醒使用者。 |
| Host permission `https://gemini.google.com/*` | 只在 gemini.google.com 網頁聊天運作：偵測頁面上限提示、攔截已滿時或回應生成中的送出動作、並在之後填回輸入框送出。不存取其他網域。 |

## 7. 隱私權實務（Privacy practices 分頁）

**單一用途**：填第 2 節的文字。

**是否使用遠端程式碼（Remote code）**：否（No）。所有 JS 都打包在 zip 內，沒有 `eval`、沒有從網路載入腳本。

**資料使用（Data usage）勾選**：

開發者不會收集或傳送任何使用者資料，資料只存在使用者本機。依商店的定義，「收集」指資料離開裝置傳給開發者或第三方，因此以下類別全部**不勾**：

- 個人身分資訊、健康資訊、財務與付款資訊、驗證資訊、個人通訊、位置、網頁瀏覽記錄、使用者活動、網站內容

最下方三項聲明**全部勾選**：

- [x] 我不會將使用者資料出售或轉讓給第三方（核准的用途除外）
- [x] 我不會基於與項目單一用途無關的目的使用或轉讓使用者資料
- [x] 我不會基於判斷信用度或放款目的使用或轉讓使用者資料

> 註：佇列中的訊息文字與附件屬於「個人通訊／網站內容」，但只存在 `chrome.storage.local` 與擴充功能自己的 IndexedDB，從不離開裝置。若審核方認定本機處理也算，可改勾「網站內容」並說明僅存於本機。

## 8. 圖片素材

| 項目 | 規格 | 狀態 |
|---|---|---|
| 商店圖示 | 128×128 PNG | 使用 `icons/icon128.png` |
| 螢幕截圖 | 1280×800 或 640×400，PNG/JPEG，1–5 張 | 需另外擷取（建議：小視窗的雙進度條、輸入框上方的「已排入佇列」提示、重置後的確認列、設定頁） |
| 小型宣傳圖塊 | 440×280 PNG/JPEG | 選填 |
| 大型宣傳圖塊 | 1400×560 PNG/JPEG | 選填 |

截圖可以搭配設定頁的「模擬用量已滿」開關產生上限情境，不必真的用完額度。截圖中不要出現真實的帳號名稱、頭像或私人對話內容。

## 9. 打包與上傳

```bash
scripts/package.sh
```

腳本會依序檢查版本號三處一致、manifest 引用的檔案與權限、各語系名稱與描述長度、圖示尺寸，接著跑 JS 語法檢查與全部測試，最後產生 `dist/gemini-queue-<版本>.zip`。zip 只包含 `manifest.json`、`_locales/`、`icons/*.png` 與 `src/`，不含文件、測試與官網。

上傳步驟：

1. 到 [Chrome 線上應用程式商店開發人員主控台](https://chrome.google.com/webstore/devconsole)（首次需支付一次性註冊費）。
2. 新增項目，上傳 `dist/gemini-queue-<版本>.zip`。
3. 「商店資訊」分頁：填第 1、4 節，上傳第 8 節的圖片；各語系可分別填詳細描述。
4. 「隱私權實務」分頁：填第 2、5、6、7 節。
5. 「發布」分頁：選擇公開範圍後送審。

之後更新版本時，照 CLAUDE.md 的發版流程升版號，再跑一次 `scripts/package.sh`，到同一個項目的「套件」分頁上傳新 zip。商店會拒收版本號沒有比上一版高的 zip。

## 10. 給審核人員的測試說明（Test instructions）

需要時可貼在「發布」分頁的測試說明欄：

```
No account credentials are required beyond a regular Google account with access to gemini.google.com.
To trigger the core feature without actually exhausting the quota: open the extension's Options page, enable the option Simulate "limit reached" in the Debugging section (set how many minutes until the simulated reset), then go to gemini.google.com and press Send. The message is saved to the queue (visible in the toolbar popup) and restored into the composer when the simulated reset time passes.
Auto-send and auto-reset are both off by default and only run after the user enables them in Options.
To try queueing while Gemini is replying (on by default, no simulation needed): ask Gemini something that takes a while to answer, type another message while it is still replying and press Enter. The message is queued, and sent automatically after a 3-second countdown once the reply ends.
```
