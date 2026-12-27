/**
 * Gắn / gỡ hook Claude Code cho Văn phòng PhongH (sửa D:\MCP GOOGLE\.claude\settings.json, có sao lưu).
 *
 *   node phongh-office/tools/gan-hook.cjs          → gắn hook (mặc định)
 *   node phongh-office/tools/gan-hook.cjs --xem    → xem trạng thái
 *   node phongh-office/tools/gan-hook.cjs --go     → gỡ hook
 *
 * Hook (đều chạy phongh-office/tools/hook-claude-code.mjs):
 *   PreToolUse   (matcher "*")                                          → hoạt động thật
 *   Notification (matcher "permission_prompt|idle_prompt|agent_needs_input") → "chờ bạn duyệt"
 *   Stop / SubagentStop (matcher "*")                                    → xong lượt + cộng token hôm nay
 */
const fs = require('fs');
const path = require('path');

const HERE = __dirname;
const PROJECT = path.resolve(HERE, '..', '..', '..', '..'); // D:\MCP GOOGLE
const SETTINGS = path.join(PROJECT, '.claude', 'settings.json');
const BACKUP = SETTINGS + '.bak-phongh';
const HOOK_JS = path.join(HERE, 'hook-claude-code.mjs').replace(/\\/g, '/');
const LENH = `node "${HOOK_JS}"`;
const SU_KIEN = [
  { ev: 'PreToolUse', matcher: '*' },
  { ev: 'Notification', matcher: 'permission_prompt|idle_prompt|agent_needs_input' },
  { ev: 'Stop', matcher: '*' },
  { ev: 'SubagentStop', matcher: '*' },
];

function doc() {
  try { return JSON.parse(fs.readFileSync(SETTINGS, 'utf8')); }
  catch (e) { console.error('Không đọc được ' + SETTINGS + ': ' + e.message); process.exit(1); }
}
function coHook(s, ev) {
  return !!(s.hooks && Array.isArray(s.hooks[ev]) && s.hooks[ev].some((m) => (m.hooks || []).some((h) => h.command === LENH)));
}
function ghi(s) {
  if (!fs.existsSync(BACKUP)) fs.copyFileSync(SETTINGS, BACKUP);
  fs.writeFileSync(SETTINGS, JSON.stringify(s, null, 2) + '\n', 'utf8');
}

const che = process.argv.includes('--go') ? 'go' : process.argv.includes('--xem') ? 'xem' : 'gan';
const s = doc();
if (che === 'xem') {
  console.log('settings: ' + SETTINGS);
  for (const { ev } of SU_KIEN) console.log('hook ' + ev + ': ' + (coHook(s, ev) ? 'ĐÃ GẮN' : 'chưa gắn') + ' — ' + LENH);
  process.exit(0);
}
if (che === 'go') {
  for (const { ev } of SU_KIEN) {
    if (s.hooks && Array.isArray(s.hooks[ev])) {
      s.hooks[ev] = s.hooks[ev].filter((m) => !(m.hooks || []).some((h) => h.command === LENH));
      if (!s.hooks[ev].length) delete s.hooks[ev];
    }
  }
  if (s.hooks && !Object.keys(s.hooks).length) delete s.hooks;
  ghi(s);
  console.log('Đã gỡ hook PhongH. Sao lưu trước khi sửa: ' + BACKUP);
  process.exit(0);
}
let them = 0;
s.hooks = s.hooks || {};
for (const { ev, matcher } of SU_KIEN) {
  if (coHook(s, ev)) continue;
  s.hooks[ev] = s.hooks[ev] || [];
  s.hooks[ev].push({ matcher, hooks: [{ type: 'command', command: LENH, timeout: 10 }] });
  them++;
}
if (!them) { console.log('Hook PhongH đã có sẵn trong ' + SETTINGS); process.exit(0); }
ghi(s);
console.log('Đã gắn ' + them + ' hook PhongH vào ' + SETTINGS);
console.log('Sao lưu bản cũ: ' + BACKUP);
console.log('Mở phiên Claude Code mới để hook có hiệu lực (PreToolUse cũ có thể chạy ngay).');
