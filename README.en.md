<div align="center">

<img src="icons/icon128.png" width="96" height="96" alt="Gemini Queue icon">

# Gemini Queue

**Hit your Gemini limit? Your message waits in a queue and goes out once your quota is back.**

[繁體中文](README.md) ・ [简体中文](README.zh-CN.md) ・ **English** ・ [日本語](README.ja.md)

[![Chrome Web Store](https://img.shields.io/chrome-web-store/v/migfemmibpedmkkgdjbekjeeiohpcnei?label=Chrome%20Web%20Store&logo=googlechrome&logoColor=white)](https://chromewebstore.google.com/detail/migfemmibpedmkkgdjbekjeeiohpcnei?utm_source=item-share-cb)
[![Tests](https://github.com/ivantw829/gemini-queue/actions/workflows/test.yml/badge.svg)](https://github.com/ivantw829/gemini-queue/actions/workflows/test.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

[**Add to Chrome**](https://chromewebstore.google.com/detail/migfemmibpedmkkgdjbekjeeiohpcnei?utm_source=item-share-cb) ・ [Website and getting-started guide](https://ivantw829.github.io/gemini-queue/en/) ・ [Discord community](https://discord.gg/yEpS7vSJtv) ・ [Changelog](https://ivantw829.github.io/gemini-queue/en/changelog/)

<img src="docs/og-image-en.jpg" width="720" alt="Gemini Queue: when your limit is reached, your message waits in a queue. On the right is the toolbar popup with 5-hour and weekly usage above and the queued message below">

<sub>On the right is the toolbar popup: the 5-hour and weekly usage bars at the top, with "Limit reached" in the card's footer, and the queue below, where each message shows a status badge, the chat id, the time it was queued and its attachments.</sub>

</div>

> Gemini Queue is an **unofficial**, community-built open-source project. It is not affiliated with, partnered with, or endorsed by Google. "Gemini" is a trademark of Google LLC and is used here only to describe the website this tool works with.

## Contents

- **Using it:** [What is it?](#what-is-it) ・ [Features](#features) ・ [Install](#install) ・ [How to use it](#how-to-use-it) ・ [Privacy and security](#privacy-and-security) ・ [FAQ](#faq) ・ [Getting help](#getting-help)
- **Technical docs:** [Design principles](#design-principles) ・ [Overall flow](#overall-flow) ・ [Usage detection](#usage-detection) ・ [Interception and attachments](#interception-and-attachments) ・ [Queueing while Gemini replies](#queueing-while-gemini-replies) ・ [Filling the input box](#filling-the-input-box) ・ [Auto reset](#auto-reset) ・ [Queue management](#queue-management) ・ [Options page and popup](#options-page-and-popup) ・ [Edge cases](#edge-cases) ・ [What usually breaks when gemini.google.com changes](#what-usually-breaks-when-geminigooglecom-changes) ・ [Project structure](#project-structure) ・ [Development and testing](#development-and-testing) ・ [Releasing](#releasing) ・ [Contributing](#contributing) ・ [Working with AI assistants](#working-with-ai-assistants) ・ [License](#license)

## What is it?

You finish typing a long message in Gemini, attach a few files, press send, and only then find out you have hit your usage limit. Usually all you can do is copy the text somewhere else, remember what time to come back, then find the conversation again, re-upload the files and paste everything back in.

Gemini Queue is a Chrome extension that takes care of all that:

1. **Limit reached? Press send as usual.** Your message and attachments are saved to a queue on your own computer, along with which conversation they belong to.
2. **You get notified when your quota is back.** The extension confirms the quota has really reset before it sends a desktop notification.
3. **One click takes you back to the conversation.** The text and attachments are filled back into the input box, and you press send.

Gemini also normally won't let you send the next message while it is still replying. With the extension, you can press send anyway: the message is queued and sent automatically once the reply ends. Apart from these two cases, it intercepts nothing. You can also schedule a message to go out at a time you pick.

## Features

### Queueing and sending

- **Messages are never lost.** The input box is cleared only after the message has been saved. If any step fails, the message stays in the queue, and you can copy its text directly.
- **Send while Gemini is still replying.** Press send mid-reply and the message is queued, then sent automatically after a 3-second countdown once the reply ends, one after another. If you don't want this, turn off "Send while Gemini is replying (queue until the reply ends)" on the options page.
- **Attachments queue too.** Images, PDFs and other files you pick, drag in or paste from your computer are saved with the text, added back after the reset, and sent only once they have finished uploading.
- **Remembers the model.** If you queued a message with 4 Neon, the conversation is switched back to 4 Neon before it is sent. Not on the new-chat page, so your default model is left alone.
- **You decide when to send.** By default you get a notification and a confirmation; nothing is sent on its own. If you want it fully automatic, turn on "Auto-send after reset" in the options page; single messages can still be set to "Ask me first".
- **No duplicate sends.** Multiple tabs, sending the message yourself first, closing the tab mid-send: all of these cases are guarded.

### Automation (optional)

- **Send at a set time.** Works even when you have quota left. Type the message in Gemini, then pick a time from the toolbar icon, up to 30 days ahead.
- **Auto reset.** When the 5-hour session resets to zero, the extension sends a short message so the next session starts counting down right away. You can wake up and use two sessions back to back. You can limit it to certain hours, and it pauses when weekly usage gets high.

### Usage and management

- **Usage at a glance.** Click the toolbar icon to see the percentage and reset time for "Current usage (5 hours)" and "Weekly limit". The toolbar badge can also show usage or a countdown, and a small label can sit in the bottom-right corner of the Gemini page.
- **A warning before you run out.** You get one notification each time session or weekly usage passes a threshold (80% and 95% by default).
- **Tidy queue.** Change the sending order, retry or clear failed messages in one go, and messages left unsent long after a reset are not sent automatically.
- **Usage history and backups.** The options page lists the peak usage of recent sessions and weeks; your settings and queued text can be exported to a file and imported again.
- **Multiple accounts and Gems.** Conversations and usage for different Google accounts are handled separately, so nothing is sent from the wrong account.
- **Four interface languages.** Traditional Chinese, Simplified Chinese, English and Japanese, following Chrome's interface language (Hong Kong Chinese shows Traditional Chinese).

## Install

1. Go to the **[Gemini Queue page on the Chrome Web Store](https://chromewebstore.google.com/detail/migfemmibpedmkkgdjbekjeeiohpcnei?utm_source=item-share-cb)** and click "Add to Chrome".
2. Pin Gemini Queue to the toolbar (puzzle icon 🧩 → pin 📌).
3. **Reload any Gemini tabs that are already open** so the extension can start working in them.

Chrome updates the extension automatically when a new version is released.

If this is your first time, see the [getting-started guide on the website](https://ivantw829.github.io/gemini-queue/en/). It has step-by-step instructions, a bedtime checklist for auto reset, and troubleshooting.

## How to use it

### Day to day

Nothing to do. Click the toolbar icon whenever you want to check your usage.

### While Gemini is still replying

Gemini is halfway through a reply and you already know what to ask next: type it and press Enter as usual. The message is queued and this appears at the bottom of the page:

> Gemini is still replying. Message queued; it will be sent when the reply ends

A small bar above the input box shows something like "2 message(s) will be sent after the reply", with "Cancel next" and "Clear all" buttons. When the reply ends, a countdown bar says "Reply finished. Sending the next message in 3 s". Press "Send now" or "Cancel auto-send", or do nothing and it is sent; then it waits for that reply to end before sending the next one.

- Messages only go into the conversation you queued them in. Switching to another conversation pauses the queue; it continues when you switch back.
- Nothing is sent while you are typing something in the input box. It waits until you send it (it joins the end of the queue) or clear it.
- If your usage limit is reached when the reply ends, the queued messages switch to waiting for the reset, just like in "When your limit is reached" below.
- If you close the tab, the messages stay in the queue and you can send them from the toolbar icon later.

If you don't need this, turn off "Send while Gemini is replying (queue until the reply ends)" in the "Sending" section of the options page to get Gemini's own behavior back.

### When your limit is reached

Type your message, add attachments, and press Enter or the send button as usual. The extension intercepts the send, saves the message to the queue, and shows this at the bottom of the page:

> Usage limit reached. Message queued; expected reset at HH:MM

If the reset time is an estimate, "(estimated time)" is added. The number on the toolbar icon is the number of queued messages: blue means waiting, green means ready to send, red means a message failed to send.

### After your quota resets

You get a desktop notification, "Gemini quota has reset". Clicking it opens the original conversation, fills the text and attachments back into the input box, and shows a confirmation bar at the bottom of the page:

| Option | What happens |
|---|---|
| **Send** | Sends the message, and removes it from the queue only after it appears in the conversation |
| **Cancel** | Removes it from the queue and leaves the text in the input box for you to handle |
| **Keep in queue** | Clears the input box and keeps the message in the queue so you can try again later |

If several messages are queued for the same conversation, the next one is handled after Gemini finishes responding.

### Managing the queue

Click the toolbar icon to see the queue. Each message can be **edited**, **tried now** (opens the original conversation and restores it) or **deleted**, and moved with ▲▼ to change the sending order (messages queued together on the new-chat page move as a group). The model recorded when you queued a message is shown next to the conversation name.

- Messages queued while Gemini was replying are labeled "After reply". Their own tab sends them when the reply ends, so they have no "Try now" button.
- Above the queue are bulk buttons: "Retry failed", "Remove failed" and "Clear queue". Failed messages that may already have been sent are not retried with the rest; check the conversation first, then use "Try now" on each one.
- With "Auto-send after reset" on, each message also gets "Ask me first": that one is not sent automatically after the reset and waits for you to press "Try now". The same applies to messages still unsent more than 3 days after a reset (adjustable in the options page).
- After you turn on "Keep the text of sent messages" in the options page, a "Sent" list appears below the queue with the last 50 sent messages, which you can copy or queue again.

There are two icons in the top right: the circular arrow is "Refresh usage", and the sliders icon opens the options page.

### Send at a set time

To send a message later, say at 8 a.m.: type the message (and attachments) in a Gemini tab, click the toolbar icon, open "Send at a set time", pick the time and press "Schedule". The message moves into the queue and shows "Scheduled for HH:MM".

When the time comes, it goes through the same steps as after a reset: usage is checked first, then it is sent right away if "Auto-send after reset" is on, or you get a notification to confirm. If you happen to be at the limit, it waits for the reset.

### Auto reset (optional, off by default)

After Gemini's 5-hour quota resets to zero, a new 5-hour session starts only when you **send your next message**. If the session ends while you are asleep, usage sits at 0% until you wake up and send something.

With "Auto reset" on, the extension sends a short message in a dedicated conversation when the session resets (`Hello World!` by default, after switching to the model that uses the least quota), so the next session starts counting down immediately. For example, if it sends at 3 a.m. and you get up at 7 a.m., that session resets at 8 a.m. You can use it for an hour, then move straight into a full new session at 8.

Before you turn it on:

- Chrome must be open, the computer must not go to sleep, and you must stay signed in to Gemini.
- The Chrome window is brought to the front when the message is sent. If you don't want that during the day, set "Only during these hours" in the options page, for example 23:00 to 07:00.
- Each auto-reset message uses a little of the weekly limit. You can set "Pause when weekly usage reaches".
- After 3 failures in a row it pauses itself and notifies you.

## Privacy and security

- **Your data stays on your computer.** Queued text and attachments are stored in your own Chrome and removed when the message is sent or deleted. This project has no server and uploads nothing.
- **Optional records stay local too.** Usage history is numbers only; "Keep the text of sent messages" is off by default and deletes what it kept when you turn it off; exported backups are saved where you choose and are yours to look after.
- **Very few permissions.** It runs only on `gemini.google.com` and asks for three permissions: storage, alarms and notifications.
- **It does not get around usage limits.** It only **delays** sending. Messages are sent through the input box and send button on the page, exactly as if you came back later and did it yourself.
- **The code is fully open.** It is released under the MIT license, so anyone can check what it does.

See the [privacy policy](PRIVACY.md) for details.

## FAQ

**Does this make me use more quota, or get around Google's limits?**
No. It only saves your message when you are blocked, then sends it through the page's send button once your quota is back. It is the same as coming back later and pasting it in yourself.

**Where are my messages and attachments sent?**
Nowhere. Queued text is stored only in your own Chrome's `chrome.storage.local`, and attachments are stored in the extension's own local IndexedDB (`gq-files`). Both are removed when the message is sent or deleted. See [PRIVACY.md](PRIVACY.md).

**Why do I sometimes see a `gemini.google.com/usage` tab flash in the background and close again?**
Gemini's usage page cannot be read through an embedded frame, so the extension opens a `/usage` tab in the background without taking focus, reads the latest percentages (about 1–2 seconds), and closes it right away. If you would rather not see tabs open and close, increase "Usage polling interval" in the options page (up to 30 minutes), or pin a `/usage` tab in your browser yourself and the extension will use that tab.

**Can I send image or PDF attachments?**
Yes. Files you pick, drag in or paste from the clipboard are queued with the text. Google Drive attachments cannot be saved; when one is present you are told, and the message is handled as usual. The limit is 30MB per file and 20 files per message.

**Does it support multiple Google accounts or Gems?**
Yes. The account path (`/u/0`, `/u/1`…) and the Gem are kept when a message is queued, and usage is looked up for the same account, so nothing is sent from the wrong account or read from the wrong quota.

**What happens when the computer sleeps or Chrome is closed?**
Scheduled checks cannot run while Chrome is closed. The schedule is rebuilt the next time Chrome opens; if the reset time has already passed, it checks right away and notifies you.

**Does it support the Gemini mobile app or Google AI Studio?**
No. Only the `https://gemini.google.com/` web app is supported at the moment.

## Getting help

- For questions about using it, ask in the [Discord community](https://discord.gg/yEpS7vSJtv).
- If you find a bug, open a [GitHub Issue](https://github.com/ivantw829/gemini-queue/issues) with your Chrome version and steps to reproduce. If you can, turn on the debug log in the options page, reproduce the problem, then click "Copy log" and attach the result (the log contains no message content or file names).
- If you use Claude, see the sister project [Claude Queue](https://github.com/ivantw829/claude-queue).
- If you use ChatGPT, see the sister project [ChatGPT Queue](https://github.com/ivantw829/chatgpt-queue) (preview, not yet verified against a real limit).

---

# Technical documentation

The rest of this page is for people who want to understand how it works, help fix it, or contribute. You do not need it for everyday use.

## Design principles

- Manifest V3, plain JavaScript, **zero dependencies, no build step**
- Runs only on `https://gemini.google.com/*`; the only permissions are `storage`, `alarms` and `notifications`
- No server of its own, no data uploaded, no remote code loaded. The only outside connection is a once-a-day read of the version number in `manifest.json` on GitHub (no parameters or cookies, can be turned off, and never made by the store version)
- Never replays or forges `gemini.google.com`'s internal requests: messages are always sent through the input box and send button on the page, exactly as the user would
- Does not get around any usage limit; it only delays sending
- DOM selectors and usage parsing each live in a single file, so fixes after a Gemini redesign are easy; a missing element is reported clearly

## Overall flow

```
You press send ──► Limit detected ──► Saved to queue (with conversation URL and attachments) ──► Input box cleared
                                                    │
        Reset time arrives ◄────────────────────────┘
                │
                ▼
  Reset confirmed via /usage ──► Desktop notification ──► You click it ──► Original conversation opens, attachments and text restored
                                                                │
                                                                ▼
                                                  You press "Send" (or auto-send is on)
```

When a message is queued:

1. After the send is intercepted, usage is checked once more to confirm the limit is really reached. Then the text, attachments, conversation URL and reset time are saved to the queue
2. The input box is cleared **only after the save succeeds** (attachments are removed from the input area too)
3. If the reset time is an estimate or cannot be parsed (default: 5 hours later), the message adds "(estimated time)"

After the quota resets:

1. At the reset time (plus a 30-second buffer), the reset is confirmed through `/usage`. If the quota has not reset yet, it retries every 2 minutes, up to 10 times
2. A desktop notification is sent. Clicking it opens (or switches to) the original conversation tab, and the attachments and text are filled back into the input box
3. With "Auto-send after reset (no confirmation)" on, the tab is opened and filled automatically at reset, and the message is sent after a 3-second countdown (a confirmation dialog appears before this setting is turned on)
4. If several messages are queued for the same conversation, the next one is restored after Gemini finishes generating its response (the stop button disappears)

## Usage detection

Files: `src/content/usage.js`, `src/background/service-worker.js`

`gemini.google.com` can't be embedded (`X-Frame-Options: DENY`), and the usage numbers are loaded dynamically by the Angular front end, so the extension reads usage in two ways.

1. **Reading the `/usage` page** (main source)
   - If a `/usage` tab is already open, it reads the "Current usage" and "Weekly limit" cards directly. A background tab is reloaded once first to get the latest percentages. A tab you opened yourself is never closed.
   - Otherwise, the service worker opens a background tab that doesn't take focus (`active: false`) and keeps account paths such as `/u/0` and `/u/1`. Once the percentages and reset times have rendered (about 1–2 seconds), it reads them and closes the tab. Only one such tab is open at a time.
   - Right after a reset time (for example, reading "1:07 PM" at 13:08), it won't mistake that for 1:07 PM tomorrow.
2. **The limit banner on the chat page** (fallback)
   - It scans only short text in notice areas such as `rate-limit-banner`, `message-banner` and `role=alert/status`, skipping the input box and message bubbles, and matches limit phrasing in English, Traditional Chinese, Simplified Chinese and Japanese.
   - This catches the case where one model hits its own limit while `/usage` isn't full yet.

Usage is refreshed every 2 minutes by default, and all tabs share one result.

## Interception and attachments

Files: `src/content/interceptor.js`, `src/content/attachments.js`

- Listens on `window` in the capture phase for `keydown` (Enter, excluding Shift+Enter and Enter used to confirm IME composition), `click` (send button) and `pointerdown` on a disabled send button. Only real user events (`isTrusted`) are handled
- While Gemini is generating a response, `.send-button` may turn into a stop button (`.stop` / `Stop` / `停止`). `selectors.js` excludes the stop state to avoid triggering it by mistake
- With attachments:
  - The `File` is recorded at the moment a file is picked, dropped or pasted, and matched against the attachment preview cards in the input area when the message is queued
  - Attachments that cannot be matched (for example Google Drive files, or files added before the extension loaded) → the user is told and the send goes through as usual, rather than risk queuing a message with missing files
  - Limits: 30MB per file, 20 files per message, 300MB for the whole queue. Files are stored through the service worker in the extension's own IndexedDB (`gq-files`) and garbage-collected when the message is sent or deleted

## Queueing while Gemini replies

Files: `src/content/interceptor.js`, `src/content/reply-queue.js`, `src/content/restore.js`

While Gemini generates a reply, `.send-button` turns into a stop button and Enter does nothing. With "Send while Gemini is replying (queue until the reply ends)" on (the default):

1. **Interception**: when quota is left but the page shows a stop button (or this tab already has messages waiting for a reply, so later ones don't jump the queue), the send is stopped. In a new conversation (`/app`), it first waits for the URL to become `/app/<id>`. The input box and attachments are cleared only after the save succeeds.
2. **Queue item**: `QUEUE_ADD` carries `afterReply`; the service worker stores it as `ready` with `afterReply.tabId`. These items get no reset alarm, and the service worker never opens a tab to send them (`isAutoEligible`, `openNext` and `RESTORE_NEXT` all skip them).
3. **Waiting for the reply**: `reply-queue.js` checks every 500 ms. Once the stop button has been gone for 1.5 s, the input box is empty and no other restore is running, it takes the oldest item for this tab and conversation via `REPLY_NEXT` and hands it to `restore.js` in auto mode. After a send, it waits to see generation start (up to 8 s) before sending the next one.
4. **Sending**: reuses the restore flow's claim token, filling, attachments, real send button and `user-query` confirmation, so the duplicate-send protections are the same. It takes a lighter path, though: outside the original conversation the item goes back to the queue (no tab is reopened); usage is judged only from the page's limit banner and the usage snapshot, without opening `/usage` in the background; there is no duplicate-content check; and if the input box holds your own text, the item goes back to the queue instead of overwriting it.

An item becomes a regular queue item (its `afterReply` is removed) when: the usage limit is reached (it becomes `waiting` with a reset time), you cancel the countdown and choose "Keep in queue", the tab is closed, the tab no longer exists after a browser restart, or the send fails.

## Filling the input box

File: `src/content/editor.js`

The input box on `gemini.google.com` is a Quill rich-text editor (`.ql-editor[contenteditable="true"]`) inside `rich-textarea`. These methods are tried in order, each verified by reading the content back:

1. **`document.execCommand('insertText')` plus a bubbling `input` event**: lets Quill and the surrounding Angular code update the content and enable the send button
2. **Line-by-line `insertText` + `insertParagraph`**: handles multi-line paragraphs
3. **A synthetic `paste` event** (`ClipboardEvent` + `DataTransfer`, up to 2,000 characters)
4. **Last resort**: if everything fails, the confirmation bar offers "Copy text", and the message stays in the queue so it is never lost

## Auto reset

Files: `src/shared/session.js`, `src/content/model.js`

1. When the session ends (plus a 90-second buffer), `/usage` is used to confirm that current usage is back to zero and the weekly limit is not reached
2. A **dedicated conversation** is opened (a new conversation is created the first time and its URL is remembered; the same one is used from then on, and a new one is created if it is deleted). The short message is filled in (`Hello World!` by default, editable in the options page) and sent after a 3-second countdown
3. Before sending, the model menu in the dedicated conversation is switched to the configured model and thinking level (default **4 Hydrogen / Low**, fast and using the least quota. Locked models marked with 🔒, such as `4 Carbon` on the Pro plan, are avoided so the upgrade dialog is never triggered. The very first message in a newly created dedicated conversation is sent with the current model; switching starts after that)
4. The next 5-hour session starts counting down immediately

Other behavior:

- The computer must not sleep (on macOS, run `caffeinate -i` in Terminal or adjust the Battery / Energy settings)
- If a queued message is currently being auto-sent, no separate message is sent. After 3 failures in a row it pauses itself and sends a notification
- Options: message text, model (`4 Hydrogen` / `Auto` / `4 Neon` / `4 Carbon` / `Don't switch`) and thinking level (`Low` / `Medium` / `High` / `Don't change`)
- It can be limited to certain hours (this computer's local time; the range may cross midnight): if a session ends outside them, the alarm is set for when the hours begin. It also pauses once weekly usage reaches a set percentage, until the weekly limit resets. Both checks live in `keepaliveCheck()` in `session.js`, and the status shown in the popup and options page uses the same logic

## Queue management

Files: `src/background/service-worker.js`, `src/shared/text.js`, `src/content/model.js`

- **Sending order**: the queue is sorted by `order` (items you reordered in the popup) or by when they were queued, and auto-send, queueing while Gemini replies and the popup all follow it. Moving works on "blocks" (`queueBlocks()` in `text.js`): messages queued together on the new-chat page have to go into the same conversation in order, so they move as a group. Items being sent or restored cannot be moved
- **Send at a set time**: the popup sends `SCHEDULE_FROM_EDITOR` to the current Gemini tab, and `interceptor.js` saves the input box text and attachments as a `scheduledAt` item (status `waiting`, with `resetAt` set to the chosen time). When the time comes, usage is checked just as after a reset; polling that finds quota left does not mark it ready early
- **Remembering the model**: when queueing, the name on the model menu button is read (`current()` in `model.js`) and stored as `auto` / `hydrogen` / `neon` / `carbon`. On restore the original conversation is switched back to it, model only, thinking level untouched; not on the new-chat page (that would change the account's default model), and if switching fails the message is sent anyway
- **Items that are not auto-sent**: `isAutoEligible()` leaves out items marked "Ask me first" (`manualOnly`, applied to the whole new-chat group) and items still unsent more than the set number of days after their reset (`isStale()` in `session.js`, counted from the reset time, not the queue time). You send these with "Try now"
- **Bulk actions**: the retry in `QUEUE_BULK` skips failed items that may already have been sent (`uncertain`, tab closed mid-send and so on), so several messages are never re-sent at once
- **Sent history** (optional): on `QUEUE_MARK_SENT` a copy of the text is kept (last 50, up to 20,000 characters each); turning the setting off deletes all of it. Messages queued again from it are always drafts
- **Backup**: exports settings and queued text (no attachments). On import every message gets a new id and becomes a draft; "Auto-send", "Auto reset" and the simulated limit keep their current values, so importing never starts sending messages on its own

## Options page and popup

The options page has a section nav on the left (a strip across the top in narrow windows) and eight sections on the right; changes are saved as you make them. Checkboxes are shown as switches, and dark mode follows your system appearance.

- **Sending**: send while Gemini is replying (on by default); auto-send after reset (off by default); remember the model of queued messages (on by default); stop auto-sending messages left unsent (3 days by default); keep the text of sent messages (off by default)
- **Notifications**: desktop notifications on/off; notify me after messages are sent automatically (off by default; several within ten minutes are merged into one notification); warn me before usage runs out (80% and 95% by default, up to three thresholds, each notified once per reset cycle)
- **Display**: show usage on the gemini.google.com page (off by default; a small label in the Shadow DOM that ignores mouse events); what the toolbar badge shows when the queue is empty (nothing by default; only the countdown mode wakes the SW once a minute); usage polling interval
- **Auto reset**: on/off, message, model and thinking level, hours, weekly usage limit, with the result of the last check at the bottom
- **Usage history**: sessions in the last 7 days, how often the limit was reached and the average peak, plus the peak of the last 10 sessions and the last 12 weeks. Only numbers read from `/usage` are recorded; 10 minutes before the weekly reset an open Gemini tab is asked for usage once more
- **Data**: export / import backup, clear all data
- **Debugging**: debug log on/off with view / copy / clear, simulate "limit reached" (for testing, see [TESTING.md](TESTING.md))
- **About**: version, getting-started guide, changelog and project links; automatic new-version check on/off

The popup shows the countdown to reset, and the strip at the bottom of the usage card shows whether you are at the limit and where the data came from; deleting a queue item and the bulk clear buttons take a two-step confirmation.

## Edge cases

| Situation | How it is handled |
|---|---|
| Tab closed (while waiting) | No effect; a new tab is opened at reset |
| Tab closed during sending | Marked `failed` ("please check whether it was sent") and **never retried automatically** |
| Browser restart, lost alarm | `onStartup` and every service worker wake-up rebuild the schedule from the queue and clean up leftover temporary tabs |
| Multiple Gemini tabs / multiple Google accounts | The usage snapshot is shared; `/u/0` and `/u/1` conversation URLs are kept strictly apart, so nothing is sent across accounts; claim tokens are mutually exclusive to prevent duplicates |
| Original conversation deleted / URL changed | Manual mode asks "Send in the current conversation instead?"; auto mode tries reopening once, and stops and notifies if it still does not match |
| Several messages queued in a row in a new `/app` conversation | Once the first one is sent and `/app/<id>` exists, the other messages in the group are rebound to it and sent into the same conversation in order |
| You already sent the same content by hand | Detected and removed from the queue; on restore, you are also asked first if the same text is among the last 3 messages in the conversation |
| The input box already holds a draft | Manual mode asks whether to overwrite it; auto mode first saves the draft to the queue (marked "Draft", never auto-sent), then overwrites |
| Switching to another conversation after queueing mid-reply | Paused; nothing is sent into the current conversation. It continues when you switch back |
| Closing the tab, or restarting the browser, after queueing mid-reply | Kept as a regular "Ready" item that you can send from the toolbar icon |
| A scheduled time arrives while you are at the limit | Waits for the reset, as usual |
| The computer was off for days and the message has long been ready | Past the "Stop auto-sending messages left unsent for" setting it is not sent automatically and waits for you |
| The model a message was queued with can no longer be selected (for example after a plan change) | Sent with the current model anyway; in manual mode you are reminded to check the model |

Supported URL forms: `/app/<id>`, Google multi-account paths `/u/0/app/...` and `/u/1/app/...` (matched to the same account's `/u/<n>/usage`), and `/gem/<id>`.

## What usually breaks when gemini.google.com changes

| Symptom | Cause | File to change |
|---|---|---|
| The popup shows "Failed to read /usage", or percentages stay at `--` | The heading text on `gemini.google.com/usage` ("Current usage / Weekly limit") or the percentage format changed | `src/content/usage.js`: `parseUsagePageText()`, `parseUsageCardSlice()` |
| The limit is reached but nothing is intercepted (when `/usage` is not full but a specific model is blocked) | The position or wording of the chat page's limit banner changed | `limitBanner` in `src/content/selectors.js`; `LIMIT_PATTERNS` in `src/content/usage.js` |
| The page reports that a page element (`editor` / `sendButton` / `userMessage`) cannot be found | The DOM structure or aria-label changed | `src/content/selectors.js`: add the new selector at the front of the matching list |
| Restore shows "Couldn't fill the input box automatically" | The editor is no longer Quill `.ql-editor`, or its event handling changed | `fill()` / `getText()` in `src/content/editor.js` |
| A message is marked "Failed" after sending, although it was sent | The user message bubble selector changed (no longer `user-query`) | `userMessage` in `src/content/selectors.js` |
| With attachments, a notice about attachments that can't be saved appears, or attachments are not removed after queuing | The attachment preview card or remove button selector changed | `attachmentItem`, `attachmentRemove` in `src/content/selectors.js` |
| On restore, attachments cannot be added back or the upload times out | The `<input type="file">` or uploading-indicator selector changed | `fileInput`, `attachmentUploading` in `src/content/selectors.js` |
| "Last check" in the options page shows "Model switch failed", or queue items in the popup show no model | The model menu button or option names (such as `4 Hydrogen` / thinking level) changed | `modelSelector` in `src/content/selectors.js`; `src/content/model.js` |

## Project structure

```
manifest.json
_locales/
  zh_TW/messages.json        Traditional Chinese (the baseline for all interface text)
  zh_HK/messages.json        Hong Kong Chinese (a copy of zh_TW; a test keeps the two identical)
  zh_CN/messages.json        Simplified Chinese
  ja/messages.json           Japanese
  en/messages.json           English (default_locale; unsupported languages fall back to English)
icons/                       16/32/48/128 px original blue-purple queue icon
src/
  shared/                    Shared by the service worker, content scripts, popup and options (globalThis.GQ)
    constants.js             Storage keys, states, timing constants, message types
    i18n.js                  t(), applyI18n(), time formatting
    settings.js              Setting defaults (including Gemini 4 model options), read/write, sync
    logger.js                Debug log (ring buffer of 500 entries, prefix [GeminiQueue:*])
    text.js                  Text matching; URL helpers for multi-account /u/<n>, /app, /gem and /usage; queue blocks
    session.js               Session, auto reset, badge, usage warning and history logic
    version.js               Version comparison and the GitHub update-check URL
  background/
    service-worker.js        Queue (sole writer), alarms, notifications, background /usage reads, tab coordination
    filestore.js             Storage for queued attachments (extension-only IndexedDB: gq-files)
  content/                   Loaded in manifest order
    selectors.js             ⚠ All Gemini DOM selectors and the stop-button exclusion logic
    usage.js                 ⚠ /usage page parsing, DOM banner fallback, reset time parsing, simulation
    editor.js                ⚠ Quill (.ql-editor) read / clear / fill
    model.js                 ⚠ Reading and switching the model (Auto / 4 Hydrogen / 4 Neon / 4 Carbon, plus thinking level)
    attachments.js           ⚠ Capturing local files, matching on queue, adding back on restore
    ui.js                    In-page notices, confirmation bar and the bottom-right usage label (Shadow DOM: <gemini-queue-ui>)
    sender.js                Talks to the service worker, presses send, confirms the send succeeded
    interceptor.js           Intercepts Enter and the send button (limit reached, or a reply in progress); send at a set time
    restore.js               Restore flow after reset (also sends messages queued mid-reply)
    reply-queue.js           Queueing while Gemini replies: sends in order after each reply, plus the bar above the input box
    main.js                  Entry point: usage polling, automatic /usage reporting, SPA navigation detection
  popup/                     Toolbar popup
  options/                   Options page
test/                        Node unit tests and a browser end-to-end mock page (test/harness/index.html)
docs/                        Website (GitHub Pages, four languages)
scripts/package.sh           Checks version numbers and builds the zip for the store
scripts/changelog.py         Generates the changelog pages in four languages
store/                       Store listing text and the pages that render the share images
GUIDE.md                     Getting-started guide (Traditional Chinese)
TESTING.md                   Manual test checklist (Traditional Chinese)
PRIVACY.md                   Privacy policy (Traditional Chinese and English)
```

Files marked ⚠ are the ones most likely to be affected by a Gemini redesign.

## Development and testing

There is no build step and there are no external dependencies. To try it in Chrome, open `chrome://extensions`, turn on Developer mode, and use "Load unpacked" to select the project root. The "Simulate "limit reached"" switch in the options page lets you test the whole flow without using up your quota. The manual test checklist is in [TESTING.md](TESTING.md).

| Command | What it does |
| :--- | :--- |
| `node --test test/` | Runs all tests |
| `node --test --test-name-pattern="<name>" test/` | Runs only the tests whose names match |
| `for f in $(find src -name '*.js'); do node --check "$f"; done` | Checks JavaScript syntax |
| `python3 -m http.server 8765` | Starts a local server; then open `http://localhost:8765/test/harness/index.html` for the end-to-end tests on the mock page |
| `python3 scripts/changelog.py` | Generates the changelog pages in four languages |
| `scripts/package.sh` | Checks version numbers, runs the tests, then builds `dist/gemini-queue-<version>.zip` for the store |

On every push to `main` and every pull request, GitHub Actions runs all tests and the pre-packaging checks.

## Releasing

Bump the patch version for bug fixes and the minor version for new features, in a separate "Release x.y.z" commit. The version must match in three places:

- `version` in `manifest.json`
- `softwareVersion` and the version tag on the four website pages (`docs/index.html` and `docs/{en,zh-CN,ja}/index.html`)
- The version row in `store/STORE_LISTING.md`

Every release also needs a changelog entry at the top of `RELEASES` in `scripts/changelog.py`, written in all four languages and describing what users will notice. After bumping the version, run `python3 scripts/changelog.py` to regenerate the changelog pages.

After pushing to `main`:

- If anything under `docs/**` changed, [pages.yml](.github/workflows/pages.yml) deploys the website.
- Copies not installed from the store read `manifest.json` on `main` once a day. When there's a newer version, the popup says so, with a "What's new" link. Store copies are updated by Chrome and skip this check.

Before uploading to the store, run `scripts/package.sh`. It confirms the version numbers and changelog match, runs the tests, then builds the zip. What to fill in on the store listing form is in [store/STORE_LISTING.md](store/STORE_LISTING.md).

## Contributing

Contributions of every kind are welcome:

- **Report a problem**: open a [GitHub Issue](https://github.com/ivantw829/gemini-queue/issues) with your Chrome version, steps to reproduce, and the output of "Copy log" from the options page
- **Fixes after a `gemini.google.com` redesign**: see the [table above](#what-usually-breaks-when-geminigooglecom-changes). Usually only `selectors.js`, `usage.js` or `model.js` needs to change
- **Translations**: copy `_locales/zh_TW/messages.json` to `_locales/<locale>/messages.json` and translate the `message` fields (keep the `{name}` named placeholders). New interface text must be added to all four locales; the tests check that the keys match

Before opening a pull request, please keep to these rules: zero external dependencies and no build step, no new permissions, no forged chat API requests, interface text in `_locales`, and passing tests in `test/`.

## Working with AI assistants

[CLAUDE.md](CLAUDE.md) is a project guide for AI coding assistants such as Claude Code. It covers the architecture, the invariants that prevent duplicate sends, the release steps and the design constraints (for example, no new permissions and no message text in the debug log). AI assistants read it automatically before making changes, and it also works as a quick architecture overview for human contributors. When you change the architecture or a flow, please update CLAUDE.md too (it is written in Traditional Chinese).

## License

[MIT License](LICENSE). You are free to use, modify and distribute it, as long as the license notice is kept. The software is provided "as is", without warranty of any kind.
