/**
 * Cập nhật 1 việc trong hàng đợi PhongH (dùng trong lệnh copy cho Claude Code).
 *
 *   node phongh-office/tools/cap-nhat-viec.cjs <id> <trangThai> ["ketQua"]
 *   trangThai: dang-lam | xong | loi | cho
 */
const fs = require('fs');
const path = require('path');

const DIR = path.resolve(__dirname, '..', 'du-lieu', 'viec');
const [id, tt, kq] = process.argv.slice(2);
const HOP = ['cho', 'dang-lam', 'xong', 'loi'];
if (!id || !HOP.includes(tt)) {
  console.error('Cach dung: node cap-nhat-viec.cjs <id> <dang-lam|xong|loi|cho> ["ketQua"]');
  process.exit(1);
}
const f = path.join(DIR, id + '.json');
if (!fs.existsSync(f)) { console.error('Khong co viec: ' + id); process.exit(1); }
const v = JSON.parse(fs.readFileSync(f, 'utf8'));
v.trangThai = tt;
if (kq !== undefined) v.ketQua = String(kq).slice(0, 2000);
v.capNhat = new Date().toISOString();
fs.writeFileSync(f, JSON.stringify(v, null, 1) + '\n', 'utf8');
console.log(`Viec ${id} -> ${tt}` + (kq ? ': ' + String(kq).slice(0, 120) : ''));
