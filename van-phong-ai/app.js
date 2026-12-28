import { nhanYeuCau, phanTich, docLichSu } from './it-report.js';
/* AGENT HQ — giao diện + mô phỏng luồng giao việc */
import { $, cho, rand, ngan, esc, PHONG, DOI, DOI_MAP, layPhong, cuaPhong, duongPhong, viTriBan, diemDung, chonKichBan, DS_AUTO } from './cau-hinh.js';
import { khoiTaoCanh } from './canh.js';

const C = khoiTaoCanh();
const nv = C.nhan;

const S = {
  gio: 2 * 3600 + 59 * 60, // đồng hồ mô phỏng, bắt đầu 02:59:00
  homNay: 0, congCu: 0,
  nhiemVu: [], hoatDong: [],
  hangDoi: [], dangBan: false, auto: false, autoIdx: 0, cheDo: 'tu-dong',
};
/* Bộ đếm trên đầu trang: lưu vào localStorage để F5 không về 0; lần đầu chưa có số thì mốc từ dữ liệu dự án */
const KHOA_TK = 'agent-hq-thong-so';
const ngayVn = () => new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
const ngayVnCua = (iso) => { const d = new Date(iso); return isNaN(d) ? String(iso || '').slice(0, 10) : new Date(d.getTime() + 7 * 3600e3).toISOString().slice(0, 10); };
const gioVnCua = (iso) => { const d = new Date(iso); return isNaN(d) ? '—' : new Date(d.getTime() + 7 * 3600e3).toISOString().slice(11, 16); };
let TK_GOC = { ngay: ngayVn(), homNay: 0, xong: 0, congCu: 0, coDuLieu: false };
try {
  const j = JSON.parse(localStorage.getItem(KHOA_TK) || 'null');
  if (j && j.ngay === ngayVn()) TK_GOC = { ngay: j.ngay, homNay: j.homNay || 0, xong: j.xong || 0, congCu: j.congCu || 0, coDuLieu: true };
} catch { /* trình duyệt chặn localStorage */ }
function docThongSo() {
  const ngay = ngayVn();
  const goc = TK_GOC.ngay === ngay ? TK_GOC : { homNay: 0, xong: 0, congCu: 0, coDuLieu: false };
  return { ngay, coDuLieu: goc.coDuLieu, homNay: goc.homNay + S.nhiemVu.length, xong: goc.xong + S.nhiemVu.filter((r) => r.tt === 'xong').length, congCu: goc.congCu + S.congCu };
}
function luuThongSo() {
  try {
    const t = docThongSo();
    if (t.coDuLieu || t.homNay || t.xong || t.congCu) localStorage.setItem(KHOA_TK, JSON.stringify({ ngay: t.ngay, homNay: t.homNay, xong: t.xong, congCu: t.congCu, coDuLieu: true }));
  } catch { /* bỏ qua */ }
}
function mocTuDuAn() {
  if (!duAn) return;
  if (docThongSo().coDuLieu) return; // đã có số lưu của hôm nay
  TK_GOC = { ngay: ngayVn(), homNay: duAn.soViecHomNay || 0, xong: (duAn.viec || []).filter((v) => v.cot === 'xong').length, congCu: 0, coDuLieu: true };
  luuThongSo();
  capNhatThongSo();
}
const ui = { dn: $('dn-ds'), nv: $('nv-ds'), hd: $('hd-ds') };

/* ---------- đồng hồ mô phỏng ---------- */
const hai = (n) => String(n).padStart(2, '0');
function gioStr() {
  const h = Math.floor(S.gio / 3600) % 24, m = Math.floor(S.gio / 60) % 60, s = S.gio % 60;
  return `${hai(h)}:${hai(m)}:${hai(s)}`;
}

/* ---------- thẻ đội ngũ (trái) ---------- */
function taoTheDoiNgu() {
  for (const d of DOI) {
    const a = nv[d.id];
    const the = document.createElement('div');
    the.className = 'the-agent'; the.style.setProperty('--mau', d.mauCss);
    the.innerHTML = `<div class="hang1"><span class="ten"><span class="cham"></span>${esc(d.ten)}</span><span class="nhan">CHỜ VIỆC</span></div><div class="viec">Chưa có việc</div><div class="phu">—</div>`;
    ui.dn.appendChild(the);
    a.the = the;
    a.elNhan = the.querySelector('.nhan'); a.elViec = the.querySelector('.viec'); a.elPhu = the.querySelector('.phu');
    a.viec = 'Chưa có việc'; a.phu = '—';
  }
}
const NHAN_TRANG = { cho: 'CHỜ VIỆC', 'dang-lam': 'ĐANG LÀM', xong: 'ĐÃ XONG' };
function phuDong(a) {
  if (a.trangThai !== 'dang-lam') return a.phu || '—';
  const giay = Math.max(0, Math.round((performance.now() - a.batDauViec) / 1000));
  const tenCongCu = a.congCuCuoi && !/^\d/.test(a.congCuCuoi) ? a.congCuCuoi : '';
  const so = a.soCongCu ? `${a.soCongCu} công cụ` : '0 công cụ';
  return `${giay}s · ${so}` + (tenCongCu ? ' · ' + tenCongCu : '');
}
function datThe(a, tt, viec, phu = '') {
  if (tt === 'dang-lam' && a.trangThai !== 'dang-lam') { a.batDauViec = performance.now(); a.soCongCu = 0; a.congCuCuoi = ''; }
  a.trangThai = tt; a.viec = viec; a.phu = phu;
  a.the.className = 'the-agent' + (tt === 'dang-lam' ? ' dang-lam' : tt === 'xong' ? ' xong' : '');
  a.elNhan.textContent = NHAN_TRANG[tt];
  a.elViec.textContent = viec;
  a.elPhu.textContent = phuDong(a);
  capNhatThongSo();
}
function capNhatThongSo() {
  const ds = Object.values(nv);
  const dangLam = ds.filter((a) => a.trangThai === 'dang-lam').length;
  const t = docThongSo();
  $('ts-danglam').textContent = dangLam;
  $('ts-homnay').textContent = t.homNay;
  $('ts-xong').textContent = t.xong;
  $('ts-congcu').textContent = t.congCu;
  $('dn-dem').textContent = dangLam + ' đang làm / ' + ds.length;
  luuThongSo();
}

/* ---------- bảng Hoạt động trực tiếp ---------- */
function themLog(ten, noiDung, mau) {
  const gio = gioStr();
  S.hoatDong.unshift({ gio, ten, noiDung });
  if (S.hoatDong.length > 40) S.hoatDong.pop();
  const d = document.createElement('div'); d.className = 'hd';
  d.innerHTML = `<span class="t">${gio}</span><span class="ai"${mau ? ` style="color:${mau}"` : ''}>[${esc(ten)}]</span><span class="n">${esc(noiDung)}</span>`;
  ui.hd.prepend(d);
  while (ui.hd.children.length > 40) ui.hd.lastChild.remove();
  $('hd-dem').textContent = S.hoatDong.length;
}

/* ---------- bảng Nhiệm vụ đã giao ---------- */
function veViec() {
  const now = performance.now();
  ui.nv.innerHTML = S.nhiemVu.slice(-9).map((r) => {
    const d = DOI_MAP[r.phong] || { ten: r.phong, mauCss: '#888' };
    const giay = Math.max(0, Math.round((now - r.t0) / 1000));
    return `<div class="nv ${r.tt}"><span class="mau" style="background:${d.mauCss}"></span><span class="ai">${esc(d.ten)}</span><span class="noi">${esc(r.ten)}</span>${r.tt === 'dang-lam' ? `<span class="giay">${giay}s</span>` : ''}<span class="trang">${r.tt === 'xong' ? 'XONG' : 'ĐANG LÀM'}</span></div>`;
  }).join('');
  $('nv-dem').textContent = S.nhiemVu.length ? S.nhiemVu.length + ' việc' : '';
  capNhatThongSo();
}
function danhDauXong(phong) {
  for (let i = S.nhiemVu.length - 1; i >= 0; i--) {
    if (S.nhiemVu[i].phong === phong && S.nhiemVu[i].tt === 'dang-lam') { S.nhiemVu[i].tt = 'xong'; break; }
  }
  capNhatThongSo();
}

/* ---------- phụ đề + thông báo ---------- */
let phuDeHen = null;
function datPhuDe(text, ms = 3400) {
  const el = $('phu-de'); clearTimeout(phuDeHen);
  if (!text) { el.classList.remove('hien'); return; }
  el.textContent = text; el.classList.add('hien');
  if (ms) phuDeHen = setTimeout(() => el.classList.remove('hien'), ms);
}
function hienThongBao(html, ms = 3000) {
  const tb = $('thong-bao'); tb.innerHTML = html; tb.style.pointerEvents = 'none'; tb.classList.add('hien');
  clearTimeout(hienThongBao.hen);
  if (ms) hienThongBao.hen = setTimeout(() => tb.classList.remove('hien'), ms);
}

/* ---------- Chính (người đưa thư) đi giữa các phòng ---------- */
function diChinh(phongDich, pill, viec = null) {
  return new Promise((res) => {
    const a = nv['chinh'], pD = layPhong(phongDich), pts = [];
    let zDuong;
    if (a.trongPhong) {
      const pA = layPhong(a.trongPhong);
      zDuong = duongPhong(pA);
      pts.push({ x: pA.x, z: cuaPhong(pA).z });
      pts.push({ x: pA.x, z: zDuong });
    } else {
      zDuong = a.trenDuong;
      pts.push({ x: a.g.position.x, z: zDuong });
    }
    const zD = duongPhong(pD);
    if (zDuong !== zD) { pts.push({ x: 0, z: zDuong }); pts.push({ x: 0, z: zD }); }
    pts.push({ x: pD.x, z: zD });
    const d = diemDung(pD);
    pts.push({ x: d.x, z: d.z });
    const loc = []; let cx = a.g.position.x, cz = a.g.position.z;
    for (const q of pts) { if (Math.hypot(q.x - cx, q.z - cz) > 0.25) { loc.push(q); cx = q.x; cz = q.z; } }
    let quang = 0, px = a.g.position.x, pz = a.g.position.z;
    for (const q of loc) { quang += Math.hypot(q.x - px, q.z - pz); px = q.x; pz = q.z; }
    if (pill) C.datBong(a, pill, (quang / a.tocDo) * 1000 + 900, 'hong');
    if (viec) datThe(a, 'dang-lam', viec, '');
    a.trongPhong = null; a.trenDuong = zDuong;
    C.diTheo(a, loc, () => { a.trongPhong = phongDich; a.trenDuong = zD; res(); });
  });
}
function veBan(a) {
  return new Promise((res) => {
    const d = viTriBan(layPhong(a.phong));
    if (Math.hypot(a.g.position.x - d.x, a.g.position.z - d.z) < 0.1) { a.oBan = true; return res(); }
    C.diTheo(a, [d], () => { a.oBan = true; res(); });
  });
}

/* ---------- chế độ "Duyệt tay": dừng trước bước đăng ---------- */
async function choDuyet(a) {
  C.datBong(a, 'Chờ người duyệt', 5000);
  themLog(a.ten, 'Chờ duyệt — chưa đăng gì lên fanpage', a.mauCss);
  a.congCuCuoi = 'Chờ duyệt';
  const tb = $('thong-bao');
  tb.innerHTML = `<b>⏸ CHỜ DUYỆT</b>Phòng Đăng Facebook sẵn sàng đăng bài.<br><button id="nut-duyet" style="margin-top:10px;padding:7px 16px;border-radius:9px;border:1px solid #4ade80;background:#123020;color:#4ade80;font:inherit;cursor:pointer">Duyệt — cho đăng</button>`;
  clearTimeout(hienThongBao.hen); tb.style.pointerEvents = 'auto'; tb.classList.add('hien');
  await new Promise((res) => { $('nut-duyet').onclick = () => { tb.classList.remove('hien'); tb.style.pointerEvents = 'none'; res(); }; });
  a.congCuCuoi = '';
}

/* ---------- một phòng làm việc ---------- */
async function chayPhong(v) {
  const a = nv[v.phong], p = layPhong(v.phong);
  await veBan(a);
  datThe(a, 'dang-lam', v.ten, '');
  C.batPhong(p.id, true);
  for (const [congCu, chiTiet] of v.buoc) {
    if (S.cheDo === 'duyet-tay' && congCu === 'Bash' && /publish/.test(chiTiet)) await choDuyet(a);
    a.soCongCu++; a.congCuCuoi = congCu;
    C.datBong(a, congCu + ' · ' + chiTiet, 2300);
    themLog(a.ten, congCu + ' · ' + chiTiet, a.mauCss);
    S.congCu++; capNhatThongSo();
    await cho(1900 + Math.random() * 600);
  }
  C.datBong(a, '✓ Xong việc', 2200);
  themLog(a.ten, '✓ Xong việc', a.mauCss);
  C.batPhong(p.id, false);
  datThe(a, 'xong', 'Xong: ' + v.ten, '✓ Xong việc');
  danhDauXong(v.phong);
  veViec();
  await cho(600);
}

/* ---------- một việc từ đầu đến cuối ---------- */
async function batDau(text) {
  const aGd = nv['giam-doc'], aChinh = nv['chinh'], aDp = nv['dieu-phoi'];
  const kb = chonKichBan(text);
  S.homNay++;
  await veBan(aGd);
  S.nhiemVu.push({ phong: 'giam-doc', ten: 'Giao: ' + ngan(text, 32), tt: 'dang-lam', t0: performance.now() });
  datThe(aGd, 'dang-lam', 'Giao: ' + ngan(text, 36), '');
  aGd.congCuCuoi = 'Giao việc';
  C.datBong(aGd, 'Giao: ' + ngan(text, 30), 3400);
  themLog('Giám đốc', 'Giao việc: ' + text, aGd.mauCss);
  datPhuDe('Giao việc → cả đội đứng dậy.');
  veViec();
  await cho(1100);

  datThe(aChinh, 'dang-lam', 'Nhận yêu cầu: ' + ngan(text, 28), '');
  aChinh.congCuCuoi = 'Glob · yêu cầu';
  datPhuDe('Agent Chính đi ngay tới.');
  await diChinh('giam-doc', 'Chính → Phòng Giám đốc');
  C.datBong(aChinh, 'Nhận yêu cầu', 1500);
  await cho(600);
  await diChinh('dieu-phoi', 'Chính → Phòng Điều phối');

  datPhuDe('Rồi giao cho Điều phối,');
  await veBan(aDp);
  datThe(aDp, 'dang-lam', 'Đọc yêu cầu: ' + ngan(text, 30), '');
  aDp.congCuCuoi = 'Read · yêu cầu'; aDp.soCongCu = 1;
  C.datBong(aDp, 'Read · yêu cầu', 2300);
  themLog('Điều phối', 'Read · yêu cầu', aDp.mauCss);
  S.congCu++;
  S.nhiemVu.push({ phong: 'dieu-phoi', ten: 'Điều phối: ' + ngan(text, 32), tt: 'dang-lam', t0: performance.now() });
  veViec();
  await cho(2300);

  datThe(aDp, 'dang-lam', 'Chia việc cho ' + kb.viec.length + ' phòng', '');
  aDp.congCuCuoi = 'Giao việc · ' + kb.viec.length + ' phòng';
  C.datBong(aDp, 'Chia việc cho ' + kb.viec.length + ' phòng', 2300);
  datPhuDe('Điều phối chia việc — chia nhỏ cho từng phòng.');
  themLog('Điều phối', 'Chia việc cho ' + kb.viec.length + ' phòng', aDp.mauCss);
  for (const v of kb.viec) {
    S.nhiemVu.push({ phong: v.phong, ten: v.ten, tt: 'dang-lam', t0: performance.now() });
    datThe(nv[v.phong], 'dang-lam', 'Nhận việc: ' + v.ten, '');
  }
  veViec();
  await cho(600);

  datPhuDe('Bảng giám sát · trực tiếp — Màn hình sáng lên.');
  await Promise.all(kb.viec.map((v) => chayPhong(v)));

  datThe(aDp, 'dang-lam', 'Tổng hợp: ' + kb.dauRa, '');
  aDp.congCuCuoi = 'Write · ' + kb.dauRa;
  C.datBong(aDp, 'Gom kết quả', 2300);
  themLog('Điều phối', 'Gom kết quả · ' + kb.dauRa, aDp.mauCss);
  datPhuDe('Xong việc, cả đội gập máy.');
  await cho(1500);

  datThe(aChinh, 'dang-lam', 'Mang báo cáo về Giám đốc', '');
  aChinh.congCuCuoi = 'Báo cáo · ' + kb.dauRa;
  await diChinh('giam-doc', 'Báo cáo ngược lên');
  datPhuDe('Chính mang về báo cáo giám đốc.');
  C.datBong(aGd, '✓ Nhận báo cáo: ' + kb.dauRa, 3200);
  themLog('Giám đốc', '✓ Nhận báo cáo: ' + kb.dauRa, aGd.mauCss);
  datThe(aGd, 'xong', 'Đã nhận: ' + kb.dauRa, '✓ Hoàn thành');
  aGd.congCuCuoi = ''; aGd.soCongCu = 0;
  danhDauXong('dieu-phoi'); danhDauXong('giam-doc');
  datThe(aDp, 'xong', 'Đã giao: ' + kb.dauRa, '✓ Xong việc');
  datThe(aChinh, 'xong', 'Đã trình báo cáo', '✓ Xong việc');
  veViec();
  hienThongBao(`<b>📄 ${esc(kb.dauRa)}</b>Báo cáo đã được trình lên Giám đốc`, 3000);
  if (location.port !== '4317' && /^IT_KIEM_TRA_/i.test(kb.dauRa)) setTimeout(() => moBaoCaoIt(kb.dauRa), 900);
  datPhuDe('Việc này xong.');
  await cho(1500);
}

/* ---------- hàng đợi + chạy thử ---------- */
async function chayHangDoi() {
  if (S.dangBan) return;
  let text = S.hangDoi.shift();
  if (!text && S.auto) {
    text = DS_AUTO[S.autoIdx % DS_AUTO.length]; S.autoIdx++;
    $('o-nhap').value = text;
    if (S.autoIdx > 1) { datPhuDe(`Việc #${S.autoIdx} tới`); await cho(900); }
    datPhuDe('Tôi gõ một yêu cầu.');
    await cho(800);
  }
  if (!text) return;
  S.dangBan = true;
  try { await batDau(text); } catch (e) { $('loi').textContent = 'LOI: ' + e.message; }
  S.dangBan = false;
  if (S.auto) { await cho(1300); chayHangDoi(); }
  else setTimeout(() => { if (!S.dangBan && !S.hangDoi.length && !S.auto) datLaiCho(); }, 8000);
}
function datLaiCho() {
  for (const a of Object.values(nv)) if (a.trangThai !== 'cho') datThe(a, 'cho', 'Chưa có việc', '—');
  for (const p of PHONG) C.batPhong(p.id, false);
  veViec();
}
let luotIt = 0;
async function xemNhanhIt({ma, skill}) {
  const id = ++luotIt;
  const dialog = $('it-nhanh');
  $('it-ten').textContent = ma + ' · ' + skill;
  $('it-noi').textContent = 'Đang đọc bản ghi…';
  dialog.showModal();
  $('it-doc').onclick = () => xemNhanhIt({ma, skill});
  try {
    let lines;
    if (skill === 'Lịch sử mạng và website') lines = await docLichSu(ma);
    else {
      const url = location.port === '4317' ? './api/it-mang' : './du-lieu-tinh/it-mang.json';
      const res = await fetch(url, {cache:'no-store'});
      if (!res.ok) throw Error();
      lines = phanTich(await res.json(), ma, skill);
    }
    if (id !== luotIt) return;
    $('it-noi').replaceChildren(...lines.map(line => {
      const p = document.createElement('p');
      p.textContent = line;
      return p;
    }));
  } catch {
    if (id === luotIt) $('it-noi').textContent = 'Không đọc được bản ghi. Hãy thử tải lại.';
  }
}
function gui(text) {
  text = String(text || '').trim();
  if (!text) return;
  if (S.auto) batAuto(false);
  S.hangDoi.push(text);
  $('o-nhap').value = '';
  chayHangDoi();
}
function datNutAuto() {
  const b = $('nut-chaythu');
  b.classList.toggle('bat', S.auto);
  b.textContent = S.auto ? '⏹ Dừng chạy thử' : '▶ Chạy thử';
}
function batAuto(on) {
  S.auto = on; datNutAuto();
  if (on) chayHangDoi(); else datPhuDe('');
}

/* ---------- lúc rảnh: đi lại, gõ phím, nghỉ ---------- */
const diTu = ['giam-doc', 'dieu-phoi', 'sanh'];
function nguoiRong(a, now) {
  if (a.trangThai !== 'cho' || a.duong.length || now < a.henIdle) return;
  if (a.id === 'chinh') {
    const phong = diTu[Math.floor(Math.random() * diTu.length)];
    a.henIdle = now + 30000;
    diChinh(phong, null).then(() => { a.henIdle = performance.now() + rand(4000, 8000); });
    return;
  }
  const p = layPhong(a.phong);
  if (!p || !p.agent) return;
  if (a.oBan) {
    const x = p.x + rand(-4.0, 4.0), z = p.z + rand(-2.5, -0.9);
    a.oBan = false; a.henIdle = now + 30000;
    C.diTheo(a, [{ x, z }], () => { a.henIdle = performance.now() + rand(1200, 3200); });
  } else {
    a.henIdle = now + 30000;
    C.diTheo(a, [viTriBan(p)], () => { a.oBan = true; a.henIdle = performance.now() + rand(4000, 9000); });
  }
}

/* ---------- nối nút bấm ---------- */
$('nut-gui').onclick = () => gui($('o-nhap').value);
$('o-nhap').addEventListener('keydown', (e) => { if (e.key === 'Enter') gui($('o-nhap').value); });
$('kieu-chay').onchange = (e) => { S.cheDo = e.target.value; };
document.querySelectorAll('#goi-y button').forEach((b) => { b.onclick = () => gui(b.dataset.vd); });
document.querySelectorAll('#goi-y select').forEach((s) => {
  s.onchange = () => {
    const v = s.value; if (!v) return; s.value = '';
    const it = nhanYeuCau(v);
    if (it && it.skill === 'Lịch sử mạng và website') return xemNhanhIt(it);
    gui(v);
  };
});
$('nut-toancanh').onclick = () => C.datLaiToanCanh();
$('nut-chaythu').onclick = () => batAuto(!S.auto);

/* ---------- quay màn hình (chọn tab này khi trình duyệt hỏi) ---------- */
let rec = null, recStream = null;
$('nut-quay').onclick = async () => {
  if (rec) { rec.stop(); return; }
  try {
    recStream = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 30 }, audio: false });
  } catch (e) { $('loi').textContent = 'Không quay được màn hình: ' + e.message; return; }
  const mime = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find((m) => MediaRecorder.isTypeSupported(m));
  rec = new MediaRecorder(recStream, { mimeType: mime, videoBitsPerSecond: 6_000_000 });
  const chunks = [];
  rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
  rec.onstop = () => {
    const blob = new Blob(chunks, { type: 'video/webm' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'van-phong-24-7.webm'; a.click();
    recStream.getTracks().forEach((t) => t.stop()); recStream = null; rec = null;
    document.body.classList.remove('dang-quay');
    $('nut-quay').textContent = '⏺ Quay màn hình'; $('nut-quay').classList.remove('quay');
    if (S.auto) batAuto(false);
  };
  rec.start(1000);
  document.body.classList.add('dang-quay');
  $('nut-quay').textContent = '⏹ Dừng quay'; $('nut-quay').classList.add('quay');
  if (!S.auto) batAuto(true);
};

/* ---------- sự kiện hook Claude Code (nếu có server.mjs) ---------- */
let hookTong = 0, hookTat = false;
async function pollHook() {
  if (hookTat) return;
  try {
    const r = await fetch('./api/su-kien?since=' + hookTong, { cache: 'no-store' });
    if (!r.ok) { hookTat = true; return; } // không có server (GitHub Pages) → thôi
    const j = await r.json();
    if (!Array.isArray(j.suKien)) { hookTat = true; return; }
    if (hookTong === 0) { hookTong = j.tong || 0; return; }
    hookTong = j.tong || hookTong;
    for (const ev of j.suKien) themLog(ev.ten || 'Claude', (ev.congCu ? ev.congCu + ' · ' : '') + (ev.chiTiet || ev.loai || ''), '#ffc857');
  } catch (e) { hookTat = true; }
}
if (location.port === '4317') setInterval(pollHook, 2500); // chỉ khi chạy server cục bộ (GitHub Pages không có /api)

/* ---------- bảng DỰ ÁN: đọc file thật trong marketing-ai-agent (cần server cục bộ) ---------- */
let duAn = null;
let itSoLieu = null;
let itMang = null;
const itBadgeText = (it) => (!it ? '' : `${it.suKienMang} sự kiện mạng · ${it.suKien7Ngay} trong 7 ngày`);
const soViecCot = (cot) => (duAn ? duAn.viec.filter((v) => v.cot === cot).length : 0);

function veBangPhong() {
  if (duAn && duAn.it) itSoLieu = duAn.it;
  if (!duAn) return;
  const d = duAn, kpi = d.kpi;
  const dem = (loai) => d.taiLieu.filter((t) => t.loai === loai).length;
  const fan = kpi && kpi.fanpage ? kpi.fanpage.fan ?? 0 : null;
  const tong = kpi ? kpi.tong : null;
  const bang = {
    'nghien-cuu': `${dem('nghien-cuu')} tài liệu`,
    'viet-bai': `${dem('bai-viet')} bài · ${dem('ghi-chu')} ghi chú`,
    'kiem-duyet': `${dem('kiem-duyet')} kiểm duyệt`,
    'dang-facebook': `${dem('dang-bai')} bài đăng` + (fan !== null ? ` · ${fan} fan` : ''),
    'do-so-lieu': tong ? `${tong.bai} bài · ${tong.camXuc + tong.binhLuan + tong.chiaSe} tương tác` : `${dem('bao-cao')} báo cáo`,
    'tra-loi-comment': `${kpi && kpi.binhLuanMoi ? kpi.binhLuanMoi.length : 0} bình luận`,
    'it': itBadgeText(d.it) || 'chưa có dữ liệu',
  };
  for (const [id, text] of Object.entries(bang)) C.datBangPhong(id, text);
}

async function taiDuAn() {
  const url = location.port === '4317' ? './api/du-an' : './du-lieu-tinh/du-an.json';
  try {
    const r = await fetch(url, { cache: 'no-store' });
    if (!r.ok) return;
    duAn = await r.json();
    await Promise.all([taiSoLieuTuan(), taiKetNoiNhe(), taiItMang()]);
    mocTuDuAn();
    veBangPhong();
    if ($('du-an').classList.contains('hien')) veDuAn();
  } catch (e) { /* bỏ qua */ }
}

function buocTiepTheo() {
  const co = (loai) => duAn.taiLieu.some((t) => t.loai === loai);
  if (!co('bai-viet') && !co('ghi-chu')) return 'Chưa có bài viết — giao phòng Viết bài soạn bài đầu tiên (ô Giao việc bên dưới, hoặc nhờ Claude Code chạy phòng Viết bài).';
  if (!co('bai-viet')) return 'Có ghi chú chờ viết — chạy phòng Viết bài.';
  if (!co('kiem-duyet')) return 'Bài nháp đã có — chạy phòng Kiểm duyệt (7 điểm).';
  if (soViecCot('cho-dang')) return 'Có bài đã PASS — sang phòng Đăng Facebook đăng bài (cần bạn nói "gửi").';
  if (duAn.kpi) return 'Đã đăng — đo lại số liệu sau 24 giờ: node tools\\facebook-poster\\keo-du-lieu.mjs';
  return 'Kéo số liệu fanpage: node tools\\facebook-poster\\keo-du-lieu.mjs';
}
const loaiTen = { 'nghien-cuu': 'Nghiên cứu', 'ghi-chu': 'Ghi chú', 'bai-viet': 'Bài viết', 'kiem-duyet': 'Kiểm duyệt', 'dang-bai': 'Đăng bài', 'tra-loi-comment': 'Trả lời comment', 'bao-cao': 'Báo cáo' };

function veDuAn() {
  const d = duAn; if (!d) return;
  const kpi = d.kpi, fan = kpi && kpi.fanpage ? kpi.fanpage : null, tong = kpi ? kpi.tong : null;
  const tile = (so, nhan) => `<div class="o"><b>${so}</b><span>${esc(nhan)}</span></div>`;
  $('da-ten').textContent = d.duAn.ten + (fan ? ' · ' + fan.ten : '');
  $('da-phu').textContent = `${d.duAn.trangThai} · hôm nay ${d.ngay} · ${d.taiLieu.length} tài liệu · cập nhật ${String(d.luc).slice(11, 16)} UTC`;
  const canLam = soViecCot('cho') + soViecCot('dang-lam');

  // Tổng quan
  const gan = d.viec.slice(0, 7).map((v) => `<div class="da-dong"><span class="cham" style="background:${(DOI_MAP[v.phong] || {}).mauCss || '#888'}"></span><span class="ten">${esc(v.ten)}</span><span class="ngay">${esc(v.ngay || '')}</span></div>`).join('')
    || '<div class="da-giua">Chưa có việc nào. Các việc hiện ra từ file thật trong research/, content/, reports/.</div>';
  const hd = S.hoatDong.slice(0, 6).map((l) => `<div class="da-dong"><span class="cham" style="background:#ffc857"></span><span class="ten">[${esc(l.ten)}] ${esc(l.noiDung)}</span><span class="ngay">${esc(l.gio)}</span></div>`).join('');
  const it = d.it;
  const khoiIt = it ? `<div class="da-khung" style="margin-bottom:12px"><h5>PHÒNG IT · HẠ TẦNG &amp; THIẾT BỊ</h5><div class="da-o" style="grid-template-columns:repeat(3,1fr);margin-bottom:8px">${tile(it.suKienMang, 'SỰ KIỆN MẠNG')}${tile(it.suKien7Ngay, '7 NGÀY QUA')}${tile(it.canhBao7Ngay, 'CẢNH BÁO 7 NGÀY')}</div><div class="da-giua">Sự kiện cuối: ${esc(it.luc ? String(it.luc).slice(0, 10) : '—')} · Nguồn: shared/database.json (network-monitor) · đọc lúc ${esc(String(d.luc).slice(11, 16))} UTC</div></div>` : '';
  $('da-tongquan').innerHTML =
    `<div class="da-o">${tile(fan ? fan.fan ?? 0 : '—', 'FAN TRANG')}${tile(tong ? tong.bai : '—', 'BÀI ĐĂNG')}${tile(tong ? tong.camXuc : '—', 'CẢM XÚC')}${tile(tong ? tong.binhLuan : '—', 'BÌNH LUẬN')}${tile(d.soViecHomNay, 'VIỆC HÔM NAY')}${tile(canLam, 'CẦN LÀM')}</div>` +
    khoiIt +
    `<div class="da-hai"><div class="da-khung"><h5>VIỆC GẦN ĐÂY</h5>${gan}</div><div class="da-khung"><h5>BƯỚC TIẾP THEO</h5><div class="da-giua">${esc(buocTiepTheo())}</div>${hd ? `<h5 style="margin-top:12px">HOẠT ĐỘNG THẬT (HOOK)</h5>${hd}` : ''}</div></div>`;

  // Kanban
  const cot = [['cho', 'CẦN LÀM'], ['dang-lam', 'ĐANG LÀM'], ['cho-dang', 'CHỜ ĐĂNG'], ['xong', 'ĐÃ XONG']];
  $('da-kanban').innerHTML = `<div class="da-kb">${cot.map(([id, ten]) => {
    const ds = d.viec.filter((v) => v.cot === id);
    return `<div class="da-cot" data-cot="${id}"><h5><span>${ten}</span><span>${ds.length}</span></h5>${ds.slice(0, 14).map((v) => {
      const m = (DOI_MAP[v.phong] || {}).mauCss || '#888';
      return `<div class="da-the" style="--mau:${m}">${esc(v.ten)}<div class="meta"><span>${esc((DOI_MAP[v.phong] || { ten: v.phong }).ten)}</span><span>${esc(v.ngay || '')}</span></div></div>`;
    }).join('') || '<div class="da-giua">—</div>'}</div>`;
  }).join('')}</div>`;

  // Số liệu
  let sl;
  if (!kpi) sl = '<div class="da-giua">Chưa có số liệu. Chạy:<br><code>node tools\\facebook-poster\\keo-du-lieu.mjs</code><br>để kéo số liệu thật từ Graph API (dùng Page Access Token trong secrets/).</div>';
  else {
    const maxTd = Math.max(1, ...kpi.posts.map((p) => p.camXuc + p.binhLuan + p.chiaSe));
    sl = `<div class="da-o">${tile(fan.fan ?? 0, 'LƯỢT THÍCH TRANG')}${tile(fan.nguoiTheoDoi ?? 0, 'NGƯỜI THEO DÕI')}${tile(tong.bai, 'BÀI ĐĂNG')}${tile(tong.camXuc, 'CẢM XÚC')}${tile(tong.binhLuan, 'BÌNH LUẬN')}${tile(tong.chiaSe, 'CHIA SẺ')}</div>`;
    sl += `<div class="da-khung" style="margin-bottom:10px"><h5>NGUỒN</h5><div class="da-giua">${esc(fan.ten)} · kéo lúc ${esc(kpi.luc || '')} · file reports/${esc(kpi._file || '')}</div></div>`;
    if (kpi.posts.length) sl += `<div class="da-khung"><h5>BÀI ĐĂNG (${kpi.posts.length})</h5>${kpi.posts.map((p) => `<div class="da-dong" style="display:block"><div class="ten">${esc(p.noiDung || '(không có chữ)')}</div><div class="ngay">${esc(p.thoiGian)} · ${p.camXuc} cảm xúc · ${p.binhLuan} bình luận · ${p.chiaSe} chia sẻ</div><div class="da-vach" style="width:${Math.max(4, Math.round(((p.camXuc + p.binhLuan + p.chiaSe) / maxTd) * 100))}%"></div></div>`).join('')}</div>`;
    else sl += '<div class="da-giua">Trang chưa có bài đăng nào.</div>';
    if (kpi.binhLuanMoi && kpi.binhLuanMoi.length) sl += `<div class="da-khung" style="margin-top:10px"><h5>BÌNH LUẬN MỚI (${kpi.binhLuanMoi.length})</h5>${kpi.binhLuanMoi.map((b) => `<div class="da-dong"><span class="cham" style="background:#35e0ff"></span><span class="ten"><b>${esc(b.ten)}</b>: ${esc(b.noiDung)}</span><span class="ngay">${esc((b.thoiGian || '').slice(0, 10))}</span></div>`).join('')}</div>`;
  }
  $('da-soliu').innerHTML = sl;

  // Tài liệu (bấm vào dòng để đọc nội dung file thật)
  $('da-tailieu').innerHTML = `<table class="da-bang"><thead><tr><th>FILE</th><th>LOẠI</th><th>KB</th><th>NGÀY</th><th>GIỜ (VN)</th></tr></thead><tbody>${d.taiLieu.map((t) => `<tr class="da-mo" data-file="${esc(t.duongDan)}"><td>${esc(t.duongDan)}</td><td>${esc(loaiTen[t.loai] || t.loai)}</td><td>${t.kb}</td><td>${esc(ngayVnCua(t.luc))}</td><td>${esc(gioVnCua(t.luc))}</td></tr>`).join('') || '<tr><td colspan="5" class="da-giua">Chưa có tài liệu.</td></tr>'}</tbody></table><div id="da-xem"></div>`;

  veHieuQua();
  veItMang();
}

/* ---------- tab MẠNG IT: số liệu kiểm tra theo từng điểm mạng (VP212, VP19MCT…) ---------- */
async function taiItMang() {
  const url = location.port === '4317' ? './api/it-mang' : './du-lieu-tinh/it-mang.json';
  try { itMang = await (await fetch(url, { cache: 'no-store' })).json(); } catch { itMang = null; }
}

function veItMang() {
  const el = $('da-mang'); if (!el) return;
  const d = itMang;
  if (!d || !(d.mang || []).length) { el.innerHTML = '<div class="da-giua">Chưa có số liệu mạng. Chạy: <code>node tools\\it-kiem-soat-mang.mjs</code></div>'; return; }
  const so = (v, dv = '') => (v === null || v === undefined ? '—' : v + dv);
  const o = (v, nhan) => `<div class="o"><b>${esc(v)}</b><span>${esc(nhan)}</span></div>`;
  const the = d.mang.map((m) => {
    if (m.trangThai === 'ok' && m.modem && m.modem.ok) {
      const md = m.modem, gs = m.giamSat || {}, dv0 = m.dichVuChung || d.dichVuChung || {};
      return `<div class="da-khung" style="margin-bottom:10px">
        <div class="hq-hang"><h5 style="margin:0">${esc(m.ma)} — ${esc(m.ten)}</h5><span class="hq-pill ok">● OK</span><span style="margin-left:auto;font-family:var(--mono);font-size:10px;color:var(--chu-mo)">${esc(String(d.luc || '').slice(11, 16))} UTC</span></div>
        <div class="da-o" style="grid-template-columns:repeat(4,1fr);margin:8px 0">${o(so(md.cpu5s, '%'), 'CPU (5 giây)')}${o(so(md.ramPhanTram, '%'), 'RAM')}${o(so(md.client), 'THIẾT BỊ ĐANG NỐI')}${o(so(md.congUp) + '/' + so(md.congTong), 'CỔNG MẠNG ĐANG BẬT')}</div>
        <ul class="da-md" style="margin:0;padding-left:18px;font-size:12.5px">
          <li>Modem <b>${esc(md.nhan)}</b> · ${esc(md.host)} · WAN <b>${esc(md.wan || '—')}</b> · uptime ${esc(md.uptime || '—')}</li>
          <li>LAN ${esc(m.lan || '')}: ARP ${esc(so(md.arp))} · DHCP ${esc(so(md.dhcp))} · ${esc(so(md.client))} thiết bị</li>
          ${md.thietBi ? `<li>Thiết bị lạ: <b>${(md.thietBi.thietBiMoi || []).length}</b> · Trùng IP: <b>${(md.thietBi.ipTrung || []).length + (md.thietBi.macNhieuIp || []).length}</b> · sổ đã biết ${esc(so(md.thietBi.daBiet))} thiết bị</li>` : ''}
          ${md.cauHinh ? `<li>Cấu hình modem: ${md.cauHinh.ok ? (md.cauHinh.ngayTruoc ? `+${md.cauHinh.them} / -${md.cauHinh.bot} dòng thay đổi so với bản trước` : 'đã backup (chưa có bản trước)') : '⚠️ lỗi backup'}</li>` : ''}
          ${md.congNguyHiem ? `<li>Cổng nguy hiểm trên LAN: <b>${esc(so(md.congNguyHiem.tongCong))}</b> cổng mở trên ${esc(so(md.congNguyHiem.tongHostMo))}/${esc(so(md.congNguyHiem.tongHost))} máy${(md.congNguyHiem.moi || []).length ? ` · <b>${md.congNguyHiem.moi.length} mới</b>` : ''}</li>` : ''}
          ${dv0.emailDns ? `<li>DNS email ${esc(dv0.emailDns.tenMien)}: SPF <b>${dv0.emailDns.spf ? 'có' : 'thiếu'}</b> · DMARC <b>${dv0.emailDns.dmarc ? esc(dv0.emailDns.dmarcPolicy || 'có') : 'thiếu'}</b> · DKIM ${dv0.emailDns.dkim ? 'có' : 'không thấy'}</li>` : ''}
          ${dv0.tocDo ? `<li>Tốc độ Internet (đo nhanh): <b>${dv0.tocDo.ok ? esc(dv0.tocDo.mbps) + ' Mbps' : 'lỗi đo'}</b></li>` : ''}
          <li>Giám sát mạng: ${esc(so(gs.suKienMang))} sự kiện · ${esc(so(gs.suKien7Ngay))} trong 7 ngày${gs.lucCuoi ? ` · sự kiện cuối ${esc(String(gs.lucCuoi).slice(0, 10))}` : ''}</li>
        </ul></div>`;
    }
    if (m.trangThai === 'ok' && m.ruijie && m.ruijie.ok) {
      const r = m.ruijie, tb = r.thietBi || {}, cl = r.client || {}, ll = r.luuLuong || {}, w = r.wan || {}, cb = r.canhBao || {}, off = r.offline || [];
      return `<div class="da-khung" style="margin-bottom:10px">
        <div class="hq-hang"><h5 style="margin:0">${esc(m.ma)} — ${esc(m.ten)}</h5><span class="hq-pill ${off.length ? 'warn' : 'ok'}">● ${off.length ? 'CẦN CHÚ Ý' : 'OK'}</span><span style="margin-left:auto;font-family:var(--mono);font-size:10px;color:var(--chu-mo)">${esc(String(d.luc || '').slice(11, 16))} UTC</span></div>
        <div class="da-o" style="grid-template-columns:repeat(4,1fr);margin:8px 0">${o(so(tb.online) + '/' + so(tb.tong), 'THIẾT BỊ ONLINE')}${o(so(cl.tong), 'MÁY KHÁCH ĐANG NỐI')}${o(so(cb.tong), 'CẢNH BÁO')}${o((w.binhThuong || []).length + '/' + ((w.binhThuong || []).length + (w.loi || []).length), 'WAN BÌNH THƯỜNG')}</div>
        <ul class="da-md" style="margin:0;padding-left:18px;font-size:12.5px">
          <li>Ruijie Cloud · dự án <b>${esc(r.duAn)}</b> — Gateway ${esc(so(tb.gateway?.online))}/${esc(so(tb.gateway?.tong))} · Switch ${esc(so(tb.switch?.online))}/${esc(so(tb.switch?.tong))} · AP ${esc(so(tb.ap?.online))}/${esc(so(tb.ap?.tong))}</li>
          <li>${esc(so(cl.tong))} thiết bị: Wi-Fi ${esc(so(cl.wifi))} · có dây ${esc(so(cl.coDay))}${cl.dinh24h ? ` · cao điểm 24h ${esc(cl.dinh24h.tong)} lúc ${esc(cl.dinh24h.luc)}` : ''}</li>
          <li>Lưu lượng: xuống ${esc(so(ll.xuongMbps, ' Mbps'))} · lên ${esc(so(ll.lenMbps, ' Mbps'))}${ll.dinh24hMbps ? ` · cao điểm 24h ${esc(ll.dinh24hMbps)} Mbps` : ''}</li>
          ${off.length ? `<li>⚠️ Offline: ${off.map((x) => `${esc(x.ten || '(không tên)')} (${esc(x.model)}${x.lastOnline ? ' · từ ' + esc(x.lastOnline) : ''})`).join(' · ')}</li>` : ''}
        </ul></div>`;
    }
    if (m.trangThai === 'chua-ket-noi') {
      return `<div class="da-khung" style="margin-bottom:10px">
        <div class="hq-hang"><h5 style="margin:0">${esc(m.ma)} — ${esc(m.ten)}</h5><span class="hq-pill warn">● CHƯA KẾT NỐI TỪ XA</span></div>
        <div class="da-giua">${esc(m.ghiChu || '')}</div>
        <div class="da-giua" style="margin-top:4px">Cần cung cấp:</div>
        <ul class="da-md" style="margin:2px 0 0;padding-left:18px;font-size:12.5px">${(m.canCungCap || []).map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>`;
    }
    return `<div class="da-khung" style="margin-bottom:10px"><div class="hq-hang"><h5 style="margin:0">${esc(m.ma)} — ${esc(m.ten)}</h5><span class="hq-pill">● LỖI</span></div><div class="da-giua">${esc(m.modem?.loi || m.kiemTraUrl?.loi || m.ruijie?.loi || 'chưa kiểm tra được')}</div></div>`;
  }).join('');
  const dv = d.dichVuChung;
  const khoiDv = dv ? `<div class="da-khung"><h5>DỊCH VỤ DÙNG CHUNG</h5><div class="da-giua">Website tonyfruit.vn: HTTP ${esc(dv.website?.http ?? 'lỗi')}${dv.website?.certHetHan ? ` · chứng chỉ hết hạn ${esc(String(dv.website.certHetHan).slice(0, 16))}` : ''} · SQL 192.168.1.245: ${(dv.sql || []).map((s) => `cổng ${s.port} ${s.ok ? 'mở' : 'đóng'}`).join(' · ')}</div></div>` : '';
  el.innerHTML = `<div class="da-giua" style="margin-bottom:10px">Kiểm tra lúc ${esc(String(d.luc || '').replace('T', ' ').slice(0, 16))} UTC · mỗi điểm mạng một file riêng <code>reports/it-mang-&lt;MA&gt;-${esc(d.ngay || '')}.json</code> · chạy lại: <code>node tools\\it-kiem-soat-mang.mjs --mang=VP212</code> hoặc <code>--mang=VP19MCT</code></div>` + the + khoiDv;
}

/* markdown -> HTML gọn để đọc báo cáo trong app (tiêu đề, gạch đầu dòng, bảng, in đậm) */
function mdSangHtml(txt) {
  const inline = (s) => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
  const L = String(txt).replace(/\r/g, '').split('\n');
  let html = '', i = 0;
  while (i < L.length) {
    const l = L[i];
    if (!l.trim()) { i++; continue; }
    const h = l.match(/^(#{1,3})\s+(.*)$/);
    if (h) { const n = h[1].length + 1; html += `<h${n}>${inline(h[2])}</h${n}>`; i++; continue; }
    if (/^\s*-{3,}\s*$/.test(l)) { html += '<hr>'; i++; continue; }
    if (/^\s*\|.*\|\s*$/.test(l)) {
      const rows = [];
      while (i < L.length && /^\s*\|.*\|\s*$/.test(L[i])) {
        const cells = L[i].trim().replace(/^\||\|$/g, '').split('|').map((x) => x.trim());
        if (!cells.every((x) => /^:?-{2,}:?$/.test(x))) rows.push(cells);
        i++;
      }
      html += '<table class="md-bang">' + rows.map((r, k) => '<tr>' + r.map((c) => (k ? `<td>${inline(c)}</td>` : `<th>${inline(c)}</th>`)).join('') + '</tr>').join('') + '</table>';
      continue;
    }
    if (/^\s*([-*]|\d+[.)])\s+/.test(l)) {
      const items = [];
      while (i < L.length && /^\s*([-*]|\d+[.)])\s+/.test(L[i])) { items.push('<li>' + inline(L[i].replace(/^\s*([-*]|\d+[.)])\s+/, '')) + '</li>'); i++; }
      html += '<ul>' + items.join('') + '</ul>';
      continue;
    }
    html += `<p>${inline(l)}</p>`; i++;
  }
  return `<div class="da-md">${html}</div>`;
}

async function xemTaiLieu(dd) {
  const kh = $('da-xem');
  if (!kh) return;
  kh.innerHTML = `<div class="da-giua">Đang đọc ${esc(dd)}…</div>`;
  try {
    let nd;
    if (location.port === '4317') {
      const j = await (await fetch('./api/tai-lieu?file=' + encodeURIComponent(dd))).json();
      nd = j.loi || j.noiDung || '';
    } else {
      const r = await fetch('./' + dd, { cache: 'no-store' });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      nd = await r.text();
    }
    const than = /\.md$/i.test(dd) ? mdSangHtml(nd) : `<pre class="da-noi-dung">${esc(nd)}</pre>`;
    kh.innerHTML = `<div class="da-khung"><h5>${esc(dd)}</h5>${than}</div>`;
    kh.scrollIntoView({ block: 'nearest' });
  } catch (e) { kh.innerHTML = `<div class="da-giua">Lỗi đọc file: ${esc(e.message)}</div>`; }
}

/* ---------- mở báo cáo IT vừa chạy (dùng chung dữ liệu du-an, kể cả bản tĩnh GitHub Pages) ---------- */
async function moBaoCaoIt(tenFile) {
  if (!duAn) await taiDuAn();
  if (!itMang) await taiItMang();
  $('du-an').classList.add('hien');
  if (!duAn) return;
  veDuAn();
  const ds = duAn.taiLieu || [];
  const khop = ds.find(t => t.ten === tenFile);
  if (!khop) {
    $('da-tab-chon').value = 'da-mang';
    $('da-tab-chon').dispatchEvent(new Event('change'));
    $('da-mang').prepend('Chưa có báo cáo đúng yêu cầu. Dưới đây là tổng quan mạng.');
    return;
  }
  const sel = $('da-tab-chon'); if (sel) sel.value = 'da-tailieu';
  document.querySelectorAll('.da-trang').forEach((t) => t.classList.toggle('chon', t.id === 'da-tailieu'));
  await xemTaiLieu(khop.duongDan);
}

/* ---------- tab HIỆU QUẢ (mô hình trang /performance của SOZO) ---------- */
const HQ_NEN_TANG = [['facebook', 'Facebook'], ['instagram', 'Instagram'], ['threads', 'Threads'], ['tiktok', 'TikTok'], ['youtube', 'YouTube']];
const HQ_KINH_DOANH = [['website', 'Website'], ['seo', 'SEO (Google)'], ['google_ads', 'Google Ads'], ['meta_ads', 'Meta Ads'], ['tiktok_ads', 'TikTok Ads'], ['chatgpt_ads', 'ChatGPT Ads'], ['cua_hang', 'Cửa hàng online']];
const HQ_CHI_SO = [['reach', 'Tiếp cận'], ['impressions', 'Hiển thị'], ['engagement', 'Tương tác'], ['followers', 'Người theo dõi'], ['views', 'Lượt xem'], ['likes', 'Lượt thích'], ['comments', 'Bình luận'], ['shares', 'Chia sẻ'], ['saves', 'Lưu'], ['messages', 'Tin nhắn'], ['profile_views', 'Xem trang cá nhân'], ['clicks', 'Lượt nhấp'], ['posts', 'Số bài đăng'], ['stories', 'Số story'], ['leads', 'Khách tiềm năng'], ['orders', 'Đơn hàng'], ['partner_inquiries', 'Hỏi hợp tác'], ['spend', 'Chi phí QC'], ['revenue', 'Doanh thu'], ['sessions', 'Phiên truy cập'], ['users', 'Người dùng'], ['new_users', 'Người dùng mới'], ['conversions', 'Chuyển đổi'], ['add_to_cart', 'Thêm vào giỏ'], ['checkouts', 'Bắt đầu thanh toán']];
let slTuan = null, knDuLieu = null, hqKy = 30, hqKhoang = 30, hqChiSo = 'reach', hqFormMo = false;

const hqTenNenTang = (id) => (HQ_NEN_TANG.find((x) => x[0] === id) || HQ_KINH_DOANH.find((x) => x[0] === id) || [id, id === 'khac' ? 'Khác' : id])[1];
const hqTru = (iso, soNgay) => { const d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() - soNgay); return d.toISOString().slice(0, 10); };
const hqVn = (iso) => { const [y, m, d] = iso.split('-'); return `${d}/${m}/${y}`; };

async function taiSoLieuTuan() {
  const url = location.port === '4317' ? './api/so-lieu-tuan' : './du-lieu-tinh/so-lieu-tuan.json';
  try { slTuan = (await (await fetch(url, { cache: 'no-store' })).json()).muc || []; } catch { slTuan = []; }
}
async function taiKetNoiNhe() {
  const url = location.port === '4317' ? './api/ket-noi' : './du-lieu-tinh/ket-noi.json';
  try { knDuLieu = await (await fetch(url, { cache: 'no-store' })).json(); } catch {}
}

function veHieuQua() {
  const el = $('da-hieuqua'); if (!el || !duAn) return;
  const homNay = duAn.ngay || new Date().toISOString().slice(0, 10);
  const tu = hqTru(homNay, hqKy - 1), den = homNay;
  const fbOk = !!(knDuLieu && knDuLieu.facebook && knDuLieu.facebook.trangThai === 'da-ket-noi');
  const kpi = duAn.kpi, fan = kpi && kpi.fanpage ? kpi.fanpage : null, tong = kpi && kpi.tong ? kpi.tong : null;
  const pill = (ten, ok) => `<span class="hq-pill${ok ? ' ok' : ''}">${esc(ten)}${ok ? ' ✓' : ''}</span>`;

  // 1) Hai dải kênh giống SOZO
  const dai = (tieuDe, trangThai, pills, nutText, hq) =>
    `<div class="hq-dong"><div class="nhan">${esc(tieuDe)}<small>${esc(trangThai)}</small></div><div class="hq-pills">${pills}</div><button class="hq-nut" data-hq="${hq}">${esc(nutText)}</button></div>`;
  const soXhOk = HQ_NEN_TANG.filter(([id]) => id === 'facebook' && fbOk).length;
  const daiXH = dai('Kênh mạng xã hội', soXhOk ? `${soXhOk} kênh đã kết nối` : 'Chưa kết nối kênh nào', HQ_NEN_TANG.map(([id, ten]) => pill(ten, id === 'facebook' && fbOk)).join(''), 'Kết nối nền tảng', 'mo-kn');
  const daiKD = dai('Website · SEO · Quảng cáo · Cửa hàng', `${HQ_KINH_DOANH.length} chưa nối`, HQ_KINH_DOANH.map(([, ten]) => pill(ten, false)).join(''), 'Kết nối kinh doanh', 'kd');

  // 2) Hiệu quả theo nền tảng
  const mucKy = (slTuan || []).filter((m) => m.ngay >= tu && m.ngay <= den);
  const dong = [];
  if (fbOk && kpi) {
    dong.push({ ten: 'Facebook (tự động)', cot: { followers: fan ? fan.nguoiTheoDoi : null, posts: tong ? tong.bai : null, shares: tong ? tong.chiaSe : null, reach: null, impressions: null, engagement: null }, nguon: 'Graph API · reports/du-lieu-fanpage-' + (kpi.ngay || homNay) + '.json' });
  }
  const gom = new Map();
  for (const m of mucKy) {
    const g = gom.get(m.nenTang) || { ten: hqTenNenTang(m.nenTang) + ' (nhập tay)', cot: {}, nguon: 'Nhập tay', soLan: 0 };
    for (const [k, v] of Object.entries(m.so || {})) g.cot[k] = (g.cot[k] || 0) + v;
    g.soLan++; gom.set(m.nenTang, g);
  }
  for (const g of gom.values()) dong.push(g);
  const o = (v) => (v === null || v === undefined ? '—' : v);
  const bang = dong.length
    ? `<table class="hq-bang"><thead><tr><th>NỀN TẢNG</th><th>NGƯỜI THEO DÕI</th><th>BÀI ĐĂNG</th><th>CHIA SẺ</th><th>TIẾP CẬN</th><th>HIỂN THỊ</th><th>TƯƠNG TÁC</th><th>NGUỒN</th></tr></thead><tbody>${dong.map((r) => `<tr><td>${esc(r.ten)}</td><td>${o(r.cot.followers)}</td><td>${o(r.cot.posts)}</td><td>${o(r.cot.shares)}</td><td>${o(r.cot.reach)}</td><td>${o(r.cot.impressions)}</td><td>${o(r.cot.engagement)}</td><td>${esc(r.nguon)}</td></tr>`).join('')}</tbody></table>` +
      (fbOk ? `<div class="da-giua" style="margin-top:6px">— : chưa có dữ liệu. Cảm xúc/bình luận cần quyền <code>pages_read_user_content</code>; tiếp cận/hiển thị cần <code>read_insights</code>.</div>` : '')
    : `<div class="da-giua" style="text-align:center;padding:18px 0"><b style="color:var(--chu)">Chưa có số liệu nền tảng trong kỳ này</b><br>Kết nối kênh hoặc nhập số liệu tuần để thấy báo cáo.</div>`;
  const nutKy = [[7, '7N'], [30, '30N'], [90, '90N']].map(([n, nhan]) => `<button class="hq-nut${hqKy === n ? ' chon' : ''}" data-hq="ky" data-val="${n}">${nhan}</button>`).join('');
  const khoiNenTang = `<div class="da-khung" style="margin-bottom:10px"><div class="hq-hang"><div><h5 style="margin:0">HIỆU QUẢ THEO NỀN TẢNG</h5><div class="da-giua">${hqVn(tu)} – ${hqVn(den)} · so với kỳ trước cùng độ dài (${hqVn(hqTru(tu, hqKy))} – ${hqVn(hqTru(tu, 1))})</div></div><div style="margin-left:auto;display:flex;gap:6px">${nutKy}</div></div>${bang}</div>`;

  // 3) Diễn biến chỉ số
  const tu2 = hqTru(homNay, hqKhoang - 1);
  const ds = (slTuan || []).filter((m) => m.ngay >= tu2 && m.ngay <= homNay && m.so && m.so[hqChiSo] !== undefined);
  const theoNgay = new Map();
  for (const m of ds) theoNgay.set(m.ngay, (theoNgay.get(m.ngay) || 0) + m.so[hqChiSo]);
  const ngayDs = [...theoNgay.keys()].sort();
  const maxV = Math.max(1, ...theoNgay.values());
  const bieuDo = ngayDs.length
    ? `<div class="hq-cot">${ngayDs.map((n) => `<div class="cot" style="height:${Math.max(2, Math.round((theoNgay.get(n) / maxV) * 100))}%" title="${hqVn(n)}: ${theoNgay.get(n)}"></div>`).join('')}</div><div class="da-giua" style="display:flex;justify-content:space-between;margin-top:4px"><span>${hqVn(ngayDs[0])}</span><span>Cao nhất: ${maxV}</span><span>${hqVn(ngayDs[ngayDs.length - 1])}</span></div>`
    : `<div class="da-giua" style="text-align:center;padding:18px 0"><b style="color:var(--chu)">Chưa có số liệu trong khoảng này</b><br>Đồng bộ kênh hoặc nhập số liệu tuần để thấy biểu đồ.</div>`;
  const chonChiSo = HQ_CHI_SO.map(([k, ten]) => `<option value="${k}"${k === hqChiSo ? ' selected' : ''}>${esc(ten)}</option>`).join('');
  const nutKhoang = [[30, '30N'], [90, '90N'], [180, '180N']].map(([n, nhan]) => `<button class="hq-nut${hqKhoang === n ? ' chon' : ''}" data-hq="khoang" data-val="${n}">${nhan}</button>`).join('');
  const khoiDienBien = `<div class="da-khung"><div class="hq-hang"><div><h5 style="margin:0">DIỄN BIẾN CHỈ SỐ</h5><div class="da-giua">${hqVn(tu2)} – ${hqVn(den)}</div></div><div style="margin-left:auto;display:flex;gap:6px"><select id="hq-chi-so">${chonChiSo}</select>${nutKhoang}</div></div>${bieuDo}</div>`;

  // 4) Form nhập số liệu tuần
  const chonNT = [['facebook', 'Facebook'], ['instagram', 'Instagram'], ['threads', 'Threads'], ['tiktok', 'TikTok'], ['youtube', 'YouTube'], ...HQ_KINH_DOANH, ['khac', 'Khác']]
    .map(([k, ten]) => `<option value="${k}">${esc(ten)}</option>`).join('');
  const oSo = HQ_CHI_SO.map(([k, ten]) => `<label>${esc(ten)}<input id="hq-so-${k}" type="number" step="any" placeholder="—"></label>`).join('');
  const thuHai = (() => { const d = new Date(homNay + 'T00:00:00Z'); const w = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - w); return d.toISOString().slice(0, 10); })();
  const form = `<div class="da-khung" style="margin-bottom:10px"><h5>NHẬP SỐ LIỆU THỦ CÔNG</h5><div class="da-giua">Chỉ các ô có giá trị được lưu. Nhập lại cùng ngày/kỳ sẽ ghi đè số cũ.</div>
    <div class="hq-form">
      <label>Nền tảng<select id="hq-nt">${chonNT}</select></label>
      <label>Kênh<input id="hq-kenh" placeholder="Không gắn kênh"></label>
      <label>Tuần bắt đầu (thứ Hai)<input id="hq-ngay" type="date" value="${thuHai}"></label>
      <label>Kỳ<select id="hq-ky"><option value="tuan">Tuần</option><option value="ngay">Ngày</option><option value="thang">Tháng</option></select></label>
      ${oSo}
      <label class="rong">Ghi chú<input id="hq-ghi-chu" placeholder=""></label>
      <div class="rong nut"><button class="hq-nut" data-hq="huy">Huỷ</button><button class="hq-nut chon" data-hq="luu">Lưu</button></div>
    </div></div>`;

  const dau = `<div class="hq-hang"><h5 style="margin:0;font-size:15px">HIỆU QUẢ</h5><button class="hq-nut phai${hqFormMo ? ' chon' : ''}" data-hq="form">${hqFormMo ? 'Đóng form' : 'Nhập số liệu tuần'}</button></div>`;
  el.innerHTML = dau + (hqFormMo ? form : '') + daiXH + daiKD + khoiNenTang + khoiDienBien;
}

async function hqLuu() {
  if (location.port !== '4317') { alert('Bản GitHub Pages chỉ xem số liệu. Nhập số liệu trên bản chạy máy (http://localhost:4317/van-phong-ai/).'); return; }
  const g = (id) => ($(id) ? $(id).value.trim() : '');
  const so = {};
  for (const [k] of HQ_CHI_SO) { const v = g('hq-so-' + k); if (v !== '') so[k] = Number(v); }
  try {
    const r = await fetch('./api/so-lieu-tuan', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nenTang: g('hq-nt'), kenh: g('hq-kenh'), ky: g('hq-ky'), ngay: g('hq-ngay'), so, ghiChu: g('hq-ghi-chu') }) });
    const j = await r.json();
    if (!r.ok) throw new Error(j.loi || ('HTTP ' + r.status));
    slTuan = j.muc || [];
    hqFormMo = false;
    veHieuQua();
  } catch (e) { alert('Không lưu được: ' + e.message); }
}

$('da-hieuqua').onclick = (e) => {
  const b = e.target.closest('[data-hq]'); if (!b) return;
  const lenh = b.dataset.hq;
  if (lenh === 'ky') { hqKy = Number(b.dataset.val) || 30; veHieuQua(); }
  else if (lenh === 'khoang') { hqKhoang = Number(b.dataset.val) || 30; veHieuQua(); }
  else if (lenh === 'form') { hqFormMo = !hqFormMo; veHieuQua(); }
  else if (lenh === 'huy') { hqFormMo = false; veHieuQua(); }
  else if (lenh === 'luu') hqLuu();
  else if (lenh === 'mo-kn') moKetNoi();
  else if (lenh === 'kd') hienThongBao('<b>Kết nối kinh doanh</b>Website, SEO, Ads, cửa hàng — chưa có kết nối nào. Dùng ô nhập số liệu tuần để nhập tay.', 2600);
};
$('da-hieuqua').onchange = (e) => { if (e.target.id === 'hq-chi-so') { hqChiSo = e.target.value; veHieuQua(); } };

async function moDuAn() {
  $('du-an').classList.add('hien');
  if (!duAn) await taiDuAn();
  if (!slTuan) await taiSoLieuTuan();
  if (!knDuLieu) await taiKetNoiNhe();
  if (!itMang) await taiItMang();
  if (duAn) { veDuAn(); return; }
  $('da-phu').textContent = 'Chưa có dữ liệu tĩnh';
  $('da-tongquan').innerHTML = '<div class="da-giua">Không đọc được dữ liệu. Mở bản chạy trên máy (http://localhost:4317/van-phong-ai/), hoặc chạy <code>node tools\\tao-du-lieu-tinh.mjs</code> để chụp dữ liệu cho GitHub Pages.</div>';
  veItMang();
}
$('nut-du-an').onclick = moDuAn;
$('da-dong').onclick = () => $('du-an').classList.remove('hien');
$('da-tailieu').onclick = (e) => { const tr = e.target.closest('tr[data-file]'); if (tr) xemTaiLieu(tr.dataset.file); };
$('da-tab-chon').onchange = (e) => {
  const id = e.target.value;
  document.querySelectorAll('.da-trang').forEach((t) => t.classList.toggle('chon', t.id === id));
};


/* ---------- bảng KẾT NỐI nền tảng (mô hình SOZO: /admin/connections) ---------- */
async function veKetNoi() {
  const than = $('kn-than');
  let d;
  try {
    const url = location.port === '4317' ? './api/ket-noi' : './du-lieu-tinh/ket-noi.json';
    const r = await fetch(url, { cache: 'no-store' }); if (!r.ok) throw new Error('HTTP ' + r.status); d = await r.json();
  }
  catch (e) { $('kn-phu').textContent = 'Lỗi đọc trạng thái kết nối'; than.innerHTML = '<div class="da-giua">' + esc(e.message) + '</div>'; return; }
  const fb = d.facebook || {};
  const coMcp = (ten) => (d.mcp || []).includes(ten);
  const the = (o) => `<div class="kn-the ${o.loai}"><div class="dau"><div class="bieu">${o.bieu}</div><div class="ten">${esc(o.ten)}</div><span class="trang">${esc(o.nhan)}</span></div><div class="mo">${o.mo}</div>${o.nut ? `<div class="hang-nut">${o.nut}</div>` : ''}</div>`;
  const ttFb = { 'da-ket-noi': ['ok', 'ĐÃ KẾT NỐI'], 'thieu-quyen': ['warn', 'THIẾU QUYỀN'], 'chua-ket-noi': ['', 'CHƯA KẾT NỐI'], 'loi': ['loi', 'LỖI'] }[fb.trangThai] || ['', 'CHƯA KẾT NỐI'];
  const moFb = [];
  if (fb.ten) moFb.push(`Trang: <b>${esc(fb.ten)}</b>${fb.pageId ? ' (id ' + esc(String(fb.pageId)) + ')' : ''}`);
  if (typeof fb.fan === 'number') moFb.push(`Fan: <b>${fb.fan}</b> · Người theo dõi: <b>${fb.nguoiTheoDoi ?? 0}</b>`);
  if (d.soLieu) moFb.push(`Số liệu đã kéo: <b>${esc(d.soLieu.ngay)}</b> · <code>${esc(d.soLieu.file)}</code>`);
  if (fb.mo) moFb.push(esc(fb.mo));
  moFb.push('Lấy/cập nhật token: <code>node tools\\facebook-poster\\lay-token.mjs</code> — xem HUONG-DAN-DANG-BAI-FACEBOOK.md mục 4');
  const moMcp = (list) => list.some(coMcp) ? `Đang nối qua MCP trong Claude Code: <b>${list.filter(coMcp).map(esc).join(', ')}</b>` : 'Chưa thấy trong <code>.mcp.json</code> của máy.';
  than.innerHTML = `<div class="kn-luoi">
    ${the({ loai: ttFb[0], bieu: '📘', ten: 'Facebook Page (đăng bài · đo số liệu)', nhan: ttFb[1], mo: moFb.join('<br>'), nut: '<button id="kn-kiemlai">Kiểm tra lại</button>' })}
    ${the({ loai: (coMcp('employee-email-manager') || coMcp('gmail-reader')) ? 'ok' : '', bieu: '✉️', ten: 'Google Workspace · Gmail · Drive · Chat · MISA', nhan: (coMcp('employee-email-manager') || coMcp('gmail-reader')) ? 'ĐANG KẾT NỐI' : 'CHƯA KẾT NỐI', mo: moMcp(['employee-email-manager', 'gmail-reader']) })}
    ${the({ loai: coMcp('sql-bravo') ? 'ok' : '', bieu: '🗄️', ten: 'ERP Bravo (SQL Server)', nhan: coMcp('sql-bravo') ? 'ĐANG KẾT NỐI' : 'CHƯA KẾT NỐI', mo: moMcp(['sql-bravo']) })}
    ${the({ loai: coMcp('network-monitor') ? 'ok' : '', bieu: '📡', ten: 'Giám sát mạng nội bộ', nhan: coMcp('network-monitor') ? 'ĐANG KẾT NỐI' : 'CHƯA KẾT NỐI', mo: moMcp(['network-monitor']) })}
  </div>
  <div class="kn-nhom"><h5>KÊNH KHÁC — CHƯA KẾT NỐI (cần OAuth/API riêng của từng kênh)</h5><div class="ds">${['Instagram', 'Threads', 'TikTok', 'YouTube', 'Google Ads', 'Meta Ads', 'GA4 · Search Console', 'LinkedIn', 'Zalo · Telegram'].map((x) => `<span>${x}</span>`).join('')}</div></div>
  <div class="da-giua" style="margin-top:10px">Chỉ hiện trạng thái thật đọc từ máy: file cấu hình, token và <code>.mcp.json</code>. Trang này không lưu và không hiện token.</div>`;
  $('kn-phu').textContent = 'Kiểm tra lúc ' + String(d.luc || '').slice(11, 19) + ' UTC · Facebook đọc trực tiếp từ Graph API (cache 45 giây)';
  const b = $('kn-kiemlai'); if (b) b.onclick = () => veKetNoi();
}
function moKetNoi() { $('ket-noi').classList.add('hien'); veKetNoi(); }
$('nut-ket-noi').onclick = moKetNoi;
$('kn-dong').onclick = () => $('ket-noi').classList.remove('hien');

/* ---------- bảng THIẾT BỊ: máy tính + thiết bị mạng + camera (bản chụp tĩnh du-lieu-tinh) ---------- */
let mtDuLieu = null;
let mtDiem = 'VP212';
function mtDemSite(ds) {
  return { tong: ds.length, 'may-tinh': ds.filter((x) => x.nhom === 'may-tinh').length, mang: ds.filter((x) => x.nhom === 'mang').length, camera: ds.filter((x) => x.nhom === 'camera').length, khac: ds.filter((x) => x.nhom === 'khac').length, coCauHinh: ds.filter((x) => x.coCauHinh).length };
}
function mtVe() {
  if (!mtDuLieu) return;
  const ds0 = mtDuLieu.thietBi || [];
  const theoDiem = (d) => ds0.filter((m) => (m.diemMang || 'VP212') === d);
  const dsDiem = theoDiem(mtDiem);
  const khoa = ($('mt-loc').value || '').trim().toLowerCase();
  const nhom = $('mt-nhom').value || '';
  const ds = dsDiem.filter((m) => {
    if (nhom && m.nhom !== nhom) return false;
    if (!khoa) return true;
    return [m.ten, m.ip, m.mac, m.model, m.cpu, m.heDieuHanh, m.loai, m.nguoiDung].join(' ').toLowerCase().includes(khoa);
  });
  document.querySelectorAll('.mt-tab').forEach((b) => {
    const d = b.dataset.diem, chon = d === mtDiem;
    b.classList.toggle('chon', chon); b.setAttribute('aria-selected', String(chon));
    b.textContent = `${d} (${theoDiem(d).length})`;
  });
  const nhan = { 'mang': 'Thiết bị mạng', 'camera': 'Camera', 'may-tinh': 'Máy tính', 'khac': 'Khác' };
  const o = (v) => (v === null || v === undefined || v === '' ? '—' : esc(v));
  const cauHinh = (m) => {
    const p = [];
    if (m.cpu) p.push('CPU ' + m.cpu);
    if (m.ram != null) p.push('RAM ' + m.ram + ' GB');
    if (m.oDia) p.push(m.oDia);
    if (m.heDieuHanh) p.push(m.heDieuHanh);
    if (m.ketNoi) p.push(m.ketNoi);
    return p.length ? p.join(' · ') : '—';
  };
  $('mt-ds').innerHTML = `<table class="da-bang"><thead><tr><th>TÊN THIẾT BỊ</th><th>NHÓM / LOẠI</th><th>IP</th><th>MODEL</th><th>CẤU HÌNH</th><th>TRẠNG THÁI</th><th>NGUỒN</th></tr></thead><tbody>${ds.map((m) => `<tr><td>${o(m.ten) || o(m.ip)}${m.nguoiDung ? `<div style="font-size:11px;color:var(--chu-mo)">${esc(m.nguoiDung)}</div>` : ''}</td><td>${esc(nhan[m.nhom] || m.nhom || '—')}${m.loai ? `<div style="font-size:11px;color:var(--chu-mo)">${esc(m.loai)}</div>` : ''}</td><td style="font-family:var(--mono)">${o(m.ip)}</td><td>${o(m.model)}</td><td style="font-size:11.5px">${esc(cauHinh(m))}</td><td>${m.trangThai ? `<span class="mt-pill ${m.trangThai === 'online' ? 'ok' : 'off'}">${m.trangThai === 'online' ? '● online' : '● offline'}</span>` : '—'}</td><td style="font-size:11px;color:var(--chu-mo)">${esc((m.nguon || []).join(', '))}</td></tr>`).join('') || `<tr><td colspan="7" class="da-giua">Không có thiết bị phù hợp.</td></tr>`}</tbody></table>`;
  const d = mtDemSite(dsDiem);
  $('mt-phu').textContent = `${mtDiem}: ${d.tong} thiết bị (${d['may-tinh']} máy tính · ${d.mang} thiết bị mạng · ${d.camera} camera · ${d.khac} khác) · ${d.coCauHinh} có cấu hình chi tiết · cập nhật ${String(mtDuLieu.luc || '').replace('T', ' ').slice(0, 16)} UTC`;
}
async function moMayTinh() {
  $('may-tinh').classList.add('hien');
  try {
    mtDuLieu = await (await fetch('./du-lieu-tinh/cau-hinh-may-tinh.json', { cache: 'no-store' })).json();
    mtVe();
  } catch (e) {
    $('mt-phu').textContent = 'Chưa có dữ liệu';
    $('mt-ds').innerHTML = `<div class="da-giua">Chưa có bản chụp thiết bị. Trên máy chạy: <code>node marketing-ai-agent\\tools\\it-may-tinh.mjs</code> rồi tải lại trang.</div>`;
  }
}
$('nut-may-tinh').onclick = moMayTinh;
$('mt-dong').onclick = () => $('may-tinh').classList.remove('hien');
$('mt-loc').oninput = () => mtVe();
$('mt-nhom').onchange = () => mtVe();
document.querySelectorAll('.mt-tab').forEach((b) => { b.onclick = () => { mtDiem = b.dataset.diem; mtVe(); }; });

/* ---------- phòng IT: bản GitHub Pages đọc số liệu tĩnh du-lieu-tinh/it.json ---------- */
async function taiItTinh() {
  if (location.port === '4317') return; // bản máy lấy số thật qua /api/du-an
  try {
    const j = await (await fetch('./du-lieu-tinh/it.json', { cache: 'no-store' })).json();
    if (typeof j.suKienMang !== 'number') return;
    itSoLieu = j;
    C.datBangPhong('it', itBadgeText(j));
  } catch (e) { /* bỏ qua */ }
}
C.datChonPhong((p) => {
  if (p.id !== 'it') return;
  const it = itSoLieu;
  if (!it) { hienThongBao('<b>PHÒNG IT</b>Chưa có số liệu.', 2600); return; }
  const d = (t) => (t ? String(t).slice(0, 10) : '—');
  hienThongBao(`<b>PHÒNG IT</b>${it.suKienMang} sự kiện mạng · ${it.suKien7Ngay} trong 7 ngày<br>${it.canhBao7Ngay} cảnh báo 7 ngày · sự kiện cuối ${d(it.suKienCuoi)}<br><span style="font-size:11px;color:#6b7398">Nguồn: ${esc(it.nguon || 'shared/database.json')} · số liệu tới ${esc(d(it.luc))}<br>Báo cáo chi tiết: 📋 Dự án → Tài liệu → IT_KIEM_TRA_…md (bản chạy máy)</span>`, 5200);
});
setTimeout(taiItTinh, 600);

/* ---------- chế độ BẢNG SỐ LIỆU (thay cho mô hình 3D) — tối ưu theo kiểu PhongH ---------- */
let bslSig = '';
const KHOA_CD = 'agent-hq-che-do';
let cheDoBang = false;
try { cheDoBang = localStorage.getItem(KHOA_CD) === 'bang'; } catch (e) { /* bỏ qua */ }
let dangTaiBang = false;
async function veBangSoLieu(lamMoi = false) {
  if (dangTaiBang) return;
  dangTaiBang = true;
  try { await dungBang(lamMoi); }
  finally { dangTaiBang = false; }
}
async function dungBang(lamMoi) {
  const el = $('bsl-noi'); if (!el) return;
  const khungCu = $('bang-so-lieu'), cuon = khungCu ? khungCu.scrollTop : 0;
  const moRong = new Set([...document.querySelectorAll('#bsl-noi details[open]')].map((d) => d.dataset.d));
  if (lamMoi || !duAn) await taiDuAn();
  if (!itMang) await taiItMang();
  if (lamMoi || !mtDuLieu) {
    try { mtDuLieu = await (await fetch('./du-lieu-tinh/cau-hinh-may-tinh.json', { cache: 'no-store' })).json(); } catch (e) { /* bỏ qua */ }
  }
  const t = docThongSo();
  const dangLam = Object.values(nv).filter((a) => a.trangThai === 'dang-lam').length;
  const khung = (tieuDe, phu, html) => `<div class="bsl-muc">${tieuDe}${phu ? ` <span>${phu}</span>` : ''}</div>${html}`;
  const bang = (dau, dong, soIdx = []) => {
    const cls = (i) => (soIdx.includes(i) ? ' class="so"' : '');
    return `<div class="bsl-cuon"><table class="bsl-bang"><thead><tr>${dau.map((x, i) => `<th${cls(i)}>${x}</th>`).join('')}</tr></thead><tbody>${dong.length ? dong.map((r) => `<tr>${r.map((c, i) => `<td${cls(i)}>${c}</td>`).join('')}</tr>`).join('') : `<tr><td colspan="${dau.length}" class="mo">—</td></tr>`}</tbody></table></div>`;
  };
  const the = (nhan, lop) => `<span class="bsl-trang ${lop || ''}">${esc(nhan)}</span>`;
  const pill = (ok) => the(ok ? '● OK' : '● LỖI', ok ? 'ok' : 'loi');

  const mang = (itMang && itMang.mang) || [];
  const dv = (itMang && itMang.dichVuChung) || mang.map((m) => m.dichVuChung).find(Boolean) || {};
  const site212 = mang.find((m) => m.modem && m.modem.ok);
  const md212 = site212 ? site212.modem : null;

  // Cảnh báo IT: gom mọi mục cần chú ý từ dữ liệu GitHub/máy
  const canhBao = [];
  for (const m of mang) {
    if (m.trangThai !== 'ok') canhBao.push(['Điểm mạng', `${m.ma} — ${(m.modem && m.modem.loi) || (m.ruijie && m.ruijie.loi) || (m.kiemTraUrl && m.kiemTraUrl.loi) || 'lỗi kiểm tra'}`]);
    if (m.ruijie && m.ruijie.ok) {
      for (const x of (m.ruijie.offline || [])) canhBao.push(['Thiết bị offline', `${m.ma} · ${x.ten || '(không tên)'} (${x.model || '—'})${x.lastOnline ? ' · online lần cuối ' + x.lastOnline : ''}`]);
    }
    const md = m.modem;
    if (md && md.ok) {
      if (md.thietBi) {
        for (const x of (md.thietBi.thietBiMoi || [])) canhBao.push(['Thiết bị lạ', `${x.mac} · IP ${x.ip || '—'}${x.ten ? ' · ' + x.ten : ''}`]);
        for (const x of (md.thietBi.ipTrung || [])) canhBao.push(['Trùng IP', `${x.ip}: ${x.macs.length} MAC`]);
        for (const x of (md.thietBi.macNhieuIp || [])) canhBao.push(['1 MAC nhiều IP', `${x.mac}: ${x.ips.join(', ')}`]);
      }
      if (md.cauHinh && md.cauHinh.ok && md.cauHinh.ngayTruoc && md.cauHinh.them + md.cauHinh.bot > 0) canhBao.push(['Cấu hình modem', `+${md.cauHinh.them} / -${md.cauHinh.bot} dòng so với ${md.cauHinh.ngayTruoc}`]);
      if (md.congNguyHiem && (md.congNguyHiem.moi || []).length) canhBao.push(['Cổng nguy hiểm mới', md.congNguyHiem.moi.map((x) => x.ip + ': ' + x.cong.map((c) => c.port).join(',')).join(' · ')]);
    }
  }
  if (dv.emailDns) {
    const e = dv.emailDns;
    if (!e.spf) canhBao.push(['DNS email', `Thiếu SPF cho ${e.tenMien} — nguy cơ bị giả mạo email`]);
    if (!e.dmarc) canhBao.push(['DNS email', `Thiếu DMARC cho ${e.tenMien}`]);
  }

  const kpi = [
    ['ĐANG LÀM', dangLam, ''],
    ['NHIỆM VỤ HÔM NAY', t.homNay, ''],
    ['HOÀN THÀNH', t.xong, 'xanh'],
    ['CÔNG CỤ', t.congCu, ''],
    ['PHÒNG', PHONG.length, ''],
    ['AGENT', DOI.length, 'tim'],
    ['TÀI LIỆU', duAn ? duAn.taiLieu.length : '—', ''],
    ['VIỆC CẦN LÀM', duAn ? soViecCot('cho') + soViecCot('dang-lam') : '—', 'vang'],
    ['THIẾT BỊ', (mtDuLieu && mtDuLieu.thongKe && mtDuLieu.thongKe.tong) ?? '—', ''],
    ['MÁY TÍNH', (mtDuLieu && mtDuLieu.thongKe && mtDuLieu.thongKe.mayTinh) ?? '—', ''],
    ['CAMERA', (mtDuLieu && mtDuLieu.thongKe && mtDuLieu.thongKe.camera) ?? '—', ''],
    ['CẢNH BÁO IT', canhBao.length, canhBao.length ? 'cam' : 'xanh'],
  ];
  const kpiHtml = kpi.map(([n, v, lop]) => `<div class="bsl-the ${lop}"><b>${esc(v)}</b><span>${esc(n)}</span></div>`).join('');

  const ttNhan = { cho: ['○ CHỜ VIỆC', ''], 'dang-lam': ['● ĐANG LÀM', 'dang'], xong: ['✓ XONG', 'ok'] };
  const dongDoi = DOI.map((d) => {
    const a = nv[d.id] || {}, p = layPhong(d.phong), tt = ttNhan[a.trangThai] || ['—', ''];
    return [`<span style="font-weight:700;color:${d.mauCss || '#ccc'}">${esc(d.ten)}</span>`, esc(p ? p.ten : d.phong), the(tt[0], tt[1]), esc(a.viec || '—'), esc(a.congCuCuoi || '—')];
  });

  const kpiD = (duAn && duAn.kpi) || {}, fan = kpiD.fanpage || {}, tong = kpiD.tong || {};
  const dongKpi = [
    ['Fan trang', fan.fan ?? '—'], ['Bài đăng', tong.bai ?? '—'], ['Cảm xúc', tong.camXuc ?? '—'], ['Bình luận', tong.binhLuan ?? '—'], ['Chia sẻ', tong.chiaSe ?? '—'],
    ['Tài liệu', duAn ? duAn.taiLieu.length : '—'], ['Việc hôm nay', duAn ? duAn.soViecHomNay : '—'], ['Cần làm', duAn ? soViecCot('cho') + soViecCot('dang-lam') : '—'], ['Đã xong', duAn ? soViecCot('xong') : '—'],
  ].map(([a, b]) => [esc(a), `<b>${esc(b)}</b>`]);
  const cot = [['cho', 'Cần làm'], ['dang-lam', 'Đang làm'], ['cho-dang', 'Chờ đăng'], ['xong', 'Đã xong']];
  const dongCot = cot.map(([id, ten]) => [esc(ten), `<b>${duAn ? soViecCot(id) : '—'}</b>`]);
  const loai = {};
  for (const x of ((duAn && duAn.taiLieu) || [])) loai[x.loai] = (loai[x.loai] || 0) + 1;
  const dongLoai = Object.entries(loai).map(([k, v]) => [esc(loaiTen[k] || k), `<b>${v}</b>`]);

  const dsTbAll = (mtDuLieu && mtDuLieu.thietBi) || [];
  const sitesTb = ['VP212', 'VP19MCT'].filter((s) => dsTbAll.some((x) => (x.diemMang || 'VP212') === s));
  const demTbSite = (s) => {
    const ds = dsTbAll.filter((x) => (x.diemMang || 'VP212') === s);
    const dem = (nhom) => ds.filter((x) => x.nhom === nhom).length;
    return { tong: ds.length, mayTinh: dem('may-tinh'), thietBiMang: dem('mang'), camera: dem('camera'), khac: dem('khac'), coCauHinh: ds.filter((x) => x.coCauHinh).length };
  };
  const cotTb = sitesTb.length ? sitesTb : ['VP212'];
  const dongTb = [['Máy tính', 'mayTinh'], ['Thiết bị mạng', 'thietBiMang'], ['Camera', 'camera'], ['Khác', 'khac'], ['Có cấu hình chi tiết', 'coCauHinh'], ['Tổng thiết bị', 'tong']]
    .map(([ten, k]) => [esc(ten), ...cotTb.map((s) => `<b>${esc(demTbSite(s)[k])}</b>`)]);

  const dongMang = mang.map((m) => {
    const tenCot = `<b>${esc(m.ma)}</b><div style="font-size:11px;color:var(--chu-mo)">${esc(m.ten || '')}</div>`;
    const ok = m.trangThai === 'ok';
    if (m.modem && m.modem.ok) {
      const md = m.modem;
      return [tenCot, pill(ok), `${md.congUp ?? '—'}/${md.congTong ?? '—'} cổng`, `${md.client ?? '—'} client`, `CPU ${md.cpu5s ?? '—'}% · RAM ${md.ramPhanTram ?? '—'}% · WAN ${esc(md.wan || '—')}`];
    }
    if (m.ruijie && m.ruijie.ok) {
      const r = m.ruijie, tb = r.thietBi || {}, off = (r.offline || []).length;
      return [tenCot, pill(ok), `${tb.online ?? '—'}/${tb.tong ?? '—'} online${off ? ` · ${off} offline` : ''}`, `${(r.client && r.client.tong) ?? '—'} client`, `Cảnh báo ${(r.canhBao && r.canhBao.tong) ?? '—'} · tải xuống ${(r.luuLuong && r.luuLuong.xuongMbps) ?? '—'} Mbps`];
    }
    return [tenCot, esc(m.trangThai || '—'), '—', '—', '—'];
  });
  const dongDv = [];
  if (dv.website) {
    const cert = dv.website.certHetHan ? new Date(dv.website.certHetHan) : null;
    const certStr = cert && !isNaN(cert) ? cert.toLocaleDateString('vi-VN') : '—';
    dongDv.push(['Website tonyfruit.vn', `HTTP ${dv.website.http ?? 'lỗi'} · ${dv.website.ms ?? '—'} ms · chứng chỉ đến ${esc(certStr)}`]);
  }
  if (dv.sql) dongDv.push(['SQL 192.168.1.245', (dv.sql || []).map((s) => `cổng ${s.port} ${s.ok ? 'mở' : 'đóng'}`).join(' · ')]);
  if (dv.emailDns) {
    const e = dv.emailDns;
    dongDv.push([`DNS email ${esc(e.tenMien)}`, `MX ${(e.mx || []).length} · SPF ${e.spf ? 'có' : 'thiếu'} · DMARC ${e.dmarc ? esc(e.dmarcPolicy || 'có') : 'thiếu'} · DKIM ${e.dkim ? 'có' : 'không thấy'}`]);
  }
  if (dv.tocDo) dongDv.push(['Tốc độ Internet', dv.tocDo.ok ? `${dv.tocDo.mbps} Mbps · ${dv.tocDo.ms} ms` : 'lỗi đo']);
  if (md212) {
    if (md212.thietBi) dongDv.push(['Thiết bị lạ / trùng IP', `${(md212.thietBi.thietBiMoi || []).length} lạ · ${(md212.thietBi.ipTrung || []).length + (md212.thietBi.macNhieuIp || []).length} trùng · sổ ${md212.thietBi.daBiet} thiết bị`]);
    if (md212.cauHinh) dongDv.push(['Cấu hình modem', md212.cauHinh.ok ? (md212.cauHinh.ngayTruoc ? `+${md212.cauHinh.them} / -${md212.cauHinh.bot} dòng so với bản trước` : 'đã backup') : 'lỗi backup']);
    if (md212.congNguyHiem) dongDv.push(['Cổng nguy hiểm LAN', `${md212.congNguyHiem.tongCong} cổng mở trên ${md212.congNguyHiem.tongHostMo}/${md212.congNguyHiem.tongHost} máy`]);
  }

  // Chi tiết (thu gọn): thiết bị offline, cổng nguy hiểm, danh sách thiết bị mạng
  const chiTietOffline = ['VP212', 'VP19MCT'].map((s) => {
    const rows = [];
    for (const m of mang) if (m.ma === s && m.ruijie && m.ruijie.ok) for (const x of (m.ruijie.offline || [])) rows.push([esc(x.ten || '(không tên)'), esc(x.model || '—'), esc(x.ip || '—'), esc(x.lastOnline || '—')]);
    return rows.length ? `<details class="bsl-chi-tiet" data-d="offline-${s}"><summary>▸ THIẾT BỊ OFFLINE · ${s} (${rows.length})</summary>${bang(['THIẾT BỊ', 'MODEL', 'IP', 'ONLINE LẦN CUỐI'], rows)}</details>` : '';
  }).join('');
  const cn = md212 && md212.congNguyHiem;
  const CONG_NG = { 21: true, 23: true, 3306: true, 3389: true, 5900: true, 7547: true };
  const congRows = cn ? (cn.ds || []).map((x) => [`<b>${esc(x.ip)}</b>`, esc(x.ten || '—'), x.cong.map((c) => CONG_NG[c.port] ? `<b style="color:#ff7a7a">${c.port}/${esc(c.dichVu)}</b>` : `<span style="color:var(--chu-mo)">${c.port}/${esc(c.dichVu)}</span>`).join(', ')]) : [];
  const chiTietCong = cn ? `<details class="bsl-chi-tiet" data-d="cong"><summary>▸ CỔNG NGUY HIỂM TRÊN LAN · VP212 (${cn.tongCong} cổng mở / ${cn.tongHostMo} máy — đã quét ${cn.tongHost} máy)</summary>${bang(['IP', 'TÊN', 'CỔNG MỞ'], congRows)}</details>` : '';
  const chiTietTbMang = cotTb.map((s) => {
    const dsM = dsTbAll.filter((x) => x.nhom === 'mang' && (x.diemMang || 'VP212') === s);
    if (!dsM.length) return '';
    const rows = dsM.map((x) => [esc(x.ten || x.ip || '—'), esc(x.loai || '—'), esc(x.model || '—'), esc(x.ip || '—'), x.trangThai ? the(x.trangThai === 'online' ? '● online' : '● offline', x.trangThai === 'online' ? 'ok' : 'loi') : '—', esc(x.nguoiDung || '—')]);
    return `<details class="bsl-chi-tiet" data-d="tbmang-${s}"><summary>▸ THIẾT BỊ MẠNG · ${s} (${dsM.length} — modem, switch, AP)</summary>${bang(['TÊN', 'LOẠI', 'MODEL', 'IP', 'TRẠNG THÁI', 'CLIENT'], rows)}</details>`;
  }).join('');

  const taiLieuGan = [...((duAn && duAn.taiLieu) || [])].sort((a, b) => String(b.luc).localeCompare(String(a.luc))).slice(0, 8);
  const dongTaiLieu = taiLieuGan.map((x) => [esc(String(x.duongDan || x.ten).split('/').pop()), esc(loaiTen[x.loai] || x.loai || '—'), esc(x.kb ?? '—'), esc(ngayVnCua(x.luc)), esc(gioVnCua(x.luc))]);

  const dongNv = S.nhiemVu.slice(-15).reverse().map((r) => [esc((DOI_MAP[r.phong] || { ten: r.phong }).ten), esc(r.ten), r.tt === 'xong' ? the('✓ XONG', 'ok') : the('● ĐANG LÀM', 'dang')]);
  const dongHd = S.hoatDong.slice(0, 12).map((l) => [esc(l.gio), esc(l.ten), esc(l.noiDung)]);

  const lucIt = itMang && itMang.luc ? String(itMang.luc).replace('T', ' ').slice(0, 16) + ' UTC' : '—';
  const nowStr = new Date().toLocaleTimeString('vi-VN');
  const pages = location.port !== '4317';
  const dongCanhBao = canhBao.length
    ? canhBao.map(([a, b]) => [the(a, /offline|Điểm mạng/.test(a) ? 'loi' : 'warn'), esc(b)])
    : [[the('✓ KHÔNG CÓ CẢNH BÁO', 'ok'), '—']];

  el.innerHTML = `
    <div class="bsl-dau"><b>BẢNG SỐ LIỆU · AGENT HQ</b><span>cập nhật ${esc(nowStr)}${pages ? ' · bản GitHub Pages (chỉ xem)' : ' · bản máy (số liệu thật)'}</span><button id="bsl-lam-moi">↻ Cập nhật</button></div>
    <div class="bsl-kpi">${kpiHtml}</div>
    ${khung('PHÒNG BAN &amp; ĐỘI NGŨ', `${DOI.length} agent · ${PHONG.length} phòng`, bang(['AGENT', 'PHÒNG', 'TRẠNG THÁI', 'VIỆC ĐANG LÀM', 'CÔNG CỤ CUỐI'], dongDoi))}
    <div class="bsl-2cot">
      <div>${khung('DỰ ÁN · KPI', duAn ? `ngày ${esc(duAn.ngay || '—')}` : '', bang(['HẠNG MỤC', 'SỐ'], dongKpi, [1]))}</div>
      <div>${khung('CÔNG VIỆC THEO CỘT', duAn ? `${duAn.viec.length} việc` : '', bang(['CỘT', 'SỐ VIỆC'], dongCot, [1]))}</div>
    </div>
    <div class="bsl-2cot">
      <div>${khung('TÀI LIỆU THEO LOẠI', duAn ? `${duAn.taiLieu.length} tài liệu` : '', bang(['LOẠI', 'SỐ LƯỢNG'], dongLoai, [1]))}</div>
      <div>${khung('THIẾT BỊ THEO ĐIỂM MẠNG', mtDuLieu ? String(mtDuLieu.luc || '').slice(0, 10) : '', bang(['NHÓM', ...cotTb], dongTb, cotTb.map((_, i) => i + 1)))}</div>
    </div>
    ${khung('MẠNG IT', esc(lucIt), bang(['ĐIỂM MẠNG', 'TRẠNG THÁI', 'THIẾT BỊ', 'MÁY KHÁCH', 'CHI TIẾT'], dongMang) + chiTietOffline + chiTietCong + chiTietTbMang)}
    ${khung('CẢNH BÁO IT', canhBao.length ? `${canhBao.length} mục cần chú ý` : 'không có', bang(['NHÓM', 'CHI TIẾT'], dongCanhBao))}
    ${khung('DỊCH VỤ &amp; BẢO MẬT', '', bang(['HẠNG MỤC', 'GIÁ TRỊ'], dongDv))}
    ${khung('TÀI LIỆU GẦN ĐÂY', `${taiLieuGan.length} mới nhất`, bang(['FILE', 'LOẠI', 'KB', 'NGÀY', 'GIỜ (VN)'], dongTaiLieu, [2, 3, 4]))}
    ${khung('NHIỆM VỤ ĐÃ GIAO (PHIÊN NÀY)', `${S.nhiemVu.length} việc`, bang(['AGENT', 'VIỆC', 'TRẠNG THÁI'], dongNv))}
    ${khung('HOẠT ĐỘNG GẦN NHẤT', `${S.hoatDong.length}`, bang(['GIỜ', 'AI', 'NỘI DUNG'], dongHd))}`;
  for (const k of moRong) { const d = el.querySelector(`details[data-d="${k}"]`); if (d) d.open = true; }
  if (khungCu) khungCu.scrollTop = cuon;
  $('bsl-lam-moi').onclick = (e) => {
    e.currentTarget.disabled = true;
    e.currentTarget.textContent = 'Đang tải…';
    veBangSoLieu(true);
  };
  bslSig = [S.nhiemVu.length, S.hoatDong.length, S.congCu, duAn && duAn.luc, itMang && itMang.luc, mtDuLieu && mtDuLieu.luc].join('|');
}
async function datCheDoBang(on, luu = true) {
  document.body.classList.toggle('xem-bang', on);
  $('nut-bang').textContent = on ? '🏢 Mô hình 3D' : '📊 Bảng số liệu';
  $('nut-bang').title = on ? 'Quay lại mô hình 3D' : 'Xem bảng số liệu (không có mô hình 3D)';
  if (luu) { try { localStorage.setItem(KHOA_CD, on ? 'bang' : '3d'); } catch (e) { /* bỏ qua */ } }
  if (on) {
    const el = $('bsl-noi');
    if (el && !el.innerHTML.trim()) el.innerHTML = '<div class="da-giua" style="padding:20px">Đang tải số liệu…</div>';
    await veBangSoLieu();
  }
}
$('nut-bang').onclick = () => datCheDoBang(!document.body.classList.contains('xem-bang'));
document.addEventListener('keydown', (e) => {
  const tg = e.target || {};
  if (/INPUT|TEXTAREA|SELECT/.test(tg.tagName || '') || tg.isContentEditable || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'b' || e.key === 'B') datCheDoBang(!document.body.classList.contains('xem-bang'));
});
if (cheDoBang) datCheDoBang(true, false);
else setTimeout(() => { if (!duAn && !dangTaiBang) taiDuAn(); }, 900);
$('nut-doi').onclick = e => {
  const mo = document.body.classList.toggle('mo-doi');
  e.currentTarget.setAttribute('aria-expanded', String(mo));
};
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && document.body.classList.contains('mo-doi')) $('nut-doi').click();
});
setInterval(() => {
  if (!document.body.classList.contains('xem-bang')) return;
  const sig = [S.nhiemVu.length, S.hoatDong.length, S.congCu, duAn && duAn.luc, itMang && itMang.luc, mtDuLieu && mtDuLieu.luc].join('|');
  if (sig !== bslSig) veBangSoLieu();
}, 2000);

/* ---------- nhịp đồng hồ 1 giây ---------- */
setInterval(() => {
  S.gio++;
  const g = gioStr(); $('dong-ho').textContent = g; $('tt-gio').textContent = g;
  for (const a of Object.values(nv)) a.elPhu.textContent = phuDong(a);
  if (S.dangBan) veViec();
}, 1000);

/* ---------- khởi động ---------- */
taoTheDoiNgu();
capNhatThongSo();
veViec();
setTimeout(() => { $('hong-dan').style.display = 'none'; }, 10000);
if (location.hash.includes('auto')) setTimeout(() => batAuto(true), 700);

let truoc = performance.now();
function vong() {
  requestAnimationFrame(vong);
  const now = performance.now();
  const dt = Math.min(0.1, (now - truoc) / 1000); truoc = now;
  for (const a of Object.values(nv)) if (a.trangThai === 'cho') a.henIdle = a.henIdle || now + rand(1500, 7000);
  C.capNhat(dt, now / 1000, now, !document.body.classList.contains('xem-bang'));
  for (const a of Object.values(nv)) nguoiRong(a, now);
}
vong();

window.__hq = { S, nv, C, gui, batAuto, moBaoCaoIt };
