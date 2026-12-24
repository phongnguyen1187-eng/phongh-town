/**
 * Thay khoi code giua hai moc trong index.html bang noi dung trong mot file.
 *   node tools/thay-khoi.cjs <file-noi-dung> <moc-dau> <moc-cuoi>
 */
const fs = require('fs');
const path = require('path');
const ROOT = __dirname.replace(/[\\/]tools$/, '');
const file = path.join(ROOT, 'index.html');

const [noiDung, mocDau, mocCuoi] = process.argv.slice(2);
if (!noiDung || !mocDau) {
  console.error('Thieu tham so'); process.exit(1);
}
let s = fs.readFileSync(file, 'utf8');
const i = s.indexOf(mocDau);
if (i < 0) { console.error('Khong tim thay moc: ' + mocDau); process.exit(1); }
const moi = fs.readFileSync(noiDung, 'utf8').replace(/\s+$/, '') + '\n\n';
if (!mocCuoi){
  // chi chen noi dung vao TRUOC moc
  s = s.slice(0, i) + moi + s.slice(i);
  fs.writeFileSync(file, s, 'utf8');
  console.log('OK: da chen ' + moi.length + ' ky tu truoc moc');
} else {
  const j = s.indexOf(mocCuoi);
  if (j < 0 || j <= i) { console.error('Khong tim thay moc cuoi: ' + mocCuoi); process.exit(1); }
  s = s.slice(0, i) + moi + s.slice(j);
  fs.writeFileSync(file, s, 'utf8');
  console.log('OK: da thay ' + (j - i) + ' ky tu bang ' + moi.length + ' ky tu moi');
}
