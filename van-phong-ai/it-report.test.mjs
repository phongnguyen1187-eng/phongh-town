import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { nhanYeuCau, phanTich, lichSu } from './it-report.js';
const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
for (const ma of ['VP212', 'VP19MCT']) {
  const menu = html.split('id="goi-y-' + ma.toLowerCase() + '"')[1].split('</select>')[0];
  const options = [...menu.matchAll(/<option value="([^"]+)"/g)].map(m => nhanYeuCau(m[1]));
  assert.equal(new Set(options.map(o => o.skill)).size, 8);
  assert.ok(options.every(o => o.ma === ma));
}
const data = {mang:[{ma:'VP212',luc:'2026-01-01T01:00:00Z',trangThai:'ok',modem:{ok:true,congUp:3,congTong:4}}]};
const report = (ma, skill) => phanTich(data,ma,skill,Date.parse('2026-01-03T01:00:00Z')).join(' ');
assert.match(report('VP212','network-interface-health'),/24 giờ.*3\/4/);
assert.match(report('VP19MCT','network-interface-health'),/Không có bản ghi/);
assert.match(report('VP212','network-config-validation'),/Chưa có bản sao/);
assert.match(report('VP212','network-security'),/—/);
data.mang[0].trangThai = 'unavailable';
assert.match(report('VP212','it-kiem-soat'),/Chưa thể kết luận/);
const sample = (luc, states) => ({ma:'VP19MCT',luc,trangThai:'ok',ruijie:{ok:true,dsThietBi:states.map(([ten,trangThai])=>({ten,model:'sw',trangThai}))},dichVuChung:{website:{certHetHan:'2026-01-20T00:00:00Z'}}});
const rows = [
  sample('2026-01-01T18:00:00Z',[['a','online'],['b','offline'],['c','offline'],['c','offline']]),
  sample('2026-01-02T02:00:00Z',[['a','offline'],['b','online'],['c','online']])
];
const log = lichSu(rows,'VP19MCT',Date.parse('2026-01-03T00:00:00Z')).join(' ');
assert.match(log,/Ghép 2 .*Mới ngoại tuyến: 1 .*Kết nối lại: 1/);
assert.match(log,/⚠ .*17 ngày/);
assert.match(log,/09:00.*01:00/);
assert.match(lichSu(rows,'VP212')[0],/Chưa có/);
