#!/usr/bin/env bash
#
# 產生上傳到 Chrome 線上應用程式商店用的 zip。
#
#   scripts/package.sh            # 檢查 + 測試 + 打包
#   scripts/package.sh --skip-tests
#
# 輸出：dist/gemini-queue-<version>.zip（zip 根目錄就是 manifest.json）
# 只收執行時需要的檔案：manifest.json、_locales/、icons/*.png、src/。
# 文件、測試、docs/、store/ 與 .svg 原始圖都不會打包進去。

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

SKIP_TESTS=0
for arg in "$@"; do
  case "$arg" in
    --skip-tests) SKIP_TESTS=1 ;;
    *) echo "未知參數：$arg" >&2; exit 2 ;;
  esac
done

fail() { echo "✗ $*" >&2; exit 1; }
ok() { echo "✓ $*"; }

command -v node >/dev/null || fail "找不到 node"
command -v zip >/dev/null || fail "找不到 zip"

VERSION="$(node -p "require('./manifest.json').version")"

# ── 1. 版本號三處一致 ────────────────────────────────────────────
for page in docs/index.html docs/en/index.html docs/zh-CN/index.html docs/ja/index.html; do
  grep -q "\"softwareVersion\": \"$VERSION\"" "$page" \
    || fail "$page 的 softwareVersion 不是 $VERSION"
  grep -q "version-tag[^>]*>v\?$VERSION<" "$page" \
    || fail "$page 的 version-tag 不是 $VERSION"
done
grep -q "| 版本 | $VERSION" store/STORE_LISTING.md \
  || fail "store/STORE_LISTING.md 的版本列不是 $VERSION"
# 更新紀錄頁：最新一筆就是這一版，header 的版本標籤也跟上（由 scripts/changelog.py 產生）
for page in docs/changelog/index.html docs/en/changelog/index.html docs/zh-CN/changelog/index.html docs/ja/changelog/index.html; do
  [ "$(grep -o 'class="release" id="v[^"]*"' "$page" | head -1)" = "class=\"release\" id=\"v$VERSION\"" ] \
    || fail "$page 最新一筆不是 v$VERSION，請在 scripts/changelog.py 補上並重新產生"
  grep -q "version-tag[^>]*>v\?$VERSION<" "$page" \
    || fail "$page 的 version-tag 不是 $VERSION，請重跑 scripts/changelog.py"
done
ok "版本號一致：$VERSION"

# ── 2. manifest 與語系檢查 ───────────────────────────────────────
node - <<'NODE'
const fs = require('fs');
const path = require('path');
const m = JSON.parse(fs.readFileSync('manifest.json', 'utf8'));
const errors = [];

// manifest 引用的檔案都要存在
const refs = [
  ...Object.values(m.icons || {}),
  ...Object.values((m.action && m.action.default_icon) || {}),
  m.background && m.background.service_worker,
  m.action && m.action.default_popup,
  m.options_ui && m.options_ui.page,
  ...(m.content_scripts || []).flatMap((c) => [...(c.js || []), ...(c.css || [])])
].filter(Boolean);
for (const f of refs) if (!fs.existsSync(f)) errors.push(`manifest 引用的檔案不存在：${f}`);

// 權限不可多於設計約束
const allowedPerms = ['storage', 'alarms', 'notifications'];
for (const p of m.permissions || []) if (!allowedPerms.includes(p)) errors.push(`多出未預期的權限：${p}`);
const hosts = m.host_permissions || [];
if (hosts.length !== 1 || hosts[0] !== 'https://gemini.google.com/*') errors.push(`host_permissions 不符預期：${hosts}`);

// 各語系：商店要求名稱 ≤ 75 字元、描述 ≤ 132 字元
const dirs = fs.readdirSync('_locales');
if (!dirs.includes(m.default_locale)) errors.push(`缺少 default_locale：${m.default_locale}`);
for (const d of dirs) {
  const msgs = JSON.parse(fs.readFileSync(path.join('_locales', d, 'messages.json'), 'utf8'));
  const name = msgs.extName && msgs.extName.message;
  const desc = msgs.extDescription && msgs.extDescription.message;
  if (!name) errors.push(`${d} 缺少 extName`);
  else if ([...name].length > 75) errors.push(`${d} extName 超過 75 字元`);
  if (!desc) errors.push(`${d} 缺少 extDescription`);
  else if ([...desc].length > 132) errors.push(`${d} extDescription 超過 132 字元（${[...desc].length}）`);
}

// 圖示尺寸要跟 manifest 宣告的一致（讀 PNG IHDR）
for (const [size, f] of Object.entries(m.icons || {})) {
  const buf = fs.readFileSync(f);
  const w = buf.readUInt32BE(16), h = buf.readUInt32BE(20);
  if (w !== +size || h !== +size) errors.push(`${f} 實際尺寸 ${w}x${h}，manifest 宣告 ${size}`);
}

if (errors.length) {
  for (const e of errors) console.error('✗ ' + e);
  process.exit(1);
}
NODE
ok "manifest、權限、語系與圖示檢查通過"

# ── 3. 語法檢查與測試 ────────────────────────────────────────────
while IFS= read -r f; do
  node --check "$f" || fail "語法錯誤：$f"
done < <(find src -name '*.js')
ok "JS 語法檢查通過"

if [ "$SKIP_TESTS" -eq 0 ]; then
  node --test test/ >/dev/null 2>&1 || { node --test test/; fail "測試未通過"; }
  ok "測試全部通過"
else
  echo "! 已略過測試"
fi

# ── 4. 打包 ──────────────────────────────────────────────────────
OUT_DIR="$ROOT/dist"
ZIP="$OUT_DIR/gemini-queue-$VERSION.zip"
STAGE="$(mktemp -d)"
trap 'rm -rf "$STAGE"' EXIT

mkdir -p "$OUT_DIR" "$STAGE/icons"
cp manifest.json "$STAGE/"
cp -R _locales src "$STAGE/"
cp icons/*.png "$STAGE/icons/"
find "$STAGE" \( -name '.DS_Store' -o -name 'Thumbs.db' \) -delete

rm -f "$ZIP"
(cd "$STAGE" && zip -qrX "$ZIP" . -x '.*')

COUNT="$(unzip -Z1 "$ZIP" | grep -vc '/$')"
SIZE="$(du -h "$ZIP" | cut -f1 | tr -d ' ')"
ok "已產生 ${ZIP#$ROOT/}（${COUNT} 個檔案，${SIZE}）"
