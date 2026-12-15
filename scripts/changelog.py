#!/usr/bin/env python3
"""
產生官網四個語系的更新紀錄頁 docs/{,zh-CN/,en/,ja/}changelog/index.html。

發版時在 RELEASES 最前面加一筆（四個語系都要寫，寫給一般使用者看；每個項目標上種類：
NEW 新功能、IMPROVED 改善、FIXED 修正，和項目一一對應），再執行：

    python3 scripts/changelog.py

header 與 footer 取自各語系的 index.html，首頁的導覽或頁尾改了也要重跑。
"""
import html, json, re, sys
from pathlib import Path

ROOT = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parent.parent
SITE = 'https://ivantw829.github.io/gemini-queue/'
LANGS = {
    'zh-TW': dict(dir='', hreflang='zh-Hant', og='zh_TW', img='og-image.jpg'),
    'zh-CN': dict(dir='zh-CN/', hreflang='zh-Hans', og='zh_CN', img='og-image-zh-CN.jpg'),
    'en': dict(dir='en/', hreflang='en', og='en_US', img='og-image-en.jpg'),
    'ja': dict(dir='ja/', hreflang='ja', og='ja_JP', img='og-image-ja.jpg'),
}
LANG_NAMES = [('zh-TW', '繁體中文'), ('zh-CN', '简体中文'), ('en', 'English'), ('ja', '日本語')]

UI = {
    'zh-TW': dict(
        title='更新紀錄 — Gemini Queue',
        desc='Gemini Queue 每個版本的更新內容，從首次發布的 v0.1.0 到最新版，包括新功能、介面改版與修正。',
        nav='更新紀錄', eyebrow='更新紀錄', h2='每個版本改了什麼',
        lead='從 Chrome 線上應用程式商店安裝會自動更新。目前的版本號可以在設定頁的「關於」區塊看到。',
        latest='最新版本', back='回到首頁',
        kinds=dict(new='新功能', improved='改善', fixed='修正'),
        date=lambda y, m, d: f'{y} 年 {m} 月 {d} 日'),
    'zh-CN': dict(
        title='更新日志 — Gemini Queue',
        desc='Gemini Queue 每个版本的更新内容，从首次发布的 v0.1.0 到最新版，包括新功能、界面改版与修复。',
        nav='更新日志', eyebrow='更新日志', h2='每个版本改了什么',
        lead='从 Chrome 应用商店安装会自动更新。当前的版本号可以在设置页的“关于”区块看到。',
        latest='最新版本', back='回到首页',
        kinds=dict(new='新功能', improved='改进', fixed='修复'),
        date=lambda y, m, d: f'{y} 年 {m} 月 {d} 日'),
    'en': dict(
        title='Changelog — Gemini Queue',
        desc='What changed in each version of Gemini Queue, from the first release (v0.1.0) to the latest: new features, redesigns and fixes.',
        nav='Changelog', eyebrow='Changelog', h2='What changed in each version',
        lead='If you installed from the Chrome Web Store, updates arrive automatically. You can see your current version in the About section of the settings page.',
        latest='Latest', back='Back to home',
        kinds=dict(new='New', improved='Improved', fixed='Fixed'),
        date=lambda y, m, d: f"{['January','February','March','April','May','June','July','August','September','October','November','December'][m-1]} {d}, {y}"),
    'ja': dict(
        title='更新履歴 — Gemini Queue',
        desc='Gemini Queue の各バージョンの変更内容。最初のリリース v0.1.0 から最新版までの新機能、デザイン変更、修正をまとめています。',
        nav='更新履歴', eyebrow='更新履歴', h2='バージョンごとの変更点',
        lead='Chrome ウェブストアからインストールした場合、更新は自動で届きます。現在のバージョンは設定ページの「情報」セクションで確認できます。',
        latest='最新', back='ホームに戻る',
        kinds=dict(new='新機能', improved='改善', fixed='修正'),
        date=lambda y, m, d: f'{y}年{m}月{d}日'),
}

NEW, IMPROVED, FIXED = 'new', 'improved', 'fixed'

# 每版：版本、日期、各項目的種類、各語系 (標題, [項目])。項目可含簡單 HTML（<code>）。
RELEASES = [
    ('0.4.0', '2026-12-15', [NEW, NEW, NEW, NEW, NEW, NEW, NEW, NEW, NEW, NEW, IMPROVED, IMPROVED], {
        'zh-TW': ('定時送出、記住模型與用量提醒', [
            '定時送出：額度還有剩也能把打好的訊息排到指定時間送出。在 Gemini 分頁打好訊息後，點工具列圖示展開「定時送出」選時間即可，最遠 30 天內。',
            '記住模型：排隊時選的是 4 Neon，送出前就會切回 4 Neon。新對話頁不切換，避免改到你的預設模型。不需要的話，可以在設定頁「送出」區關閉「記住排隊時選的模型」。',
            '「通知」區新增兩個選項：「用量快滿時提醒我」會在工作階段或每週用量超過門檻（預設 80%、95%）時各通知一次；「自動送出成功後通知我」（預設關閉）會把十分鐘內的多則合併成一則通知。',
            '設定頁新增「顯示」區：佇列是空的時候，工具列圖示可以顯示用量或離重置的時間，也能在 Gemini 頁面右下角顯示一個用量小標，不會擋住任何按鈕。用量輪詢頻率也移到這裡。',
            '整理佇列：popup 可以用 ▲▼ 調整送出順序，佇列上方有「重試失敗的」「清除失敗的」「清空佇列」。可能已經送出的失敗訊息不會被一起重試。',
            '開著「重置後自動送出」時，可以把個別訊息設成「這則要我確認」；額度重置後放超過 3 天還沒送出的訊息（例如電腦關機好幾天）也不會突然自動送出。',
            '自動重設可以限定時段（例如只在晚上），每週用量達到設定的百分比也會暫停，避免吃掉每週額度。',
            '設定頁新增「用量統計」：最近每個工作階段與最近 12 週的最高用量、碰到上限的時間。只記數字，存在你的電腦裡。',
            '選用的「保留已送出的訊息」：最近 50 則送出的訊息會留在 popup，可以複製或重新排隊。預設關閉，關掉就刪除。',
            '備份：設定頁「資料」區可以把設定與佇列文字匯出成檔案，再匯入回來。匯入的訊息一律是草稿，不會自己送出。',
            '香港中文的 Chrome 現在會顯示繁體中文介面，不再退回英文。',
            '設定頁「關於」區塊新增「更新紀錄」連結。',
        ]),
        'zh-CN': ('定时发送、记住模型与用量提醒', [
            '定时发送：额度还有剩也能把打好的消息排到指定时间发送。在 Gemini 标签页打好消息后，点击工具栏图标展开“定时发送”选时间即可，最远 30 天内。',
            '记住模型：排队时选的是 4 Neon，发送前就会切回 4 Neon。新对话页不切换，避免改到你的默认模型。不需要的话，可以在设置页“发送”区关闭“记住排队时选的模型”。',
            '“通知”区新增两个选项：“用量快满时提醒我”会在会话或每周用量超过阈值（默认 80%、95%）时各通知一次；“自动发送成功后通知我”（默认关闭）会把十分钟内的多条合并成一条通知。',
            '设置页新增“显示”区：队列为空时，工具栏图标可以显示用量或距离重置的时间，也能在 Gemini 页面右下角显示一个用量小标签，不会挡住任何按钮。用量轮询频率也移到这里。',
            '整理队列：popup 可以用 ▲▼ 调整发送顺序，队列上方有“重试失败的”“清除失败的”“清空队列”。可能已经发送的失败消息不会被一起重试。',
            '开着“重置后自动发送”时，可以把个别消息设成“这条要我确认”；额度重置后放超过 3 天还没发送的消息（例如电脑关机好几天）也不会突然自动发送。',
            '自动重置可以限定时段（例如只在晚上），每周用量达到设定的百分比也会暂停，避免吃掉每周额度。',
            '设置页新增“用量统计”：最近每个会话与最近 12 周的最高用量、碰到上限的时间。只记数字，存在你的电脑里。',
            '可选的“保留已发送的消息”：最近 50 条发送的消息会留在 popup，可以复制或重新排队。默认关闭，关掉就删除。',
            '备份：设置页“数据”区可以把设置与队列文字导出成文件，再导入回来。导入的消息一律是草稿，不会自己发送。',
            '香港中文的 Chrome 现在会显示繁体中文界面，不再退回英文。',
            '设置页“关于”区块新增“更新日志”链接。',
        ]),
        'en': ('Scheduled sends, remembered models and usage warnings', [
            'Send at a set time: schedule a message even when you have quota left. Type it in a Gemini tab, then click the toolbar icon, open “Send at a set time” and pick a time, up to 30 days ahead.',
            'Remembers the model: if you queued a message with 4 Neon, the conversation is switched back to 4 Neon before it is sent. The new-chat page is left alone so your default model doesn\'t change. If you don\'t want this, turn off “Remember the model of queued messages” in the Sending section of the options page.',
            'Two new notification options: “Warn me before usage runs out” notifies you once each time session or weekly usage passes a threshold (80% and 95% by default), and “Notify me after messages are sent automatically” (off by default) groups sends within ten minutes into one notification.',
            'A new Display section in the options page: while the queue is empty, the toolbar badge can show usage or the time until reset, and a small usage label can sit in the bottom-right corner of the Gemini page without covering any button. The usage polling interval moved here too.',
            'A tidier queue: reorder messages in the popup with ▲▼, and use “Retry failed”, “Remove failed” and “Clear queue” above the list. Failed messages that may already have been sent are not retried with the rest.',
            'With “Auto-send after reset” on, you can mark single messages “Ask me first”. Messages still unsent more than 3 days after a reset (for example because the computer was off) are no longer sent automatically either.',
            'Auto reset can be limited to certain hours, for example only at night, and pauses once weekly usage reaches a percentage you set, so it doesn\'t eat into your weekly limit.',
            'A new Usage history section in the options page shows the peak usage of recent sessions and the last 12 weeks, and when you hit the limit. Numbers only, kept on your computer.',
            'Optional “Keep the text of sent messages”: the last 50 sent messages stay in the popup so you can copy them or queue them again. Off by default; turning it off deletes them.',
            'Backups: the Data section of the options page can export your settings and queued text to a file and import them again. Imported messages always come in as drafts and are never sent on their own.',
            'Chrome set to Hong Kong Chinese now shows the Traditional Chinese interface instead of falling back to English.',
            'The About section of the options page now links to this changelog.',
        ]),
        'ja': ('時刻指定の送信、モデルの記憶、使用量の通知', [
            '時刻を指定して送信：利用枠が残っていても、入力したメッセージを指定した時刻に送信予約できます。Gemini のタブでメッセージを入力し、ツールバーのアイコンから「時刻を指定して送信」を開いて時刻を選びます（30 日先まで）。',
            'モデルの記憶：4 Neon でキューに入れたメッセージは、送信前に 4 Neon に戻します。新規チャットのページでは、既定のモデルを変えないよう切り替えません。不要な場合は、設定ページの「送信」にある「キューに入れたときのモデルを記憶」をオフにしてください。',
            '「通知」に 2 つの項目を追加しました。「使用量が上限に近づいたら通知」は、セッションまたは週間の使用量がしきい値（初期設定は 80%、95%）を超えたときに 1 回ずつ通知します。「自動送信が完了したら通知」（初期設定はオフ）は、10 分以内の複数件を 1 つの通知にまとめます。',
            '設定ページに「表示」セクションを追加しました。キューが空のときにツールバーのバッジに使用量やリセットまでの時間を表示したり、Gemini のページ右下にボタンを隠さない小さな使用量ラベルを表示したりできます。使用量の確認間隔もここに移りました。',
            'キューの整理：ポップアップの ▲▼ で送信順を変えられ、一覧の上に「失敗分を再試行」「失敗分を削除」「キューを空にする」が加わりました。すでに送信された可能性がある失敗分は一緒に再試行しません。',
            '「リセット後に自動送信」がオンのとき、個別のメッセージを「これは確認する」にできます。リセットから 3 日を過ぎても未送信のメッセージ（パソコンの電源を何日も切っていた場合など）も、いきなり自動送信しません。',
            '自動リセットの時間帯を限定できるようになりました（夜だけ、など）。週間使用量が設定した割合に達すると一時停止するので、週間の上限を使いすぎません。',
            '設定ページに「使用量の履歴」を追加しました。最近のセッションと直近 12 週の最高使用量、上限に達した時刻を表示します。数値のみで、お使いのパソコンに保存されます。',
            'オプションの「送信済みメッセージの本文を保持」：直近 50 件の送信済みメッセージがポップアップに残り、コピーしたり、もう一度キューに入れたりできます。初期設定はオフで、オフにすると削除されます。',
            'バックアップ：設定ページの「データ」で、設定とキューのテキストをファイルに書き出し、読み込み直せます。読み込んだメッセージは必ず下書きになり、勝手に送信されることはありません。',
            '香港の中国語に設定した Chrome では、英語ではなく繁体字中国語で表示されるようになりました。',
            '設定ページの「情報」セクションに「更新履歴」のリンクを追加しました。',
        ]),
    }),
    ('0.3.0', '2026-12-15', [NEW, NEW, NEW, NEW], {
        'zh-TW': ('Gemini 還在回覆時也能先送出', [
            'Gemini 回覆到一半時，原本要等它回完才能送出下一則。現在照常按 Enter 就好：訊息會先排隊，回完後倒數 3 秒自動送出；排了好幾則時，會一則一則等回完再送，順序不變。附件也會一起排隊。',
            '輸入框上方會出現提示列，顯示還有幾則在排隊，可以按「取消下一則」或「全部清除」。倒數時也可以按「取消自動送出」，改成自己決定要不要送。',
            '你正在輸入框打字時不會搶著送出；切到別的對話會暫停，回到原對話才繼續。回完時剛好用量滿了，排隊的訊息會自動改成等額度重置。',
            'popup 佇列中，這類訊息會標成「等回應」。不需要這個功能的話，可以在設定頁「送出」區關閉「回應生成中也能送出（排隊等回完）」。',
        ]),
        'zh-CN': ('Gemini 还在回复时也能先发送', [
            'Gemini 回复到一半时，原本要等它回复完才能发送下一条。现在照常按 Enter 就好：消息会先排队，回复完后倒计时 3 秒自动发送；排了好几条时，会一条一条等回复完再发送，顺序不变。附件也会一起排队。',
            '输入框上方会出现提示栏，显示还有几条在排队，可以按“取消下一条”或“全部清除”。倒计时时也可以按“取消自动发送”，改成自己决定要不要发送。',
            '你正在输入框输入时不会抢着发送；切到别的对话会暂停，回到原对话才继续。回复完时刚好用量满了，排队的消息会自动改成等待额度重置。',
            'popup 队列中，这类消息会标成“等回复”。不需要这个功能的话，可以在设置页“发送”区关闭“回复生成中也能发送（排队等回复完）”。',
        ]),
        'en': ('Send while Gemini is still replying', [
            'Until now you had to wait for Gemini to finish replying before sending your next message. Now just press Enter as usual: the message is queued and sent automatically after a 3-second countdown once the reply ends. If you queue several, they go out one at a time, each after the previous reply ends, in the order you wrote them. Attachments are queued too.',
            'A small bar above the input box shows how many messages are waiting, with “Cancel next” and “Clear all” buttons. During the countdown you can also press “Cancel auto-send” to decide for yourself.',
            'Nothing is sent while you are typing in the input box, and switching to another conversation pauses the queue until you come back. If your usage limit is reached when the reply ends, the queued messages switch to waiting for the reset.',
            'In the popup queue these messages are labeled “After reply”. If you don\'t want this, turn off “Send while Gemini is replying (queue until the reply ends)” in the Sending section of the options page.',
        ]),
        'ja': ('Gemini の応答中でも先に送信', [
            'これまでは Gemini の応答が終わるまで次のメッセージを送れませんでした。これからはいつも通り Enter を押すだけで、メッセージはキューに入り、応答が終わったら 3 秒のカウントダウン後に自動送信されます。複数入れた場合は、応答が終わるたびに 1 件ずつ、入れた順番に送信します。添付ファイルも一緒にキューに入ります。',
            '入力欄の上に、待っているメッセージの件数を示すバーが表示され、「次の 1 件を取り消す」「すべて削除」を押せます。カウントダウン中に「自動送信をキャンセル」を押して、送るかどうかを自分で決めることもできます。',
            '入力欄で入力している間は送信しません。別の会話に切り替えると一時停止し、元の会話に戻ると再開します。応答が終わったときに利用上限に達していた場合、キューのメッセージは自動でリセット待ちに変わります。',
            'ポップアップのキューでは、これらのメッセージに「応答待ち」と表示されます。不要な場合は、設定ページの「送信」にある「応答の生成中でも送信（応答が終わるまでキューで待機）」をオフにしてください。',
        ]),
    }),
    ('0.2.7', '2026-12-10', [NEW, IMPROVED], {
        'zh-TW': ('更新前先看新版改了什麼', [
            'popup 出現「有新版本」提示時，除了「如何更新」，也多了「看更新內容」連結，會直接開啟這一頁的新版那一段，更新前就能知道改了什麼。',
            '提示文字比較長的語言（例如日文）會把連結排到第二行，不會擠在一起。',
        ]),
        'zh-CN': ('更新前先看新版改了什么', [
            'popup 出现“有新版本”提示时，除了“如何更新”，也多了“查看更新内容”链接，会直接打开这一页的新版那一段，更新前就能知道改了什么。',
            '提示文字较长的语言（例如日文）会把链接排到第二行，不会挤在一起。',
        ]),
        'en': ('See what is new before you update', [
            'When the popup says a new version is available, it now shows a “What\'s new” link next to “How to update”. It opens this page at the new version, so you can see what changed before updating.',
            'In languages with longer text, such as Japanese, the links move to a second line instead of getting squeezed.',
        ]),
        'ja': ('更新する前に変更点を確認', [
            'ポップアップに「新しいバージョンがあります」と表示されたとき、「更新方法」に加えて「更新内容を見る」リンクも表示されるようになりました。このページの新しいバージョンの項目が開くので、更新する前に変更点を確認できます。',
            '日本語のように文が長い言語では、リンクが二行目に回り、詰まって見えないようにしました。',
        ]),
    }),
    ('0.2.6', '2026-12-10', [NEW, IMPROVED], {
        'zh-TW': ('更新紀錄頁', [
            '官網新增這個更新紀錄頁，繁中、簡中、英文、日文都有。',
            '更新後 popup 出現的「看更新內容」連結，現在會開啟這一頁，並直接跳到你剛更新的版本。擴充功能介面是哪個語言，就開哪個語言的頁面。原本這個連結開的是 GitHub 上的提交紀錄，一般使用者不容易看懂。',
        ]),
        'zh-CN': ('更新日志页', [
            '官网新增这个更新日志页，繁中、简中、英文、日文都有。',
            '更新后 popup 出现的“查看更新内容”链接，现在会打开这一页，并直接跳到你刚更新的版本。扩展界面是哪个语言，就打开哪个语言的页面。原本这个链接打开的是 GitHub 上的提交记录，普通用户不容易看懂。',
        ]),
        'en': ('Changelog page', [
            'The website now has this changelog page, in Traditional Chinese, Simplified Chinese, English and Japanese.',
            'The “What\'s new” link that the popup shows after an update now opens this page and jumps straight to the version you just got, in the same language as the extension. It used to open the commit history on GitHub, which is hard to read if you are not a developer.',
        ]),
        'ja': ('更新履歴ページ', [
            '公式サイトにこの更新履歴ページを追加しました。繁体字中国語、簡体字中国語、英語、日本語で読めます。',
            '更新後にポップアップに表示される「更新内容を見る」リンクは、このページの該当バージョンを開くようになりました。拡張機能の表示言語と同じ言語のページが開きます。以前は GitHub のコミット履歴が開き、開発者でないと読みにくいものでした。',
        ]),
    }),
    ('0.2.5', '2026-12-10', [IMPROVED, IMPROVED], {
        'zh-TW': ('用詞跟上新版 popup', [
            'popup 的用量提示原本寫「點右上角 ⟳」，改成「點右上角的循環箭頭圖示」，跟新版 popup 的圖示對得上。',
            '新手教學、README 與官網的說明，都改成描述新版的 popup 與設定頁。',
        ]),
        'zh-CN': ('用词跟上新版 popup', [
            'popup 的用量提示原本写“点右上角 ⟳”，改成“点右上角的循环箭头图标”，和新版 popup 的图标对得上。',
            '新手教程、README 与官网的说明，都改为描述新版的 popup 与设置页。',
        ]),
        'en': ('Wording that matches the new popup', [
            'The usage hints in the popup used to say “click ⟳ at the top right”. They now point to the circular arrow icon, which is what the new popup shows.',
            'The beginner\'s guide, the READMEs and the website now describe the redesigned popup and settings page.',
        ]),
        'ja': ('新しいポップアップに合わせた表記', [
            'ポップアップの使用量のヒントは「右上の ⟳ をクリック」となっていましたが、新しいポップアップに合わせて「右上の円形の矢印アイコン」に変えました。',
            '初心者向けガイド、README、公式サイトの説明を、新しいポップアップと設定ページに合わせて書き直しました。',
        ]),
    }),
    ('0.2.4', '2026-12-10', [IMPROVED, IMPROVED, IMPROVED, IMPROVED, IMPROVED], {
        'zh-TW': ('popup 改版', [
            'popup 換成和設定頁一致的配色與版面，區塊之間用細線分隔。',
            '右上角的重新整理、設定與移除按鈕，從 ⟳、⚙、× 符號改成線條圖示。',
            '佇列標題加上圖示，訊息數量從「(n)」改成小標籤。',
            '每則訊息的狀態改用柔和色塊的標籤，百分比等數字改用等寬字型，比較好對齊。',
            '用量卡片的狀態說明移到卡片底部的狀態欄。',
        ]),
        'zh-CN': ('popup 改版', [
            'popup 换成和设置页一致的配色与版面，区块之间用细线分隔。',
            '右上角的刷新、设置与移除按钮，从 ⟳、⚙、× 符号改成线条图标。',
            '队列标题加上图标，消息数量从“(n)”改成小标签。',
            '每条消息的状态改用柔和色块的标签，百分比等数字改用等宽字体，更容易对齐。',
            '用量卡片的状态说明移到卡片底部的状态栏。',
        ]),
        'en': ('Popup redesign', [
            'The popup now uses the same colors and layout as the settings page, with thin lines between sections.',
            'The refresh, settings and remove buttons use line icons instead of the ⟳, ⚙ and × characters.',
            'The queue heading has an icon, and the message count is a small pill instead of “(n)”.',
            'Each message\'s status is a soft-tinted label, and percentages and other numbers use a monospaced font so they line up.',
            'The usage status text now sits in a strip at the bottom of the usage card.',
        ]),
        'ja': ('ポップアップのデザイン変更', [
            'ポップアップの配色とレイアウトを設定ページにそろえ、各ブロックを細い線で区切りました。',
            '右上の再読み込み・設定・削除ボタンを、⟳・⚙・× の記号から線画のアイコンに変えました。',
            'キューの見出しにアイコンを付け、件数を「(n)」から小さなラベルに変えました。',
            'メッセージごとの状態は淡い色のラベルで表示し、パーセントなどの数字は等幅フォントにしてそろえました。',
            '使用量カードの状態表示をカード下部のステータス欄に移しました。',
        ]),
    }),
    ('0.2.3', '2026-12-10', [NEW, IMPROVED, IMPROVED, IMPROVED], {
        'zh-TW': ('設定頁改版', [
            '設定頁左側新增區塊導覽，捲動時會標出目前所在的區塊。視窗寬度在 860px 以下時，導覽改成頁面上方的橫列。',
            '設定分成六個區塊：送出、通知、自動重設、資料、除錯，以及含版本更新的「關於」。',
            '勾選框改成切換開關，各項設定的控制項靠右對齊，提醒與狀態訊息的樣式也重新設計。',
            '原本的設定值都會保留，更新後不必重新設定。',
        ]),
        'zh-CN': ('设置页改版', [
            '设置页左侧新增区块导航，滚动时会标出当前所在的区块。窗口宽度在 860px 以下时，导航改成页面上方的横条。',
            '设置分成六个区块：发送、通知、自动重置、数据、调试，以及包含版本更新的“关于”。',
            '复选框改成开关，各项设置的控件靠右对齐，提醒与状态消息的样式也重新设计。',
            '原有的设置值都会保留，更新后不必重新设置。',
        ]),
        'en': ('Settings page redesign', [
            'The settings page has a section menu on the left that highlights where you are as you scroll. Below 860px wide, the menu becomes a strip across the top.',
            'Settings are grouped into six sections: Sending, Notifications, Auto reset, Data, Debugging, and About (with updates).',
            'Checkboxes are now switches, controls are right-aligned, and warnings and status lines have a new look.',
            'Your existing settings are kept, so there is nothing to set up again after updating.',
        ]),
        'ja': ('設定ページのデザイン変更', [
            '設定ページの左側にセクションのナビゲーションを追加しました。スクロールすると現在のセクションが強調されます。幅 860px 以下ではページ上部の横並びになります。',
            '設定を六つのセクションに分けました：送信、通知、自動リセット、データ、デバッグ、そして更新情報を含む「情報」です。',
            'チェックボックスをスイッチにし、操作部分を右寄せにしました。注意書きや状態表示のデザインも新しくなっています。',
            'これまでの設定はそのまま引き継がれるので、更新後に設定し直す必要はありません。',
        ]),
    }),
    ('0.2.2', '2026-12-09', [NEW, IMPROVED], {
        'zh-TW': ('上架 Chrome 線上應用程式商店', [
            'Gemini Queue 開始在 Chrome 線上應用程式商店提供，擴充功能本身的功能沒有變動。從商店安裝後，新版本會自動更新。',
            '官網與說明文件裡的安裝連結都改成商店頁面。',
        ]),
        'zh-CN': ('上架 Chrome 应用商店', [
            'Gemini Queue 开始在 Chrome 应用商店提供，扩展本身的功能没有变动。从商店安装后，新版本会自动更新。',
            '官网与说明文档里的安装链接都改为商店页面。',
        ]),
        'en': ('Now on the Chrome Web Store', [
            'Gemini Queue is now available on the Chrome Web Store, with no changes to how the extension works. If you install it from there, new versions arrive automatically.',
            'Install links on the website and in the docs now point to the store page.',
        ]),
        'ja': ('Chrome ウェブストアで公開', [
            'Gemini Queue を Chrome ウェブストアで公開しました。拡張機能の動作に変更はありません。ストアからインストールすると、新しいバージョンは自動で更新されます。',
            '公式サイトとドキュメントのインストール用リンクをストアのページに変えました。',
        ]),
    }),
    ('0.2.1', '2026-12-09', [IMPROVED, IMPROVED], {
        'zh-TW': ('新圖示', [
            '換上新圖示：藍色底上一個白色播放箭頭，旁邊三條漸淡的橫條代表排隊中的訊息。',
            '16px 與 32px 的小尺寸圖示逐一對齊像素，放在工具列上比較清楚。',
        ]),
        'zh-CN': ('新图标', [
            '换上新图标：蓝色底上一个白色播放箭头，旁边三条渐淡的横条代表排队中的消息。',
            '16px 与 32px 的小尺寸图标逐一对齐像素，放在工具栏上更清晰。',
        ]),
        'en': ('New icon', [
            'A new icon: a white play arrow on a blue tile, next to three fading bars that stand for queued messages.',
            'The 16px and 32px sizes are hand-aligned to the pixel grid, so the icon stays sharp in the toolbar.',
        ]),
        'ja': ('新しいアイコン', [
            '新しいアイコンになりました。青い背景に白い再生マークと、キューに並んだメッセージを表す三本の薄くなっていく横線です。',
            '16px と 32px の小さいサイズはピクセル単位で調整し、ツールバーでもくっきり見えるようにしました。',
        ]),
    }),
    ('0.2.0', '2026-12-09', [NEW, NEW, IMPROVED], {
        'zh-TW': ('英文、日文、簡體中文介面', [
            '介面新增 English、日本語、简体中文，依 Chrome 的介面語言自動切換。其他語言會顯示英文。',
            '可以辨識以日文或簡體中文顯示的 Gemini 頁面，包括送出、停止與移除附件按鈕、用量上限提示、<code>/usage</code> 頁面的用量卡片，以及各種重置時間的寫法。',
            'Gemini 的顯示語言跟著 Google 帳號設定走，跟 Chrome 的語言無關，所以就算擴充功能是中文介面，Gemini 是日文也一樣能用。',
        ]),
        'zh-CN': ('英文、日文、简体中文界面', [
            '界面新增 English、日本語、简体中文，根据 Chrome 的界面语言自动切换。其他语言会显示英文。',
            '可以识别以日文或简体中文显示的 Gemini 页面，包括发送、停止与移除附件按钮、用量上限提示、<code>/usage</code> 页面的用量卡片，以及各种重置时间的写法。',
            'Gemini 的显示语言跟随 Google 账号设置，与 Chrome 的语言无关，所以即使扩展是中文界面，Gemini 是日文也一样能用。',
        ]),
        'en': ('English, Japanese and Simplified Chinese', [
            'The extension is now available in English, Japanese and Simplified Chinese as well as Traditional Chinese, following Chrome\'s language. Other languages fall back to English.',
            'Gemini pages shown in Japanese or Simplified Chinese are now recognized: the send, stop and remove-attachment buttons, usage limit notices, the usage cards on <code>/usage</code>, and the different ways reset times are written.',
            'Gemini\'s language follows your Google account, not Chrome, so the two can differ and the extension still works.',
        ]),
        'ja': ('英語・日本語・簡体字中国語に対応', [
            '表示言語に English、日本語、简体中文を追加しました。Chrome の表示言語に合わせて自動で切り替わり、それ以外の言語では英語で表示されます。',
            '日本語や簡体字中国語で表示された Gemini のページを認識できるようになりました。送信・停止・添付削除ボタン、使用量上限のお知らせ、<code>/usage</code> ページの使用量カード、さまざまなリセット時刻の書き方に対応しています。',
            'Gemini の表示言語は Chrome ではなく Google アカウントの設定に従います。両者が違っていても問題なく動きます。',
        ]),
    }),
    ('0.1.1', '2026-11-26', [IMPROVED], {
        'zh-TW': ('連到新官網', [
            '設定頁的新手教學連結，以及新版本通知的「如何更新」，都改成開啟新的官網。',
        ]),
        'zh-CN': ('链接到新官网', [
            '设置页的新手教程链接，以及新版本通知的“如何更新”，都改为打开新的官网。',
        ]),
        'en': ('Links to the new website', [
            'The beginner\'s guide link on the settings page and the “how to update” link in new-version notices now open the new website.',
        ]),
        'ja': ('新しい公式サイトへのリンク', [
            '設定ページの初心者向けガイドのリンクと、新しいバージョンのお知らせにある「更新方法」のリンクが、新しい公式サイトを開くようになりました。',
        ]),
    }),
    ('0.1.0', '2026-11-25', [NEW, NEW, NEW, NEW, NEW, NEW, NEW], {
        'zh-TW': ('首次發布', [
            '從姊妹專案 Claude Queue 改編，支援 gemini.google.com。',
            '5 小時或每週額度用完時照常按送出，訊息和本機附件（圖片、PDF）會存進本機佇列，確定存好才清空輸入框。',
            'popup 顯示 5 小時與每週兩條用量進度，資料讀自 <code>gemini.google.com/usage</code>。',
            '額度重置後發出桌面通知，點一下就開回原本的對話，填回文字和附件，由你按下送出；也可以在設定頁開啟倒數自動送出。',
            '支援多個 Google 帳號（<code>/u/0</code>、<code>/u/1</code>…）與 Gems 的對話。',
            '選用的自動重設：5 小時工作階段歸零後，自動在專用對話送一則短訊息，讓下一個 5 小時馬上開始計時。',
            '有新版本時會通知你。介面目前只有繁體中文。',
        ]),
        'zh-CN': ('首次发布', [
            '从姊妹项目 Claude Queue 改编，支持 gemini.google.com。',
            '5 小时或每周额度用完时照常点发送，消息和本地附件（图片、PDF）会存进本地队列，确认存好才清空输入框。',
            'popup 显示 5 小时与每周两条用量进度，数据读取自 <code>gemini.google.com/usage</code>。',
            '额度重置后发出桌面通知，点一下就打开原来的对话，填回文字和附件，由你点击发送；也可以在设置页开启倒计时自动发送。',
            '支持多个 Google 账号（<code>/u/0</code>、<code>/u/1</code>…）与 Gems 的对话。',
            '可选的自动重置：5 小时工作时段归零后，自动在专用对话发一条短消息，让下一个 5 小时马上开始计时。',
            '有新版本时会通知你。界面当时只有繁体中文。',
        ]),
        'en': ('First release', [
            'Adapted from the sister project Claude Queue to work on gemini.google.com.',
            'When the 5-hour or weekly limit is reached, press send as usual: the message and its local attachments (images, PDFs) go into a local queue, and the input box is cleared only after they are saved.',
            'The popup shows two usage bars, 5-hour and weekly, read from <code>gemini.google.com/usage</code>.',
            'Once the limit resets you get a desktop notification. One click reopens the original conversation and fills the text and attachments back in for you to send, or you can turn on a countdown auto-send in settings.',
            'Works with multiple Google accounts (<code>/u/0</code>, <code>/u/1</code>, …) and with Gems conversations.',
            'Optional auto reset: when the 5-hour session runs out, it sends a short message in a dedicated conversation so the next 5-hour window starts right away.',
            'Notifies you when a new version is out. The interface was Traditional Chinese only.',
        ]),
        'ja': ('最初のリリース', [
            '姉妹プロジェクト Claude Queue をもとに、gemini.google.com 向けに作り直しました。',
            '5 時間または週間の上限に達しても、いつもどおり送信を押せます。メッセージとローカルの添付ファイル（画像、PDF）はローカルのキューに保存され、保存を確認してから入力欄が空になります。',
            'ポップアップに 5 時間と週間の二本の使用量バーを表示します。データは <code>gemini.google.com/usage</code> から読み取ります。',
            '上限がリセットされるとデスクトップ通知が届きます。クリックすると元の会話が開き、テキストと添付ファイルが入力されるので、送信を押すだけです。設定でカウントダウン付きの自動送信もオンにできます。',
            '複数の Google アカウント（<code>/u/0</code>、<code>/u/1</code>…）と Gems の会話に対応しています。',
            'オプションの自動リセット：5 時間のセッションが終わると専用の会話に短いメッセージを送り、次の 5 時間がすぐに始まるようにします。',
            '新しいバージョンが出るとお知らせします。表示言語は当時、繁体字中国語のみでした。',
        ]),
    }),
]


def block(s, start, end):
    i = s.index(start)
    j = s.index(end, i) + len(end)
    return s[i:j]


def rel(m):
    attr, url = m.group(1), m.group(2)
    if url.startswith(('http:', 'https:', 'mailto:', '/', 'data:')):
        return m.group(0)
    if url.startswith('#'):
        url = './' + url  # anchor on the locale's home page
    return f'{attr}="../{url}"'.replace('/./', '/')


def build(lang):
    meta, ui = LANGS[lang], UI[lang]
    src = (ROOT / 'docs' / meta['dir'] / 'index.html').read_text()
    skip = re.search(r'<a class="skip-link" href="#top">([^<]*)</a>', src).group(1)
    header = block(src, '<header class="site-header">', '</header>')
    footer = block(src, '<footer class="site-footer">', '</footer>')
    header = re.sub(r'<ul class="lang-list">.*?</ul>', '@@LANGS@@', header, flags=re.S)
    header = re.sub(r'(href|src)="([^"]*)"', rel, header)
    footer = re.sub(r'(href|src)="([^"]*)"', rel, footer)
    # 本頁在導覽列標成目前頁面
    header = header.replace(f'<a href="../changelog/">{ui["nav"]}</a>',
                            f'<a href="./" class="active" aria-current="page">{ui["nav"]}</a>')
    footer = footer.replace(f'<a href="../changelog/">{ui["nav"]}</a>', f'<a href="./">{ui["nav"]}</a>')
    assert 'aria-current="page"' in header, lang

    up = '../' * (meta['dir'].count('/') + 1)  # from this page to docs/
    items = []
    for code, name in LANG_NAMES:
        o = LANGS[code]
        cur = ' aria-current="page"' if code == lang else ''
        items.append(f'            <li><a href="{up}{o["dir"]}changelog/" hreflang="{o["hreflang"]}" lang="{o["hreflang"]}"{cur}>{name}</a></li>')
    header = header.replace('@@LANGS@@', '<ul class="lang-list">\n' + '\n'.join(items) + '\n          </ul>')

    url = SITE + meta['dir'] + 'changelog/'
    alts = '\n'.join(
        f'  <link rel="alternate" hreflang="{LANGS[c]["hreflang"]}" href="{SITE}{LANGS[c]["dir"]}changelog/">' for c, _ in LANG_NAMES
    ) + f'\n  <link rel="alternate" hreflang="x-default" href="{SITE}en/changelog/">'
    og_alt = '\n'.join(f'  <meta property="og:locale:alternate" content="{LANGS[c]["og"]}">' for c, _ in LANG_NAMES if c != lang)
    img = SITE + meta['img']
    ld = {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        '@id': url + '#webpage',
        'url': url,
        'name': ui['title'],
        'description': ui['desc'],
        'inLanguage': meta['hreflang'],
        'isPartOf': {'@id': SITE + '#website'},
        'about': {'@id': SITE + '#app'},
        'dateModified': RELEASES[0][1],
        'primaryImageOfPage': img,
    }

    rel_html = []
    for i, (ver, date, kinds, text) in enumerate(RELEASES):
        head, points = text[lang]
        assert len(kinds) == len(points), (ver, lang)
        y, m, d = map(int, date.split('-'))
        badge = f'\n            <span class="release-latest">{ui["latest"]}</span>' if i == 0 else ''
        lis = '\n'.join(
            f'            <li><span class="release-kind kind-{k}">{ui["kinds"][k]}</span><p>{p}</p></li>'
            for k, p in zip(kinds, points))
        rel_html.append(f'''        <article class="release" id="v{ver}">
          <div class="release-meta">
            <a class="release-version" href="#v{ver}">v{ver}</a>
            <time datetime="{date}">{ui["date"](y, m, d)}</time>{badge}
          </div>
          <div class="release-body">
            <h3>{head}</h3>
            <ul>
{lis}
            </ul>
          </div>
        </article>''')

    e = html.escape
    page = f'''<!DOCTYPE html>
<html lang="{meta["hreflang"]}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{e(ui["title"])}</title>
  <meta name="description" content="{e(ui["desc"])}">
  <meta name="author" content="ivantw829">
  <meta name="robots" content="index, follow, max-image-preview:large">
  <meta name="theme-color" content="#f5f7fb" media="(prefers-color-scheme: light)">
  <meta name="theme-color" content="#0a1120" media="(prefers-color-scheme: dark)">
  <link rel="canonical" href="{url}">
{alts}

  <meta property="og:type" content="website">
  <meta property="og:url" content="{url}">
  <meta property="og:site_name" content="Gemini Queue">
  <meta property="og:locale" content="{meta["og"]}">
{og_alt}
  <meta property="og:title" content="{e(ui["title"])}">
  <meta property="og:description" content="{e(ui["desc"])}">
  <meta property="og:image" content="{img}">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="{e(ui["title"])}">
  <meta name="twitter:description" content="{e(ui["desc"])}">
  <meta name="twitter:image" content="{img}">

  <link rel="icon" type="image/png" sizes="32x32" href="{up}assets/icon32.png">
  <link rel="icon" type="image/png" sizes="128x128" href="{up}assets/icon128.png">
  <link rel="apple-touch-icon" href="{up}assets/icon128.png">

  <link rel="stylesheet" href="{up}styles.css">

  <script>
    (function () {{
      var saved = localStorage.getItem('gq-docs-theme');
      var dark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      document.documentElement.setAttribute('data-theme', saved || (dark ? 'dark' : 'light'));
    }})();
  </script>

  <script type="application/ld+json">
{json.dumps(ld, ensure_ascii=False, indent=2)}
  </script>
</head>
<body>
  <a class="skip-link" href="#top">{skip}</a>

  <!-- 由各語系 index.html 的 header 轉換而來，改首頁的 header 時這裡要跟著改 -->
  {header}

  <main id="top">
    <section class="section changelog">
      <div class="container">
        <div class="section-head">
          <p class="eyebrow">{ui["eyebrow"]}</p>
          <h2>{ui["h2"]}</h2>
          <p class="lead">{ui["lead"]}</p>
        </div>

        <div class="release-list">
{chr(10).join(rel_html)}
        </div>

        <p class="changelog-back"><a class="btn btn-secondary" href="../">{ui["back"]}</a></p>
      </div>
    </section>
  </main>

  {footer}

  <script src="{up}script.js" defer></script>
</body>
</html>
'''
    out = ROOT / 'docs' / meta['dir'] / 'changelog' / 'index.html'
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(page)
    print('wrote', out.relative_to(ROOT))


for lang in LANGS:
    build(lang)
