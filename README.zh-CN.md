<div align="center">

<img src="icons/icon128.png" width="96" height="96" alt="Gemini Queue 图标">

# Gemini Queue

**Gemini 用量满了，消息先帮你排队，额度恢复后再发送。**

[繁體中文](README.md) ・ **简体中文** ・ [English](README.en.md) ・ [日本語](README.ja.md)

[![Chrome 应用商店](https://img.shields.io/chrome-web-store/v/migfemmibpedmkkgdjbekjeeiohpcnei?label=Chrome%20%E5%BA%94%E7%94%A8%E5%95%86%E5%BA%97&logo=googlechrome&logoColor=white)](https://chromewebstore.google.com/detail/migfemmibpedmkkgdjbekjeeiohpcnei?utm_source=item-share-cb)
[![测试](https://github.com/ivantw829/gemini-queue/actions/workflows/test.yml/badge.svg)](https://github.com/ivantw829/gemini-queue/actions/workflows/test.yml)
[![许可：MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

[**添加到 Chrome**](https://chromewebstore.google.com/detail/migfemmibpedmkkgdjbekjeeiohpcnei?utm_source=item-share-cb) ・ [官方网站与新手教程](https://ivantw829.github.io/gemini-queue/zh-CN/) ・ [Discord 讨论群](https://discord.gg/yEpS7vSJtv) ・ [更新日志](https://ivantw829.github.io/gemini-queue/zh-CN/changelog/)

<img src="docs/og-image-zh-CN.jpg" width="720" alt="Gemini Queue：用量满了，消息先排队。右侧是工具栏 popup，上方是 5 小时与每周用量，下方是排队中的消息">

<sub>右侧是工具栏 popup：上方是 5 小时与每周用量条，卡片底部显示“用量已满”；下方是队列，每条消息有状态标签、对话 id、创建时间与附件。</sub>

</div>

> Gemini Queue 是**非官方**的社区开源项目，与 Google 没有隶属、合作或背书关系。“Gemini”是 Google LLC 的商标，这里只用来说明本工具适用的网站。

## 目录

- **使用说明**：[这是什么？](#这是什么) ・ [功能](#功能) ・ [安装](#安装) ・ [使用方式](#使用方式) ・ [隐私与安全](#隐私与安全) ・ [常见问题](#常见问题) ・ [获取帮助](#获取帮助)
- **技术文档**：[设计原则](#设计原则) ・ [整体流程](#整体流程) ・ [用量检测](#用量检测) ・ [拦截与附件](#拦截与附件) ・ [生成中排队](#生成中排队) ・ [填入输入框](#填入输入框) ・ [自动重置](#自动重置) ・ [设置页其他项目](#设置页其他项目) ・ [边缘情况处理](#边缘情况处理) ・ [gemini.google.com 改版时最容易坏的地方](#geminigooglecom-改版时最容易坏的地方) ・ [项目结构](#项目结构) ・ [开发与测试](#开发与测试) ・ [发版](#发版) ・ [参与贡献](#参与贡献) ・ [AI 辅助维护](#ai-辅助维护) ・ [许可](#许可)

## 这是什么？

你在 Gemini 打完一大段消息，还附了几个文件，按下发送才发现用量已经满了。这时通常只能把文字复制到别处，记住几点要回来，到时候再找回原来的对话，重新上传、重新粘贴。

Gemini Queue 是一个 Chrome 扩展程序，帮你把这些事做完：

1. **用量满了，照常按发送**：消息和附件会存进你电脑里的队列，并记下是哪一个对话。
2. **额度恢复时通知你**：扩展程序会确认额度真的重置了，再发出桌面通知。
3. **点一下就回到原对话**：文字与附件自动填回输入框，由你按下发送。

另外，Gemini 还在回复时本来不能发送下一条，装了之后可以照常按发送，消息会先排队，等回复完再自动发送。除了这两种情况，它不会拦截任何东西。

## 功能

- **消息不会丢**：确认保存好之后才清空输入框。任何一步失败，消息都会留在队列里，也可以直接复制文字。
- **回复中也能先发**：Gemini 还在回复时按发送，消息会先排队，回复完后倒计时 3 秒自动发送，一条接一条。不需要的话，可以在设置页关闭“回复生成中也能发送（排队等回复完）”。
- **附件一起排队**：从电脑选取、拖放或粘贴的图片、PDF 等文件会连同文字保存，额度恢复后自动加回，等上传完成才发送。
- **用量一目了然**：点击工具栏图标，就能看到“当前用量（5 小时）”与“每周上限”的百分比和重置时间。
- **由你决定何时发送**：默认是通知加确认，不会擅自发送。想要全自动，可以到设置页开启“重置后自动发送”。
- **自动重置（可选）**：5 小时会话归零时，自动发送一条短消息，让下一轮马上开始倒计时。睡一觉起来可以接连用到两个会话。
- **支持多账号与 Gems**：不同 Google 账号的对话和用量分开处理，不会发错账号。
- **不会重复发送**：开了多个标签页、自己先手动发送、发送途中关掉标签页，这些情况都有保护。
- **四种界面语言**：繁體中文、简体中文、English、日本語，跟随 Chrome 的界面语言自动切换。

## 安装

1. 打开 **[Chrome 应用商店的 Gemini Queue 页面](https://chromewebstore.google.com/detail/migfemmibpedmkkgdjbekjeeiohpcnei?utm_source=item-share-cb)**，点击“添加至 Chrome”。
2. 把 Gemini Queue 固定到工具栏（拼图图标 🧩 → 图钉 📌）。
3. 已经打开的 Gemini 标签页要**刷新一次**，扩展程序才会开始运作。

之后有新版本时，Chrome 会自动更新。

第一次使用的话，可以看[官方网站的新手教程](https://ivantw829.github.io/gemini-queue/zh-CN/)，里面有从零开始的步骤、睡前自动重置的检查清单与疑难解答。

## 使用方式

### 平常

什么都不用做。想看用量时，点一下工具栏图标。

### Gemini 还在回复时

Gemini 回复到一半，你已经想好下一句了：照常输入、按 Enter 就好。消息会先排队，页面下方显示：

> Gemini 还在回复，消息已排队，回复完后会自动发送

输入框上方会出现一个小提示栏，例如“回复完成后将发送 2 条”，可以按“取消下一条”或“全部清除”。回复完之后会出现“回复已完成，3 秒后发送下一条”的倒计时栏，你可以按“立即发送”或“取消自动发送”，不按就会自动发送，发送完再等下一条回复完。

- 只会发进你排队时所在的对话。切到别的对话会暂停，切回来后继续。
- 输入框里有你正在输入的内容时不会发送，等你发送（会排到最后）或清空之后再继续。
- 回复完时刚好用量满了，排队的消息会自动改成等待额度重置，就跟下面的“用量满了”一样。
- 关掉这个标签页的话，消息会留在队列里，之后可以从工具栏图标发送。

不需要这个功能的话，到设置页“发送”区关闭“回复生成中也能发送（排队等回复完）”，就会恢复 Gemini 原本的行为。

### 用量满了

照常输入消息、加上附件，按 Enter 或发送按钮。扩展程序会拦下这次发送，把消息存进队列，页面下方会显示：

> 用量已满，消息已加入队列，预计 HH:MM 重置

如果重置时间是估算的，后面会加注“（时间为估计）”。工具栏图标上的数字是队列里的消息数量：蓝色是等待中，绿色是可以发送，红色是有消息发送失败。

### 额度恢复后

你会收到桌面通知“Gemini 额度已重置”。点击通知后会打开原来的对话，文字与附件自动填回输入框，页面下方出现确认栏：

| 选项 | 结果 |
|---|---|
| **发送** | 发送消息，确认它出现在对话里之后才从队列移除 |
| **取消** | 从队列移除，文字留在输入框让你自己处理 |
| **保留在队列** | 清空输入框，消息留在队列，之后可以再试 |

同一个对话排了好几条消息时，会等 Gemini 回应完，再依次处理下一条。

### 管理队列

点击工具栏图标可以看到队列列表，每条消息都能**编辑**文字、**立即尝试**（打开原对话并恢复）或**删除**。Gemini 回复中排队的消息会标成“等回复”，由原标签页在回复完后发送，所以没有“立即尝试”。右上角有两个图标：循环箭头是“重新查询用量”，滑杆图标会打开设置页，可以调整生成中排队、通知、用量更新频率、自动发送与自动重置。

### 自动重置（可选，默认关闭）

Gemini 的 5 小时额度归零后，要等你**发送下一条消息**才会开始算新的一轮。如果会话在你睡觉时结束，额度会一直停在 0%，直到你起床发送第一条消息才重新起算。

开启“自动重置”后，扩展程序会在会话归零时，到一个专用对话发送一条短消息（默认是 `Hello World!`，并切到最省额度的模型），让下一轮立刻开始倒计时。举例来说，凌晨 3 点自动发送，早上 7 点起床时，这一轮 8 点就会重置。你可以先用 1 小时，8 点再接上一个完整的新会话。

使用前请留意：

- Chrome 必须开着，电脑不能进入睡眠，Gemini 要保持登录。
- 发送时会把 Chrome 窗口带到最前面，白天也一样。
- 连续失败 3 次会自动暂停并通知你。

## 隐私与安全

- **数据只留在你的电脑**：队列的文字与附件都存在你自己的 Chrome 里，消息发送或删除时一并清除。这个项目没有服务器，不会上传任何数据。
- **权限很少**：只在 `gemini.google.com` 运作，只要求存储、定时与通知三项权限。
- **不绕过用量限制**：它只是帮你**延后**发送。发送时用的是页面上的输入框与发送按钮，跟你自己晚点回来操作一样。
- **代码完全公开**：以 MIT 许可开源，任何人都能检查它做了什么。

完整说明见[隐私权政策](PRIVACY.md)（繁体中文与英文）。

## 常见问题

**这会让我多用额度，或绕过 Google 的限制吗？**
不会。它只在你被挡下时把消息存起来，等额度恢复后再通过页面上的发送按钮发送，跟你自己晚点回来粘贴发送完全一样。

**我的消息与附件会被传到哪里？**
哪里都不会。队列文字只存在你自己 Chrome 的 `chrome.storage.local`，附件存在扩展程序自己的本地 IndexedDB（`gq-files`），消息发送或删除时就会一并清除。详见 [PRIVACY.md](PRIVACY.md)。

**为什么偶尔会看到后台闪过一个 `gemini.google.com/usage` 标签页，又马上关掉？**
Gemini 的用量页无法内嵌读取，所以扩展程序会在后台开一个不抢焦点的 `/usage` 标签页，读到最新百分比后（约 1–2 秒）立刻关闭。不想看到它开关标签页的话，可以在设置页把“用量轮询频率”调长（最长 30 分钟），或自己把一个 `/usage` 标签页固定在浏览器里，扩展程序会直接使用那个标签页。

**可以传图片或 PDF 附件吗？**
可以。从电脑选取、拖放或从剪贴板粘贴的文件都会连同文字一起排队。Google 云端硬盘的附件无法保存，遇到时会提示你，并按原来的方式处理。单个文件上限 30MB，每条消息最多 20 个文件。

**支持多个 Google 账号或 Gems 吗？**
支持。排队时会保留账号路径（`/u/0`、`/u/1`…）与 Gem，查询用量时也会对应同一个账号，不会发错账号或读错额度。

**电脑睡眠或 Chrome 关闭时会怎样？**
Chrome 关闭时无法执行定时任务。下次打开 Chrome 会自动重建定时任务；如果重置时间已经过了，会立刻检查并通知你。

**支持 Gemini 手机 App 或 Google AI Studio 吗？**
不支持，目前只支持 `https://gemini.google.com/` 网页版。

## 获取帮助

- 使用上的问题，欢迎到 [Discord 讨论群](https://discord.gg/yEpS7vSJtv)提问。
- 发现问题请开 [GitHub Issue](https://github.com/ivantw829/gemini-queue/issues)，说明 Chrome 版本与复现步骤。可以的话，先在设置页开启 debug log、复现问题，再点击“复制日志”附上（日志不含消息内容与文件名）。
- 如果你用的是 Claude，可以看姊妹项目 [Claude Queue](https://github.com/ivantw829/claude-queue)。
- 如果你用的是 ChatGPT，可以看姊妹项目 [ChatGPT Queue](https://github.com/ivantw829/chatgpt-queue)（预览版，尚未在实际碰到上限时验证）。

---

# 技术文档

以下内容写给想了解运作原理、协助修正或参与开发的人。一般使用不需要阅读。

## 设计原则

- Manifest V3、纯 JavaScript，**零依赖、不需要构建**
- 只在 `https://gemini.google.com/*` 运作；权限只有 `storage`、`alarms`、`notifications`
- 没有自己的服务器、不上传任何数据、不加载远程代码；唯一的外部连接是每天读一次 GitHub 上的 `manifest.json` 版本号（不带参数与 cookie，可关闭，商店版不会连接）
- 不重放或伪造 `gemini.google.com` 的内部请求：发送一律通过页面上的输入框与发送按钮，跟用户自己操作完全一样
- 不会绕过任何用量限制，只是延后发送
- DOM 选择器与用量解析各自集中在单一文件，Gemini 改版时好修；找不到元素会明确提示

## 整体流程

```
你按下发送 ──► 检测到用量已满 ──► 存入队列（含对话网址与附件）──► 清空输入框
                                                    │
            重置时间到 ◄────────────────────────────┘
                │
                ▼
  通过 /usage 确认已重置 ──► 桌面通知 ──► 你点击通知 ──► 打开原对话、自动加回附件与文字
                                                                │
                                                                ▼
                                                  你按“发送”（或开启自动发送）
```

加入队列时：

1. 拦下发送后，会再确认一次用量确实已满，然后把文字、附件、对话网址、重置时间存入队列
2. **确认保存成功后**才清空输入框（附件也会从输入区移除）
3. 重置时间是估算或解析不到时（默认 5 小时后），提示会加注“（时间为估计）”

额度重置后：

1. 到了重置时间（＋30 秒缓冲），通过 `/usage` 确认额度真的已重置；还没重置就每 2 分钟重试，最多 10 次
2. 发出桌面通知，点击通知后打开（或切换到）原对话标签页，附件与文字自动填回输入框
3. 开启“重置后自动发送（无需确认）”时，会在重置时自动打开标签页、填入，3 秒倒计时后发送（开启此设置前会弹出确认对话框）
4. 同一对话若有多条排队消息，会等 Gemini 回应生成完毕（停止按钮消失）后依次恢复下一条

## 用量检测

相关文件：`src/content/usage.js`、`src/background/service-worker.js`

`gemini.google.com` 不允许被嵌入（`X-Frame-Options: DENY`），用量数字又是 Angular 前端动态加载的，所以扩展程序用两条路线判断用量。

1. **读取 `/usage` 页面**（主要来源）
   - 已经开着 `/usage` 标签页时，直接读“当前用量”与“每周上限”两张卡片。标签页在后台的话会先刷新一次，拿到最新的百分比。用户自己开的标签页不会被关掉。
   - 没有开着的话，service worker 会在后台开一个不抢焦点的标签页（`active: false`），并保留 `/u/0`、`/u/1` 这类账号路径。等百分比与重置时间渲染出来（约 1–2 秒）就读取并关闭，同一时间只会开一个。
   - 刚过重置时间时（例如 13:08 读到“下午 1:07”），不会误判成第二天的 1:07。
2. **聊天页的上限横幅**（备用）
   - 只扫描 `rate-limit-banner`、`message-banner`、`role=alert/status` 这类提示区的短文字，排除输入框与对话气泡，再比对英文、繁中、简中、日文的上限句型。
   - 某个模型单独达到上限、`/usage` 却还没满的时候，靠这条路线拦截。

用量默认每 2 分钟更新一次，多个标签页共用同一份结果。

## 拦截与附件

相关文件：`src/content/interceptor.js`、`src/content/attachments.js`

- 在 `window` 的 capture 阶段监听 `keydown`（Enter，排除 Shift+Enter 与输入法选字中的 Enter）、`click`（发送按钮）与禁用状态的发送按钮上的 `pointerdown`，只处理 `isTrusted` 真实用户事件
- Gemini 在生成回应时可能把 `.send-button` 切换为停止按钮（`.stop` / `Stop` / `停止`），`selectors.js` 会自动排除停止状态避免误触
- 有附件时：
  - 在选文件、拖放、粘贴图片当下记下 `File`，排队时与输入区的附件预览卡片比对
  - 对不上的附件（例如 Google 云端硬盘文件、扩展程序加载前已添加的文件）→ 提示并按原来的行为放行，不冒险把缺附件的消息加入队列
  - 单个文件上限 30MB、每条上限 20 个、队列总量上限 300MB；文件通过 Service Worker 存入扩展程序专属的 IndexedDB（`gq-files`），发送或删除时自动 GC 清理

## 生成中排队

相关文件：`src/content/interceptor.js`、`src/content/reply-queue.js`、`src/content/restore.js`

Gemini 生成回复时，`.send-button` 会变成停止按钮，按 Enter 也发不出去。设置“回复生成中也能发送（排队等回复完）”开启时（默认开启）：

1. **拦截**：用量未满、但页面上有停止按钮（或这个标签页已有等回复的消息，避免后发的插队）时，拦下发送。新对话（`/app`）会先等网址变成 `/app/<id>` 才保存，保存成功后才清空输入框与附件。
2. **队列项目**：`QUEUE_ADD` 带 `afterReply`，service worker 存成 `ready` 并记下 `afterReply.tabId`。这类项目不设置重置 alarm，SW 也不会自己打开标签页去发送（`isAutoEligible`、`openNext`、`RESTORE_NEXT` 都排除它们）。
3. **等回复完**：`reply-queue.js` 每 500ms 检查一次。停止按钮消失并稳定 1.5 秒、输入框是空的、没有其他恢复在进行时，用 `REPLY_NEXT` 取这个标签页、这个对话最早加入的一条，交给 `restore.js` 以自动模式发送。发送后要先看到生成开始（最多等 8 秒），才会发送下一条。
4. **发送**：沿用恢复流程的 claim token、填入、附件、按真实发送按钮与确认 `user-query`，防止重复发送的保护都一样。差别是走轻量分支：不在原对话就放回队列（不重新打开标签页）；只用页面上限提示与用量快照判断，不在后台打开 `/usage`；不做重复内容检查；输入框有你的内容时放回队列、不覆盖。

转成一般队列项目（去掉 `afterReply`）的时机：用量已满（改成 `waiting` 并带重置时间）、倒计时时取消并选“保留在队列”、标签页被关闭、浏览器重启后标签页已不存在，以及发送失败。

## 填入输入框

相关文件：`src/content/editor.js`

`gemini.google.com` 的输入框是 `rich-textarea` 内的 Quill（`.ql-editor[contenteditable="true"]`）富文本编辑器。依次尝试并读回验证：

1. **`document.execCommand('insertText')` ＋ 派发 bubbling `input` 事件**：让 Quill 与外层 Angular 同步更新内容与发送按钮启用状态
2. **逐行 `insertText` + `insertParagraph`**：处理多行换行段落
3. **合成 `paste` 事件**（`ClipboardEvent` + `DataTransfer`，2000 字以内）
4. **保底方案**：全部失败时在确认栏提供“复制文字”，消息保留在队列绝不丢失

## 自动重置

相关文件：`src/shared/session.js`、`src/content/model.js`

1. 会话结束（＋90 秒缓冲）时，通过 `/usage` 确认当前用量已归零、且每周上限未满
2. 打开一个**专用对话**（第一次会自动开新对话并记住网址，之后都固定用同一个；被删除时会自动再开一个），填入短消息（默认 `Hello World!`，可在设置页修改），倒计时 3 秒后发送
3. 发送前会在专用对话的模型菜单切到设置的模型与思考程度（默认 **4 Hydrogen／低**，快速且最省额度；未解锁带有锁头 🔒 的模型如 Pro 方案下的 `4 Carbon` 会自动避开，不会误触升级窗口。专用对话刚创建时的第一条用当前模型发送，之后才切换）
4. 下一个 5 小时会话立即开始倒计时

其他行为：

- 电脑不能睡眠（macOS 可在终端执行 `caffeinate -i`，或调整“电池／节能”设置）
- 如果队列里有排队消息正在自动发送，就不另外发送；连续失败 3 次会自动暂停并发通知
- 设置页可调整的项目：消息内容、模型（`4 Hydrogen`／`自动`／`4 Neon`／`4 Carbon`／`不切换`）与思考程度（`低`／`中等`／`高`／`不调整`）

## 设置页其他项目

设置页左侧是分区导航（窗口较窄时变成顶部的横栏），分为“发送”“通知”“自动重置”“数据”“调试”“关于”六个分区，“更新”放在“关于”下面。勾选项都是切换开关，深色模式跟随系统外观。

- 桌面通知开关、用量轮询频率、新版本自动检查开关
- debug log 开关与查看／复制／清除、模拟“用量已满”（测试用，见 [TESTING.md](TESTING.md)）、清除所有数据
- Popup 另外会显示用量的重置倒计时，用量卡片底部的状态栏显示是否已满与数据来源；删除队列项目采用两段式确认

## 边缘情况处理

| 情况 | 处理方式 |
|---|---|
| 标签页被关闭（等待中） | 不影响；重置时会打开新标签页 |
| 发送过程中标签页被关闭 | 标记 `failed`（提示确认是否已发送），**绝不自动重发** |
| 浏览器重启、alarm 丢失 | `onStartup` 与每次 SW 唤醒都会依队列重建定时任务，并清理残留的临时标签页 |
| 多个 Gemini 标签页／多 Google 账号 | 用量快照共用；`/u/0` 与 `/u/1` 对话网址严格区分，不会跨账号误发；claim token 互斥防重复 |
| 原对话已删除／网址变了 | 手动模式询问“要在当前对话发送吗？”；自动模式尝试重开一次，仍不符则停止并通知 |
| 在 `/app` 新对话连续加入多条 | 第一条发送建立 `/app/<id>` 后，后续同组消息自动重新绑定并依次发进同一个对话 |
| 你已经手动发送相同内容 | 检测到后自动从队列移除；恢复时若对话最后 3 条已有相同文字也会先询问 |
| 输入框已有草稿 | 手动模式询问是否覆盖；自动模式会先把原草稿存进队列（标记“草稿”不自动发送）再覆盖 |
| 生成中排队后切到别的对话 | 暂停，不会发进当前的对话；切回原对话后继续 |
| 生成中排队后关掉标签页、或浏览器重启 | 留成一般的“可发送”项目，可从工具栏图标发送 |

支持的网址形式：`/app/<id>`、Google 多账号路径 `/u/0/app/...`、`/u/1/app/...`（自动对应同账号的 `/u/<n>/usage`）以及 `/gem/<id>`。

## gemini.google.com 改版时最容易坏的地方

| 症状 | 原因 | 要改的文件 |
|---|---|---|
| Popup 显示“读取 /usage 失败”或百分比一直是 `--` | `gemini.google.com/usage` 的标题文字（“当前用量／每周上限”）或百分比格式改了 | `src/content/usage.js`：`parseUsagePageText()`、`parseUsageCardSlice()` |
| 用量满了却没拦截（`/usage` 未满但特定模型被挡时） | 聊天页上限横幅的位置或文字句型改了 | `src/content/selectors.js` 的 `limitBanner`；`src/content/usage.js` 的 `LIMIT_PATTERNS` |
| 页面提示找不到页面元素（`editor`／`sendButton`／`userMessage`） | DOM 结构或 aria-label 改了 | `src/content/selectors.js`：在对应列表最前面加上新的选择器 |
| 恢复时显示“无法自动填入输入框” | 编辑器不再是 Quill `.ql-editor` 或事件机制变更 | `src/content/editor.js` 的 `fill()` / `getText()` |
| 发送后被标记“失败”，但其实已发送 | 用户消息气泡选择器改了（不再是 `user-query`） | `src/content/selectors.js` 的 `userMessage` |
| 有附件时提示含有无法保存的附件，或排队后附件没移除 | 附件预览卡片或移除按钮选择器改了 | `src/content/selectors.js` 的 `attachmentItem`、`attachmentRemove` |
| 恢复时附件加不回去或上传超时 | `<input type="file">` 或上传中指示选择器改了 | `src/content/selectors.js` 的 `fileInput`、`attachmentUploading` |
| 设置页“最后一次检查”显示“模型切换失败” | 模型菜单按钮或选项名称（如 `4 Hydrogen`／`思考程度`）改版了 | `src/content/selectors.js` 的 `modelSelector`；`src/content/model.js` |

## 项目结构

```
manifest.json
_locales/
  zh_TW/messages.json        繁體中文（所有界面文字的基准）
  zh_CN/messages.json        简体中文
  ja/messages.json           日本語
  en/messages.json           English（default_locale，不支持的语言会退回英文）
icons/                       16/32/48/128 px 原创蓝紫队列图标
src/
  shared/                    service worker、content script、popup、options 共用（globalThis.GQ）
    constants.js             storage key、状态、时间常量、消息类型
    i18n.js                  t()、applyI18n()、时间格式化
    settings.js              设置默认值（含 Gemini 4 模型选项）、读写、同步
    logger.js                debug log（环形缓冲 500 条，前缀 [GeminiQueue:*]）
    text.js                  文字比对、多账号 /u/<n> 与 /app、/gem、/usage 网址工具
    session.js               会话与自动重置状态判断
    version.js               版本比较与 GitHub 更新检查网址
  background/
    service-worker.js        队列（唯一写入者）、alarms、通知、后台 /usage 抓取与标签页协调
    filestore.js             队列附件存放（扩展程序专属 IndexedDB: gq-files）
  content/                   依 manifest 顺序加载
    selectors.js             ⚠ 所有 Gemini DOM 选择器与停止按钮排除逻辑
    usage.js                 ⚠ /usage 页面解析、DOM 横幅备用、重置时间解析、模拟
    editor.js                ⚠ Quill (.ql-editor) 读取／清空／填入
    model.js                 ⚠ 自动重置切换模型（自动 / 4 Hydrogen / 4 Neon / 4 Carbon ＋ 思考程度）
    attachments.js           ⚠ 捕捉本地文件、排队对应、恢复时加回
    ui.js                    页面内提示与确认栏（Shadow DOM: <gemini-queue-ui>）
    sender.js                与 SW 通信、按发送、确认发送成功
    interceptor.js           拦截 Enter 与发送按钮（用量已满、或回复生成中）
    restore.js               重置后恢复流程（生成中排队也用它发送）
    reply-queue.js           生成中排队：等回复完成后依次发送、输入框上方的提示栏
    main.js                  入口：用量轮询、/usage 自动上报、SPA 换页检测
  popup/                     工具栏弹出窗口
  options/                   设置页
test/                        Node 单元测试与浏览器端到端模拟测试页（test/harness/index.html）
docs/                        官方网站（GitHub Pages，四种语言）
scripts/package.sh           检查版本号并打包商店用的 zip
scripts/changelog.py         生成四种语言的更新日志页
store/                       商店上架文案与分享预览图的生成页
GUIDE.md                     新手教程：从安装到使用（繁体中文）
TESTING.md                   手动测试清单（繁体中文）
PRIVACY.md                   隐私权政策（繁体中文与英文）
```

标有 ⚠ 的文件最容易受 Gemini 改版影响。

## 开发与测试

不需要构建，也没有外部依赖。要在 Chrome 实测时，到 `chrome://extensions` 开启开发者模式，用“加载已解压的扩展程序”选择项目根目录即可。设置页的“模拟‘用量已满’”开关可以在额度没用完时测试整个流程，手动测试清单在 [TESTING.md](TESTING.md)。

| 命令 | 说明 |
| :--- | :--- |
| `node --test test/` | 运行全部测试 |
| `node --test --test-name-pattern="<名称>" test/` | 只运行名称匹配的测试 |
| `for f in $(find src -name '*.js'); do node --check "$f"; done` | JS 语法检查 |
| `python3 -m http.server 8765` | 启动本地服务器，再打开 `http://localhost:8765/test/harness/index.html` 运行模拟页面的端到端测试 |
| `python3 scripts/changelog.py` | 生成四种语言的更新日志页 |
| `scripts/package.sh` | 检查版本号、跑完测试，再打包商店用的 `dist/gemini-queue-<版本>.zip` |

推送到 `main` 或开 PR 时，GitHub Actions 会自动运行全部测试与打包前检查。

## 发版

修 bug 升 patch 版本号，加新功能升 minor 版本号，并另开一个“Release x.y.z”commit。以下三处的版本号要一致：

- `manifest.json` 的 `version`
- 官网四个语言页（`docs/index.html`、`docs/{en,zh-CN,ja}/index.html`）的 `softwareVersion` 与版本标签
- `store/STORE_LISTING.md` 的版本行

每次发版都要在 `scripts/changelog.py` 的 `RELEASES` 最前面加一条更新日志，四种语言都写，内容是用户会看到的变化。升完版本号后运行 `python3 scripts/changelog.py`，重新生成更新日志页。

推送到 `main` 之后：

- 改到 `docs/**` 时，[pages.yml](.github/workflows/pages.yml) 会自动部署官网。
- 不是从商店安装的扩展程序，每天会读一次 `main` 上的 `manifest.json`，发现新版本就在 popup 提示，并附上“查看更新内容”链接。商店版由 Chrome 自动更新，不做这项检查。

上架商店前运行 `scripts/package.sh`，它会确认版本号与更新日志一致、跑完测试，再生成 zip。上架表单要填的内容在 [store/STORE_LISTING.md](store/STORE_LISTING.md)。

## 参与贡献

欢迎各种形式的贡献：

- **报告问题**：开 [GitHub Issue](https://github.com/ivantw829/gemini-queue/issues)，说明 Chrome 版本、复现步骤，并附上设置页“复制日志”的内容
- **`gemini.google.com` 改版修正**：请参考上方[改版对照表](#geminigooglecom-改版时最容易坏的地方)，通常只需修改 `selectors.js`、`usage.js` 或 `model.js`
- **翻译**：复制 `_locales/zh_TW/messages.json` 到 `_locales/<语言>/messages.json`，翻译 `message` 字段（保留 `{name}` 具名占位符）；新增界面文字时四种语言都要补上，测试会检查键值一致

开 PR 前请保持：零外部依赖与免构建、不新增权限、不伪造聊天 API 请求、界面文字放入 `_locales`，并通过 `test/` 测试。

## AI 辅助维护

[CLAUDE.md](CLAUDE.md) 是写给 Claude Code 等 AI 编程助手的项目说明，记录架构要点、防止重复发送的不变量、发版步骤与设计约束（例如不新增权限、debug 日志不记录消息内容）。请 AI 协助修改前会自动读取这份文件，人类贡献者也可以把它当作快速了解架构的入口。修改架构或流程时，请一并更新 CLAUDE.md（繁体中文）。

## 许可

[MIT License](LICENSE)。可以自由使用、修改、分发，但请保留许可声明。本软件按“现状”提供，不附任何保证。
