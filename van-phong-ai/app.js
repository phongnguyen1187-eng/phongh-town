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
  $('ts-danglam').textContent = dangLam;
  $('ts-homnay').textContent = S.nhiemVu.length;
  $('ts-xong').textContent = S.nhiemVu.filter((r) => r.tt === 'xong').length;
  $('ts-congcu').textContent = S.congCu;
  $('dn-dem').textContent = dangLam + ' đang làm / ' + ds.length;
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
const soViecCot = (cot) => (duAn ? duAn.viec.filter((v) => v.cot === cot).length : 0);

function veBangPhong() {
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
  };
  for (const [id, text] of Object.entries(bang)) C.datBangPhong(id, text);
}

async function taiDuAn() {
  if (location.port !== '4317') return;
  try {
    const r = await fetch('./api/du-an', { cache: 'no-store' });
    if (!r.ok) return;
    duAn = await r.json();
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
  $('da-tongquan').innerHTML =
    `<div class="da-o">${tile(fan ? fan.fan ?? 0 : '—', 'FAN TRANG')}${tile(tong ? tong.bai : '—', 'BÀI ĐĂNG')}${tile(tong ? tong.camXuc : '—', 'CẢM XÚC')}${tile(tong ? tong.binhLuan : '—', 'BÌNH LUẬN')}${tile(d.soViecHomNay, 'VIỆC HÔM NAY')}${tile(canLam, 'CẦN LÀM')}</div>` +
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
  $('da-tailieu').innerHTML = `<table class="da-bang"><thead><tr><th>FILE</th><th>LOẠI</th><th>KB</th><th>NGÀY</th></tr></thead><tbody>${d.taiLieu.map((t) => `<tr class="da-mo" data-file="${esc(t.duongDan)}"><td>${esc(t.duongDan)}</td><td>${esc(loaiTen[t.loai] || t.loai)}</td><td>${t.kb}</td><td>${esc(t.luc.slice(0, 10))}</td></tr>`).join('') || '<tr><td colspan="4" class="da-giua">Chưa có tài liệu.</td></tr>'}</tbody></table><div id="da-xem"></div>`;
}

async function xemTaiLieu(dd) {
  const kh = $('da-xem');
  if (!kh) return;
  kh.innerHTML = `<div class="da-giua">Đang đọc ${esc(dd)}…</div>`;
  try {
    const j = await (await fetch('./api/tai-lieu?file=' + encodeURIComponent(dd))).json();
    kh.innerHTML = `<div class="da-khung"><h5>${esc(dd)}</h5><pre class="da-noi-dung">${esc(j.loi || j.noiDung || '')}</pre></div>`;
    kh.scrollIntoView({ block: 'nearest' });
  } catch (e) { kh.innerHTML = `<div class="da-giua">Lỗi đọc file: ${esc(e.message)}</div>`; }
}

async function moDuAn() {
  $('du-an').classList.add('hien');
  if (location.port !== '4317') {
    $('da-phu').textContent = 'Cần chạy server trên máy: node van-phong-ai\\server.mjs';
    $('da-tongquan').innerHTML = '<div class="da-giua">Bản trên GitHub Pages không đọc được file trong marketing-ai-agent. Mở bản chạy trên máy (http://localhost:4317/van-phong-ai/) để xem Dự án, Kanban, Số liệu, Tài liệu thật.</div>';
    return;
  }
  if (!duAn) await taiDuAn();
  if (duAn) veDuAn();
}
$('nut-du-an').onclick = moDuAn;
$('da-dong').onclick = () => $('du-an').classList.remove('hien');
$('da-tailieu').onclick = (e) => { const tr = e.target.closest('tr[data-file]'); if (tr) xemTaiLieu(tr.dataset.file); };
document.querySelectorAll('.da-tab button').forEach((b) => {
  b.onclick = () => {
    document.querySelectorAll('.da-tab button').forEach((x) => x.classList.toggle('chon', x === b));
    document.querySelectorAll('.da-trang').forEach((t) => t.classList.toggle('chon', t.id === b.dataset.tab));
  };
});
setTimeout(taiDuAn, 900);

/* ---------- bảng KẾT NỐI nền tảng (mô hình SOZO: /admin/connections) ---------- */
async function veKetNoi() {
  const than = $('kn-than');
  if (location.port !== '4317') {
    $('kn-phu').textContent = 'Cần chạy server trên máy: node van-phong-ai\\server.mjs';
    than.innerHTML = '<div class="da-giua">Bản trên GitHub Pages không đọc được cấu hình kết nối trên máy. Mở bản chạy máy (http://localhost:4317/van-phong-ai/) rồi bấm 🔌 Kết nối.</div>';
    return;
  }
  let d;
  try { const r = await fetch('./api/ket-noi', { cache: 'no-store' }); if (!r.ok) throw new Error('HTTP ' + r.status); d = await r.json(); }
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
  C.capNhat(dt, now / 1000, now);
  for (const a of Object.values(nv)) nguoiRong(a, now);
}
vong();

window.__hq = { S, nv, C, gui, batAuto };
