/**
 * Gắn / gỡ hook Claude Code cho Văn phòng PhongH (sửa D:\MCP GOOGLE\.claude\settings.json, có sao lưu).
 *
 *   node phongh-office/tools/gan-hook.cjs          → gắn hook (mặc định)
 *   node phongh-office/tools/gan-hook.cjs --xem    → xem trạng thái
 *   node phongh-office/tools/gan-hook.cjs --go     → gỡ hook
 *
 * Hook: PreToolUse (matcher "*") → chạy phongh-office/tools/hook-claude-code.mjs
 * Cần khởi động lại Claude Code (hoặc mở phiên mới) để hook có hiệu lực.
 */
const fs = require('fs');
const path = require('path');

const HERE = __dirname;
const PROJECT = path.resolve(HERE, '..', '..', '..', '..'); // D:\MCP GOOGLE
const SETTINGS = path.join(PROJECT, '.claude', 'settings.json');
const BACKUP = SETTINGS + '.bak-phongh';
const HOOK_JS = path.join(HERE, 'hook-claude-code.mjs').replace(/\\/g, '/');
const LENH = `node "${HOOK_JS}"`;

function doc() {
  try { return JSON.parse(fs.readFileSync(SETTINGS, 'utf8')); }
  catch (e) { console.error('Không đọc được ' + SETTINGS + ': ' + e.message); process.exit(1); }
}
function coHook(s) {
  return !!(s.hooks && Array.isArray(s.hooks.PreToolUse) && s.hooks.PreToolUse.some((m) => (m.hooks || []).some((h) => h.command === LENH)));
}
function ghi(s) {
  if (!fs.existsSync(BACKUP)) fs.copyFileSync(SETTINGS, BACKUP);
  fs.writeFileSync(SETTINGS, JSON.stringify(s, null, 2) + '\n', 'utf8');
}

const che = process.argv.includes('--go') ? 'go' : process.argv.includes('--xem') ? 'xem' : 'gan';
const s = doc();
if (che === 'xem') {
  console.log('settings: ' + SETTINGS);
  console.log('hook PhongH: ' + (coHook(s) ? 'ĐÃ GẮN — ' + LENH : 'CHƯA GẮN'));
  process.exit(0);
}
if (che === 'go') {
  if (s.hooks && Array.isArray(s.hooks.PreToolUse)) {
    s.hooks.PreToolUse = s.hooks.PreToolUse.filter((m) => !(m.hooks || []).some((h) => h.command === LENH));
    if (!s.hooks.PreToolUse.length) delete s.hooks.PreToolUse;
    if (!Object.keys(s.hooks).length) delete s.hooks;
  }
  ghi(s);
  console.log('Đã gỡ hook PhongH. Sao lưu trước khi sửa: ' + BACKUP);
  process.exit(0);
}
if (coHook(s)) { console.log('Hook PhongH đã có sẵn trong ' + SETTINGS); process.exit(0); }
s.hooks = s.hooks || {};
s.hooks.PreToolUse = s.hooks.PreToolUse || [];
s.hooks.PreToolUse.push({ matcher: '*', hooks: [{ type: 'command', command: LENH, timeout: 10 }] });
ghi(s);
console.log('Đã gắn hook PhongH vào ' + SETTINGS);
console.log('Sao lưu bản cũ: ' + BACKUP);
console.log('Mở phiên Claude Code mới để hook có hiệu lực.');
