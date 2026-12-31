import { bangDieuHanh as chiTietDieuHanh } from './dieu-hanh.js';

import { bangDieuHanh } from './tong-quan.js';
/* PhongH — Văn phòng AI 3D: 18 phòng ban, 269 agent thật (agency-agents) + Giao việc thật + Thuê phòng ban */
import { $, esc, PHONG, PHONG_BAN, NGUON, TONG_AGENT, layPhong, layPhongBan, viTriBan, rand } from './cau-hinh.js';
import { khoiTaoCanh } from './canh.js';
import { GOI, GOI_MAP, KINH_TIPS, taoNoiDungGoi } from './goi-dich-vu.js';

import { ganKho } from './kho19.js';
const C = await khoiTaoCanh();
import { ganQuyTrinh } from './quy-trinh.js';
const nv = C.nhan;
const PB_MAP = Object.fromEntries(PHONG_BAN.map((pb) => [pb.id, pb]));

let chon = null;            // id phòng ban đang xem
let dangXem = null;         // { phong, slug } đang mở trong cửa sổ hồ sơ
let dangCai = null;         // khoá đang cài agent (phòng ban id hoặc slug)
let viec = [], daThue = [], suKien = [];
let coServer = false, nhacMo = false, hookTong = 0, hookSan = false, tbHen = null;
let don = [], tongDon = { daThu: 0, choThu: 0, soDon: 0 }, dvMo = false, dangThueGoi = null, dangGuiGoi = null;
let dongBo = { luc: null, ok: null, dangChay: false, loi: null };
let phien = [], dungLuong = null, phienSig = '', daBaoDuyet = new Set();
let gitInfo = null, gitLuc = 0, chatTheo = {}, dangChat = null, chatModel = 'DeepSeek-Flash';
let hanMuc = null;
let amThanh = localStorage.getItem('phongh-am') !== '0', amCtx = null, trangThaiPhienTruoc = {};
let locViec = 'tat-ca';
let cheDo = localStorage.getItem('phongh-che-do') === 'bang' ? 'bang' : '3d';
const MAU_VIEC = [
  { icon: '✍️', ten: 'Bài đăng fanpage', phong: 'marketing', noiDung: 'Viết 1 bài đăng fanpage trái cây theo mùa: câu hỏi gần gũi + câu trả lời ngắn, kêu gọi inbox đặt hàng. Đọc research/ trước nếu có.' },
  { icon: '🖼️', ten: 'Ảnh bán hàng', phong: 'design', noiDung: 'Thiết kế 1 ảnh bán hàng vuông cho fanpage: sản phẩm trái cây nổi bật, chữ to dễ đọc trên điện thoại, có logo và hotline.' },
  { icon: '🔍', ten: 'Nghiên cứu đối thủ', phong: 'marketing', noiDung: 'Nghiên cứu 5 fanpage/kênh bán trái cây cùng ngách, chọn 3 bài nổi bật mỗi kênh, ghi bảng vào research/ (nguồn + ngày).' },
  { icon: '📊', ten: 'Báo cáo tuần', phong: 'project-management', noiDung: 'Tổng hợp báo cáo tuần: việc đã xong, việc tồn, đơn hàng/doanh thu, đề xuất tuần tới. Ghi reports/BAO_CAO_TUAN_<ngày>.md.' },
  { icon: '📄', ten: 'Landing page', phong: 'design', noiDung: 'Dựng landing page 1 trang bán 1 sản phẩm/dịch vụ: mobile trước, nút Zalo/điện thoại, form để lại thông tin, có ảnh chụp kiểm chứng.' },
  { icon: '💬', ten: 'Trả lời khách', phong: 'support', noiDung: 'Soạn câu trả lời nháp cho khách hỏi giá / giao hàng / đổi trả trên fanpage. Chỉ soạn nháp, không tự đăng.' },
  { icon: '🧾', ten: 'Chốt đơn mẫu', phong: 'sales', noiDung: 'Soạn tin chào hàng + báo giá cho khách sỉ/lẻ trái cây; gợi ý 3 điểm khác biệt, không hứa doanh thu.' },
];
const henSang = {};

/* ---------- danh sách phòng ban (bên trái) ---------- */
function veDanhSachPhong() {
  $('pb-dem').textContent = PHONG.length + ' phòng';
  $('ds-phong-ban').innerHTML = PHONG.map((p) => `
    <div class="the-pb${chon === p.id ? ' chon' : ''}" data-phong="${esc(p.id)}" style="--mau:${p.mauCss}">
      <span class="bieu">${esc(p.emoji)}</span>
      <span class="ten">${esc(p.ten)}</span>
      <span class="so">${p.soAgent}</span>
    </div>`).join('');
}

function veTimKiem(text) {
  const q = text.trim().toLowerCase();
  if (!q) { veDanhSachPhong(); return; }
  const ket = [];
  for (const pb of PHONG_BAN) for (const a of pb.agents) {
    if ((a.ten + ' ' + a.slug + ' ' + a.moTa + ' ' + a.vibe + ' ' + pb.tenVi).toLowerCase().includes(q)) ket.push({ pb, a });
  }
  $('pb-dem').textContent = ket.length + ' kết quả';
  $('ds-phong-ban').innerHTML = ket.slice(0, 80).map(({ pb, a }) => `
    <div class="the-pb" data-phong="${esc(pb.id)}" data-agent="${esc(a.slug)}" style="--mau:${pb.mau}">
      <span class="bieu">${esc(a.emoji || pb.emoji)}</span>
      <span class="ten"><span class="ket-qua-ten">${esc(a.ten)}</span><span class="ket-qua-phu">${esc(pb.tenVi)}</span></span>
    </div>`).join('') || '<div class="trong">Không tìm thấy agent nào.</div>';
}

/* ---------- bảng số trên từng phòng trong 3D: số agent + việc đang chờ/đang làm ---------- */
function veBangPhong() {
  for (const p of PHONG) {
    const ds = viec.filter((v) => v.phongBan === p.id && (v.trangThai === 'cho' || v.trangThai === 'dang-lam'));
    const dang = ds.filter((v) => v.trangThai === 'dang-lam').length;
    const text = p.soAgent + ' agent' + (dang ? ` · ${dang} đang làm` : ds.length ? ` · ${ds.length} việc chờ` : '');
    if (p._bangCu !== text) { p._bangCu = text; C.datBangPhong(p.id, text); }
  }
}

/* ---------- chọn phòng ban ---------- */
function chonPhong(id) {
  chon = id;
  for (const p of PHONG) C.batPhong(p.id, p.id === id);
  C.focusPhong(layPhong(id));
  veDanhSachPhong();
  $('o-tim').value = '';
  $('gv-phong').value = id;
  dienAgentSelect();
}

/* ---------- cửa sổ hồ sơ phòng ban / agent ---------- */
function thueHangPhong(pb) {
  const n = pb.agents.length, co = pb.agents.filter((a) => daThue.includes(a.slug)).length;
  if (!coServer) return '<div class="thue-hang"><span class="thue-tt">Thuê phòng ban: cần chạy server trên máy (<code>node tools\\serve.mjs</code> hoặc double-click <code>phongh-office\\chay.cmd</code>).</span></div>';
  const nhan = dangCai === pb.id ? 'Đang cài ' + n + ' agent…'
    : co >= n ? `✓ Đã thuê ${n}/${n} agent — cài lại`
    : co > 0 ? `Thuê tiếp — còn ${n - co} agent chưa cài`
    : `🧑‍💼 Thuê phòng ban này — cài ${n} agent vào Claude Code`;
  return `<div class="thue-hang">
    <button class="nut-bam" data-thue-pb="${esc(pb.id)}"${dangCai ? ' disabled' : ''}>${esc(nhan)}</button>
    <span class="thue-tt">Cài vào .claude\\agents\\phongh\\ — dùng thật trong Claude Code (mở phiên mới sau khi cài)</span>
  </div>`;
}

function moPhong(id) {
  const pb = layPhongBan(id);
  if (!pb) return;
  dangXem = { phong: id, slug: null };
  chonPhong(id);
  $('ho-so').classList.add('hien');
  $('hs-nhan').textContent = 'PHÒNG BAN · ' + pb.agents.length + ' AGENT';
  $('hs-ten').textContent = pb.emoji + ' ' + pb.tenVi;
  $('hs-phu').textContent = pb.ten + ' · ' + pb.agents.length + ' agent · nguồn ' + NGUON.repo + ' @ ' + NGUON.commit;
  $('hs-than').innerHTML = thueHangPhong(pb) + '<div class="agent-luoi">' + pb.agents.map((a) => `
    <div class="agent-the" data-agent="${esc(a.slug)}" style="--mau:${pb.mau}">
      <div class="bieu">${esc(a.emoji || '🤖')}</div>
      <div class="than">
        <div class="ten">${esc(a.ten)}${daThue.includes(a.slug) ? ' <span class="trang-tt xong">ĐÃ CÀI</span>' : ''}</div>
        <div class="mo">${esc(a.moTa)}</div>
      </div>
    </div>`).join('') + '</div>';
  $('hs-than').scrollTop = 0;
}

function moAgent(id, slug, giuDau) {
  const pb = layPhongBan(id), a = pb && pb.agents.find((x) => x.slug === slug);
  if (!a) return;
  if (!giuDau) chonPhong(id);
  dangXem = { phong: id, slug };
  $('ho-so').classList.add('hien');
  $('hs-nhan').textContent = 'AGENT · ' + pb.tenVi.toUpperCase();
  $('hs-ten').textContent = (a.emoji || '🤖') + ' ' + a.ten;
  $('hs-phu').textContent = pb.tenVi + ' · ' + a.file + ' · subagent: ' + a.slug;
  const urlGithub = `https://github.com/${NGUON.repo}/blob/${NGUON.commit}/${a.file}`;
  const coCai = daThue.includes(a.slug);
  const nutThue = coServer
    ? `<button class="nut-bam" data-thue-agent="${esc(a.slug)}" data-thue-phong="${esc(id)}"${dangCai ? ' disabled' : ''}>${dangCai === a.slug ? 'Đang cài…' : coCai ? '✓ Đã cài agent này — cài lại' : '🧑‍💼 Thuê agent này (cài vào Claude Code)'}</button>`
    : '<span class="thue-tt">Thuê: cần chạy server trên máy</span>';
  $('hs-than').innerHTML = `
    <button class="quay-lai" data-quay="${esc(id)}">← ${esc(pb.tenVi)} (${pb.agents.length} agent)</button>
    <div class="agent-chi-tiet" style="border-left:3px solid ${pb.mau}">
      <div class="mo">${esc(a.moTa)}</div>
      ${a.vibe ? `<div class="vibe">“${esc(a.vibe)}”</div>` : ''}
      <div class="agent-file">${esc(a.file)}</div>
      <div class="hang-nut">
        <button class="nut-bam" data-giao-agent="${esc(a.slug)}" data-giao-phong="${esc(id)}">📝 Giao việc cho agent này</button>
        <button class="nut-bam" data-doc="${esc(a.file)}">📄 Đọc file .md</button>
        <a class="nut-link" href="${urlGithub}" target="_blank" rel="noopener">↗ Mở trên GitHub</a>
        ${nutThue}
      </div>
    </div>
    <div id="hs-file"></div>
    <div class="chat-hop" id="hs-chat"></div>`;
  veChat(a.slug, id);
  $('hs-than').scrollTop = 0;
}

function veLaiHoSo() {
  if (!dangXem) return;
  if (dangXem.slug) moAgent(dangXem.phong, dangXem.slug, true);
  else moPhong(dangXem.phong);
}

/* ---------- chat với agent (gọi API thật qua server local) ---------- */
function veChat(slug, id) {
  const kh = $('hs-chat'); if (!kh) return;
  if (!coServer) {
    kh.innerHTML = '<h5>💬 HỎI AGENT NÀY</h5><div class="trong">Chat gọi API thật nên cần chạy server trên máy (<code>node tools\\serve.mjs</code>).</div>';
    return;
  }
  const ds = chatTheo[slug] || [];
  const day = ds.map((m) => `<div class="chat-tin ${m.vai === 'nguoi' ? 'nguoi' : 'agent'}">${esc(m.noiDung)}</div>`).join('');
  kh.innerHTML = `<h5>💬 HỎI AGENT NÀY (gọi API thật)</h5>
    <div class="chat-ds" id="chat-ds">${day || '<div class="trong">Chưa có tin nhắn. Hỏi agent về việc bạn cần — nó trả lời theo đúng vai trò trong file .md.</div>'}</div>
    <div class="chat-form"><input id="chat-o" placeholder="Hỏi ${esc(slug)}…" autocomplete="off" maxlength="2000"><button data-chat-gui="${esc(slug)}" data-chat-phong="${esc(id)}">${dangChat === slug ? 'Đang trả lời…' : 'Gửi'}</button></div>
    <div class="chat-ghi">Mỗi tin gọi API (tốn token — model ${esc(chatModel)}); chat chỉ lưu tạm trong phiên trang này.</div>`;
  const dsh = $('chat-ds'); if (dsh) dsh.scrollTop = dsh.scrollHeight;
}
async function guiChat(slug, id) {
  if (!coServer || dangChat) return;
  const o = $('chat-o'); if (!o) return;
  const nd = o.value.trim(); if (!nd) return;
  const ds = chatTheo[slug] || (chatTheo[slug] = []);
  const lichSu = ds.map((m) => ({ vai: m.vai, noiDung: m.noiDung }));
  ds.push({ vai: 'nguoi', noiDung: nd });
  dangChat = slug; veChat(slug, id);
  try {
    const r = await fetch('./api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ slug, tinNhan: nd, lichSu }) });
    const j = await r.json();
    if (!r.ok || !j.ok) throw new Error(j.loi || ('HTTP ' + r.status));
    if (j.model) chatModel = j.model;
    ds.push({ vai: 'agent', noiDung: j.traLoi });
  } catch (e) {
    ds.push({ vai: 'agent', noiDung: '⚠️ ' + e.message });
  }
  dangChat = null;
  veChat(slug, id);
}

async function docFile(file, nut) {
  const kh = $('hs-file'); if (!kh) return;
  kh.innerHTML = '<div class="trong">Đang tải ' + esc(file) + '…</div>';
  if (nut) nut.disabled = true;
  try {
    const url = `https://raw.githubusercontent.com/${NGUON.repo}/${NGUON.commit}/${file}`;
    const r = await fetch(url);
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const nd = await r.text();
    kh.innerHTML = `<pre class="da-noi-dung">${esc(nd)}</pre>`;
    kh.scrollIntoView({ block: 'nearest' });
  } catch (e) {
    kh.innerHTML = `<div class="trong">Không tải được file từ GitHub (${esc(e.message)}). Bấm “Mở trên GitHub” để xem trực tiếp.</div>`;
  } finally { if (nut) nut.disabled = false; }
}

/* ---------- thuê phòng ban / agent: cài file agent thật vào .claude/agents/phongh/ ---------- */
async function thue(phongBan, agent) {
  if (!coServer) return;
  dangCai = agent || phongBan;
  veLaiHoSo();
  try {
    const r = await fetch('./api/thue', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phongBan, agent: agent || undefined }) });
    const j = await r.json();
    if (!r.ok || (!j.ok && !(j.daCai && j.daCai.length))) {
      throw new Error((typeof j.loi === 'string' && j.loi) || (j.loi && j.loi[0]) || ('HTTP ' + r.status));
    }
    daThue = [...new Set([...daThue, ...(j.daCai || [])])];
    if (j.loi && j.loi.length) hienThongBao(`<b>Đã cài ${j.daCai.length} agent · ${j.loi.length} lỗi</b>${esc(j.loi[0])}`, 5000, 'loi');
    else hienThongBao(`<b>✓ Đã thuê ${j.daCai.length} agent</b>Đã cài vào .claude\\agents\\phongh\\ — mở phiên Claude Code mới để dùng subagent.`, 5000);
  } catch (e) {
    hienThongBao('<b>Không cài được agent</b>' + esc(e.message), 4500, 'loi');
  }
  dangCai = null;
  veLaiHoSo();
  capNhatBadge();
}

/* ---------- hàng đợi việc: đọc từ server ---------- */
function capNhatBadge() {
  const dem = viec.filter((v) => v.trangThai === 'cho' || v.trangThai === 'dang-lam').length;
  const b = $('nv-dem');
  b.textContent = dem;
  b.classList.toggle('an', dem === 0);
  $('ts-viec').textContent = dem;
  $('ts-thu').textContent = (Number(tongDon.daThu) || 0).toLocaleString('vi-VN') + ' đ';
  veBangPhong();
  if (cheDo === 'bang') veBangSoLieu();
}

/* ---------- đồng bộ local ↔ GitHub ---------- */
function gioNgav(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
}
function capNhatNutDongBo() {
  const b = $('nut-dongbo'); if (!b) return;
  if (!coServer) {
    const gio = gioNgav(dongBo.luc);
    b.textContent = gio ? '☁ Đồng bộ ' + gio : '☁ Chưa đồng bộ';
    b.title = 'Bản GitHub Pages — dữ liệu đồng bộ từ máy chủ' + (dongBo.luc ? ' lúc ' + String(dongBo.luc).slice(0, 16).replace('T', ' ') : '');
    b.disabled = true; b.style.opacity = 0.8; b.style.cursor = 'default';
    return;
  }
  b.disabled = false; b.style.opacity = 1; b.style.cursor = 'pointer';
  if (dongBo.dangChay) { b.textContent = '☁ Đang đồng bộ…'; b.title = 'Đang kéo/đẩy dữ liệu với GitHub'; }
  else if (dongBo.ok === false) { b.textContent = '☁ Lỗi đồng bộ — thử lại'; b.title = dongBo.loi || ''; }
  else if (dongBo.ok) { b.textContent = '☁ Đã đồng bộ ' + gioNgav(dongBo.luc); b.title = 'Local và GitHub Pages giống nhau — bấm để đồng bộ ngay.'; }
  else { b.textContent = '☁ Đồng bộ GitHub'; b.title = 'Đẩy dữ liệu lên GitHub cho bản Pages'; }
}

/* bản trên GitHub Pages: đọc dữ liệu đã đồng bộ (du-lieu-trang-thai.json) — chỉ xem */
async function taiTrangThaiCong() {
  try {
    const r = await fetch('./du-lieu-trang-thai.json', { cache: 'no-store' });
    if (!r.ok) return;
    const j = await r.json();
    if (!j) return;
    viec = Array.isArray(j.viec) ? j.viec : [];
    don = Array.isArray(j.don) ? j.don : [];
    tongDon = j.tong || { daThu: 0, choThu: 0, soDon: don.length };
    daThue = Array.isArray(j.daThue) ? j.daThue : [];
    dongBo = { luc: j.capNhat || null, ok: true, dangChay: false, loi: null };
    capNhatBadge();
    capNhatNutDongBo();
    if (nhacMo) veViec();
    if (dvMo) veDichVu();
  } catch {}
}

async function taiViec() {
  if (!coServer) return;
  try {
    const r = await fetch('./api/viec', { cache: 'no-store' });
    if (!r.ok) return;
    const j = await r.json();
    if (!j.ok) return;
    const truoc = JSON.stringify([viec, daThue]);
    viec = j.viec || [];
    daThue = j.daThue || [];
    if (j.dongBo) { dongBo = j.dongBo; capNhatNutDongBo(); }
    capNhatBadge();
    if (cheDo === "bang") veDieuHanh();
    if (JSON.stringify([viec, daThue]) !== truoc) {
      if (nhacMo) veViec();
      if ($('qt').open) quyTrinh.refresh();
    }
  } catch {}
}

let moDh = false;
$('vc-dh').onclick = () => {
  moDh = !moDh;
  veViec();
  $('vc-than').scrollTop = 0;
};
let kanban = localStorage.getItem('phongh-kanban') === '1';
$('vc-kanban').onclick = () => {
  moDh = false;
  kanban = !kanban;
  localStorage.setItem('phongh-kanban', kanban ? '1' : '0');
  veViec();
  $('vc-than').scrollTop = 0;
};
$('vc-tim').oninput = $('vc-pb').onchange = () => { veViec(); $('vc-than').scrollTop = 0; };
function veViec() {
  $('viec').classList.toggle('dieu-hanh', moDh);
  $('vc-dh').setAttribute('aria-pressed', String(moDh));
  $('vc-dh').textContent = moDh ? '← Quay lại' : 'Điều hành';
  $('viec').classList.toggle('kanban', kanban && !moDh);
  $('vc-kanban').setAttribute('aria-pressed', String(kanban));
  $('vc-kanban').textContent = kanban ? '☰ Danh sách' : '▥ Kanban';
  const pbLoc = $('vc-pb');
  const dsPhong = new Map(PHONG_BAN.map(p => [p.id, p.tenVi]));
  for (const v of viec) if (v.phongBan) dsPhong.set(v.phongBan, v.phongBanTen || dsPhong.get(v.phongBan) || v.phongBan);
  for (const [id, ten] of dsPhong) {
    if (![...pbLoc.options].some(o => o.value === id)) pbLoc.add(new Option(ten, id));
  }
  const gon = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replaceAll('đ','d');
  const q = gon($('vc-tim').value.trim());
  const locTheoTu = viec.filter(v => (!pbLoc.value || v.phongBan === pbLoc.value) &&
    (!q || (q.startsWith('#') ? gon('#'+v.id) === q : gon(['#'+v.id,v.noiDung,v.agent,v.agentTen,v.phongBanTen,v.ketQua].join(' ')).includes(q))));
  const dem = (tt) => viec.filter((v) => v.trangThai === tt).length;
  $('vc-phu').textContent = `${dem('cho')} chờ · ${dem('dang-lam')} đang làm · ${dem('xong')} xong · ${dem('loi')} lỗi · ${viec.length} việc`;
  if (moDh) {
    const open = new Set([...$('vc-than').querySelectorAll('details[open]')].map(d=>d.dataset.room));
    const y = $('vc-than').scrollTop;
    $('vc-than').innerHTML = '<div id="vc-ds">'+chiTietDieuHanh(locTheoTu,pbLoc.value,q,suKien)+'</div>';
    for (const d of $('vc-than').querySelectorAll('details')) d.open = open.has(d.dataset.room);
    $('vc-than').scrollTop = y;
    return;
  }
  const ttTen = { cho: 'CHỜ LÀM', 'dang-lam': 'ĐANG LÀM', xong: 'XONG', loi: 'LỖI' };
  const hang = (dem('cho') && coServer)
    ? `<div class="vc-hang"><button class="nut-bam" data-copy-het="1">📋 Copy lệnh làm tất cả ${dem('cho')} việc đang chờ</button></div>`
    : (!coServer ? '<div class="trong">Bản trên GitHub Pages — chỉ xem dữ liệu đã đồng bộ. Giao việc / copy lệnh cần chạy server local (<code>node tools\\serve.mjs</code>).</div>' : '');
  const loc = viec.length
    ? `<div class="loc-hang">${[['tat-ca', 'Tất cả ' + viec.length], ['cho', 'Chờ ' + dem('cho')], ['dang-lam', 'Đang làm ' + dem('dang-lam')], ['xong', 'Xong ' + dem('xong')], ['loi', 'Lỗi ' + dem('loi')]]
        .map(([k, n]) => `<button data-loc-viec="${k}" class="${locViec === k ? 'chon' : ''}">${n}</button>`).join('')}</div>`
    : '';
  const dsHien = kanban || locViec === 'tat-ca' ? locTheoTu : locTheoTu.filter((v) => v.trangThai === locViec);
  const theViec = (v) => {
    const pb = PB_MAP[v.phongBan] || { emoji: '🏢', tenVi: v.phongBan, mau: '#888' };
    return `<div class="vc-the" style="--mau:${pb.mau}">
      <div class="vc-dau"><span class="vc-id">#${esc(v.id)}</span><span class="trang-tt ${esc(v.trangThai)}">${ttTen[v.trangThai] || esc(v.trangThai)}</span><span class="vc-gio">${esc(String(v.luc || '').slice(0, 16).replace('T', ' '))}</span></div>
      <div class="vc-noi">${esc(v.noiDung)}</div>
      <div class="vc-meta">${pb.emoji} ${esc(v.phongBanTen || pb.tenVi)} · ${v.agent ? esc(v.agentTen || v.agent) + ' · ' + esc(v.agent) : 'cả phòng ban (tự chọn agent)'} · file: du-lieu/viec/${esc(v.id)}.json</div>
      ${v.ketQua ? `<div class="vc-kq">${esc(v.ketQua)}</div>` : ''}
      ${coServer && v.trangThai === 'xong' ? `<div class="vc-chuyen"><select aria-label="Phòng nhận bàn giao"><option value="">Chọn phòng nhận…</option>${PHONG_BAN.filter(p=>p.id!==v.phongBan).map(p=>`<option value="${esc(p.id)}">${esc(p.tenVi)}</option>`).join('')}</select><button class="nut-bam" data-chuyen="${esc(v.id)}">Soạn bàn giao</button></div>` : ''}
      <div class="vc-nut">${coServer && v.trangThai !== 'xong' && v.lenh ? `<button data-copy-viec="${esc(v.id)}">📋 Copy lệnh cho Claude Code</button>` : ''}</div>
    </div>`;
  };
  const cot = [['cho','Chờ làm','vang'],['dang-lam','Đang làm','cy'],['loi','Cần xử lý','hong'],['xong','Hoàn thành','xanh']];
  if (dsHien.some(v => !Object.hasOwn(ttTen,v.trangThai))) cot.push(['khac','Khác','tim']);
  const bang = () => '<div class="vc-cot">' + cot.map(([key,ten,mau]) => {
    const ds = dsHien.filter(v => key === 'khac' ? !Object.hasOwn(ttTen,v.trangThai) : v.trangThai === key);
    return '<section style="--cot:var(--'+mau+')"><h4>'+ten+' · '+ds.length+'</h4>'+
      (ds.map(theViec).join('') || '<div class="trong">Không có việc</div>')+'</section>';
  }).join('')+'</div>';
  const ds = kanban ? bang() : hang + loc + (dsHien.map(theViec).join('') || `<div class="trong">${viec.length ? 'Không có việc ở trạng thái này.' : (coServer ? 'Chưa có việc nào. Chọn phòng ban + agent ở ô Giao việc dưới cùng, gõ việc rồi bấm ➤.' : 'Chưa có việc nào được đồng bộ.')}</div>`);
  if (!$('vc-phien')) $('vc-than').innerHTML = '<div id="vc-phien"></div><div id="vc-git"></div><div id="vc-ds"></div><div id="vc-hd"></div>';
  vePhien(); veGit(); veHoatDong();
  $('vc-ds').innerHTML = ds;
}
// mỗi khối tự vẽ riêng để dữ liệu cập nhật liên tục (phiên, git, hook) không thay cả bảng việc
function vePhien() {
  const kh = $('vc-phien'); if (!kh) return;
  const ttPhien = { 'dang-lam': ['⚙️ ĐANG LÀM', 'dang-lam'], 'cho-duyet': ['⏳ CHỜ BẠN DUYỆT', 'loi'], xong: ['✓ XONG LƯỢT', 'xong'], loi: ['✗ LỖI', 'loi'], nghi: ['💤 NGHỈ', 'cho'] };
  const dlHtml = (dungLuong && dungLuong.tong && dungLuong.tong.luot)
    ? `<div class="dl-tong">HÔM NAY (${esc(dungLuong.ngay || '')}): <b>${(dungLuong.tong.luot || 0).toLocaleString('vi-VN')}</b> lượt · vào <b>${fmtTok(dungLuong.tong.vao)}</b> · ra <b>${fmtTok(dungLuong.tong.ra)}</b> · cache đọc <b>${fmtTok(dungLuong.tong.cacheDoc)}</b> · ≈ <b title="Ước tính theo bang-gia.json — gói MiniMax tính theo gói nên chỉ để tham khảo">$${(Number(dungLuong.tong.tien) || 0).toFixed(2)}</b>${hanMuc && hanMuc.ok ? ` · AI còn <b>${hanMuc.phanTram5h}%</b> (5h) / <b>${hanMuc.phanTramTuan}%</b> (tuần)` : ''}</div>` : '';
  kh.innerHTML = (coServer && phien.length)
    ? `<div class="phien-hop"><h5>PHIÊN CLAUDE CODE (${phien.length})</h5>${dlHtml}${phien.map((p) => {
        const [nhan, lop] = ttPhien[p.trangThai] || ttPhien.nghi;
        const pct = p.contextMax ? Math.min(100, Math.round((p.context / p.contextMax) * 100)) : 0;
        const ctx = p.contextMax ? `<span class="ctx${pct >= 80 ? ' cao' : ''}" title="Ngữ cảnh đã dùng ${pct}%"><i style="width:${pct}%"></i></span><span class="meta">${pct}%</span>` : '';
        return `<div class="phien-dong">
          <span class="trang-tt ${lop}">${nhan}</span>
          <span class="du-an">${esc(p.cwd || 'Claude Code')}</span>
          <span class="giua">${esc(p.congCu || '')}${p.chiTiet ? ' · ' + htmlTep(p.chiTiet) : ''}</span>
          ${p.model ? `<span class="meta">${esc(p.model)}</span>` : ''}
          ${ctx}
          <span class="meta">${esc(String(p.luc || '').slice(11, 19))}</span>
        </div>`;
      }).join('')}</div>` : '';
}
function veGit() { const kh = $('vc-git'); if (kh) kh.innerHTML = veGitHtml(); }
function veHoatDong() {
  const kh = $('vc-hd'); if (!kh) return;
  const hd = suKien.slice(-24).reverse().map((ev) => `<div class="hd"><span class="t">${esc(String(ev.luc || '').slice(11, 19))}</span><span class="ai">[${esc(ev.ten || 'Claude')}]</span><span class="n">${esc(ev.congCu)}${ev.chiTiet ? ' · ' + htmlTep(ev.chiTiet) : ''}</span></div>`).join('')
    || '<div class="trong">Chưa có hoạt động. Gắn hook: <code>node phongh-office\\tools\\gan-hook.cjs</code> rồi mở phiên Claude Code mới.</div>';
  kh.innerHTML = '<h5>HOẠT ĐỘNG THẬT (HOOK CLAUDE CODE)</h5>' + hd;
}

/* ---------- chế độ bảng số liệu (ẩn mô hình 3D — chỉ bảng số liệu) ---------- */
let sapXep = {}, bslTim = '', bslHtmlCu = '';
function sxMang(ds, bang) {
  const sx = sapXep[bang]; if (!sx) return ds;
  const g = sx.giam ? -1 : 1;
  return ds.slice().sort((a, b) => {
    const x = a[sx.k], y = b[sx.k];
    if (typeof x === 'number' && typeof y === 'number') return (x - y) * g;
    return String(x == null ? '' : x).localeCompare(String(y == null ? '' : y), 'vi') * g;
  });
}
function dauCot(bang, khoa, nhan, lop) {
  const sx = sapXep[bang];
  const mui = sx && sx.k === khoa ? (sx.giam ? ' ▼' : ' ▲') : '';
  return `<th class="sx${lop ? ' ' + lop : ''}" data-sx="${bang}:${khoa}" title="Bấm để sắp xếp">${nhan}${mui}</th>`;
}
function xuatCsvBang(ten) {
  const bang = document.querySelector(`#bsl-than table[data-bang="${ten}"]`); if (!bang) return;
  const dong = [...bang.querySelectorAll('tr')].map((tr) => [...tr.children].map((c) => c.textContent.replace(/[▲▼]/g, '').trim()));
  const c = (v) => { const s = String(v == null ? '' : v); return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const nd = '\uFEFF' + dong.map((r) => r.map(c).join(',')).join('\r\n') + '\r\n';
  const blob = new Blob([nd], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `phongh-${ten}-${new Date().toLocaleDateString('sv')}.csv`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  hienThongBao('<b>📥 Đã tải CSV</b>' + esc(a.download), 3000);
}
let moTongQuan = false, htmlDH = '';
function veDieuHanh() {
  if (!moTongQuan) return;
  const html = bangDieuHanh(viec);
  if (html !== htmlDH) $('dh').innerHTML = htmlDH = html;
}
$('dh-toggle').onclick = () => {
  moTongQuan = !moTongQuan;
  $('dh-toggle').textContent = moTongQuan ? '← Bảng số liệu' : 'Điều hành';
  $('dh').hidden = !moTongQuan;
  for (const id of ['bsl-than','bsl-tim','bsl-canhbao']) $(id).hidden = moTongQuan;
  veDieuHanh();
};
$('dh').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  const {room,task,focus,team} = b.dataset;
  if (focus || team) {
    datCheDo('3d');
    if (team) moPhong(team); else chonPhong(focus);
    return;
  }
  moDh = false; kanban = !!room; locViec = b.dataset.status || 'tat-ca';
  $('vc-tim').value = task ? '#'+task : '';
  $('vc-pb').value = room || '';
  moViec();
  $('vc-than').scrollTop = 0;
};

function veBangSoLieu() {
  veDieuHanh();
  const kh = $('bang-so-lieu'); if (!kh || !$('bsl-than')) return;
  const gio = $('bsl-gio'); if (gio) gio.textContent = new Date().toLocaleTimeString('vi-VN');
  const ts = $('bsl-trangthai'); if (ts) ts.textContent = coServer ? '' : ' · bản GitHub Pages (chỉ xem)';
  const dem = (tt) => viec.filter((v) => v.trangThai === tt).length;
  const ttTen = { cho: 'Chờ làm', 'dang-lam': 'Đang làm', xong: 'Xong', loi: 'Lỗi' };
  const ttLop = { cho: 'cho', 'dang-lam': 'dang-lam', xong: 'xong', loi: 'loi' };
  const ttPhien = { 'dang-lam': '⚙️ Đang làm', 'cho-duyet': '⏳ Chờ duyệt', xong: '✓ Xong lượt', loi: '✗ Lỗi', nghi: '💤 Nghỉ' };
  const ttLopPhien = { 'dang-lam': 'dang-lam', 'cho-duyet': 'loi', xong: 'xong', loi: 'loi', nghi: 'cho' };
  const tong = tongDon || { daThu: 0, choThu: 0, soDon: don.length };
  const coToken = dungLuong && dungLuong.tong && dungLuong.tong.luot;
  const q = bslTim;
  const khop = (...ds) => !q || ds.map((x) => String(x == null ? '' : x).toLowerCase()).join(' ').includes(q);
  const muc = (nhan, csv, n) => `<div class="bsl-muc">${nhan}${n != null ? ' (' + n + ')' : ''}${csv ? `<button data-csv="${csv}" title="Tải bảng này ra CSV (mở bằng Excel)">CSV ⤓</button>` : ''}</div>`;

  // "Cần chú ý" (ý tưởng từ dashboard SaturnLoft trên GitHub)
  const canhBao = [];
  if (coServer) {
    const choDuyet = phien.filter((p) => p.trangThai === 'cho-duyet').length;
    if (choDuyet) canhBao.push(['cam', `⏳ ${choDuyet} phiên Claude Code chờ bạn duyệt`]);
    if (dem('loi')) canhBao.push(['cam', `✗ ${dem('loi')} việc lỗi`]);
    if (dem('cho')) canhBao.push(['vang', `⏳ ${dem('cho')} việc chờ làm`]);
    const donCho = don.filter((x) => x.trangThai !== 'da-thu').length;
    if (donCho) canhBao.push(['vang', `💸 ${donCho} đơn chưa thu (${fmtTien(tong.choThu)})`]);
    if (gitInfo && !gitInfo.loi) {
      if (gitInfo.truoc) canhBao.push(['', `↑ ${gitInfo.truoc} commit chưa đẩy`]);
      if (gitInfo.sau) canhBao.push(['', `↓ ${gitInfo.sau} commit chờ kéo về`]);
      if (gitInfo.thayDoi.length) canhBao.push(['', `✎ ${gitInfo.thayDoi.length} file chưa commit`]);
    }
    if (hanMuc && hanMuc.ok && hanMuc.phanTram5h <= 15) canhBao.push(['cam', `⚠ AI còn ${hanMuc.phanTram5h}% (5h)`]);
  } else {
    if (dem('loi')) canhBao.push(['cam', `✗ ${dem('loi')} việc lỗi`]);
    if (dem('cho')) canhBao.push(['vang', `⏳ ${dem('cho')} việc chờ làm`]);
    const donCho = don.filter((x) => x.trangThai !== 'da-thu').length;
    if (donCho) canhBao.push(['vang', `💸 ${donCho} đơn chưa thu (${fmtTien(tong.choThu)})`]);
  }
  const cbHtml = canhBao.length ? `<div class="bsl-canhbao">${canhBao.map(([lop, t]) => `<span class="bsl-cb ${lop}">${esc(t)}</span>`).join('')}</div>` : '';

  const kpi = [
    ['PHÒNG BAN', PHONG.length, ''], ['AGENT', TONG_AGENT, ''],
    ['VIỆC CHỜ', dem('cho'), 'vang'], ['ĐANG LÀM', dem('dang-lam'), ''], ['XONG', dem('xong'), 'xanh'],
    ['LỖI', dem('loi'), dem('loi') ? 'cam' : ''],
    ['ĐÃ THU', fmtTien(tong.daThu), 'xanh'], ['CHỜ THU', fmtTien(tong.choThu), 'vang'], ['SỐ ĐƠN', tong.soDon || don.length || 0, ''],
    ['AGENT ĐÃ THUÊ', daThue.length, 'tim'],
    ...(coToken ? [['TOKEN HÔM NAY', fmtTok(dungLuong.tong.vao + dungLuong.tong.ra), ''], ['≈ CHI PHÍ', '$' + (Number(dungLuong.tong.tien) || 0).toFixed(2), '']] : []),
    ...(hanMuc && hanMuc.ok ? [['HẠN MỨC 5H', hanMuc.phanTram5h + '%', hanMuc.phanTram5h <= 15 ? 'cam' : ''], ['HẠN MỨC TUẦN', hanMuc.phanTramTuan + '%', hanMuc.phanTramTuan <= 15 ? 'cam' : '']] : []),
  ];
  const kpiHtml = `<div class="bsl-kpi">${kpi.map(([n, v, lop]) => `<div class="bsl-the ${lop}"><b>${esc(v)}</b><span>${esc(n)}</span></div>`).join('')}</div>`;

  // bảng 1: phòng ban
  const pbAll = PHONG_BAN.map((pb) => ({
    emoji: pb.emoji, ten: pb.tenVi, id: pb.id, agent: pb.agents.length,
    cho: viec.filter((v) => v.phongBan === pb.id && v.trangThai === 'cho').length,
    dang: viec.filter((v) => v.phongBan === pb.id && v.trangThai === 'dang-lam').length,
    thue: pb.agents.filter((a) => daThue.includes(a.slug)).length, thueTong: pb.agents.length,
  })).filter((r) => khop(r.ten, r.id));
  const pbSX = sxMang(pbAll, 'pb');
  const pbRows = pbSX.map((r) => `<tr><td><span class="ten">${esc(r.emoji)} ${esc(r.ten)}</span></td><td class="so">${r.agent}</td><td class="so${r.cho ? ' dam' : ''}">${r.cho}</td><td class="so${r.dang ? ' dam' : ''}">${r.dang}</td><td class="so">${r.thue}/${r.thueTong}</td></tr>`).join('')
    || '<tr><td colspan="5" class="mo">Không khớp tìm kiếm.</td></tr>';
  const pbTong = pbAll.reduce((s, r) => ({ agent: s.agent + r.agent, cho: s.cho + r.cho, dang: s.dang + r.dang, thue: s.thue + r.thue }), { agent: 0, cho: 0, dang: 0, thue: 0 });
  const pbSec = muc('PHÒNG BAN', 'pb', pbAll.length) + `<div class="bsl-cuon" data-bang="pb"><table class="bsl-bang" data-bang="pb">
    <thead><tr>${dauCot('pb', 'ten', 'Phòng ban')}${dauCot('pb', 'agent', 'Agent', 'so')}${dauCot('pb', 'cho', 'Việc chờ', 'so')}${dauCot('pb', 'dang', 'Đang làm', 'so')}${dauCot('pb', 'thue', 'Đã thuê', 'so')}</tr></thead>
    <tbody>${pbRows}</tbody>
    <tfoot><tr><td>Tổng (${pbAll.length} phòng)</td><td class="so">${pbTong.agent}</td><td class="so">${pbTong.cho}</td><td class="so">${pbTong.dang}</td><td class="so">${pbTong.thue}/${pbTong.agent}</td></tr></tfoot></table></div>`;

  // bảng 2: việc
  const viecAll = viec.map((v) => ({
    id: v.id, luc: v.luc || '', trangThai: ttTen[v.trangThai] || v.trangThai, lop: ttLop[v.trangThai] || '',
    pb: v.phongBanTen || v.phongBan || '', agent: v.agent ? (v.agentTen || v.agent) : '—',
    noiDung: String(v.noiDung || ''), ketQua: v.ketQua || '',
  })).filter((r) => khop(r.id, r.pb, r.agent, r.noiDung, r.ketQua, r.trangThai));
  const viecSX = sxMang(viecAll, 'viec');
  const viecRows = viecSX.map((r) => `<tr>
      <td class="so">#${esc(r.id)}</td>
      <td class="canh"><span class="trang-tt ${r.lop}">${esc(r.trangThai)}</span></td>
      <td class="canh">${esc(r.pb)}</td><td class="canh">${esc(r.agent)}</td>
      <td class="mo">${esc(r.noiDung.slice(0, 260))}</td><td class="mo">${esc(r.ketQua)}</td>
      <td class="so">${esc(String(r.luc).slice(0, 16).replace('T', ' '))}</td>
    </tr>`).join('') || `<tr><td colspan="7" class="mo">${viec.length ? 'Không khớp tìm kiếm.' : 'Chưa có việc nào.'}</td></tr>`;
  const viecSec = muc('VIỆC', 'viec', viecAll.length) + `<div class="bsl-cuon" data-bang="viec"><table class="bsl-bang" data-bang="viec">
    <thead><tr>${dauCot('viec', 'id', 'Mã', 'so')}${dauCot('viec', 'trangThai', 'Trạng thái')}${dauCot('viec', 'pb', 'Phòng ban')}${dauCot('viec', 'agent', 'Agent')}${dauCot('viec', 'noiDung', 'Nội dung')}${dauCot('viec', 'ketQua', 'Kết quả')}${dauCot('viec', 'luc', 'Giờ', 'so')}</tr></thead>
    <tbody>${viecRows}</tbody></table></div>`;

  // bảng 3: đơn hàng
  const donAll = don.map((x) => {
    const g = GOI_MAP[x.goi];
    return { luc: x.luc || '', khach: x.khach, goi: g ? g.ten : (x.goi || ''), gia: Number(x.gia) || 0, tt: x.trangThai, trangThai: TT_DON[x.trangThai] || x.trangThai, lop: x.trangThai === 'da-thu' ? 'xong' : x.trangThai === 'da-coc' ? 'dang-lam' : 'cho' };
  }).filter((r) => khop(r.khach, r.goi, r.trangThai));
  const donSX = sxMang(donAll, 'don');
  const donRows = donSX.map((r) => `<tr><td class="so">${esc(String(r.luc).slice(0, 10))}</td><td class="ten">${esc(r.khach)}</td><td>${esc(r.goi)}</td><td class="so">${fmtTien(r.gia)}</td><td class="canh"><span class="trang-tt ${r.lop}">${esc(r.trangThai)}</span></td></tr>`).join('')
    || `<tr><td colspan="5" class="mo">${don.length ? 'Không khớp tìm kiếm.' : 'Chưa có đơn hàng.'}</td></tr>`;
  const daThuTong = donAll.filter((r) => r.tt === 'da-thu').reduce((s, r) => s + r.gia, 0);
  const choThuTong = donAll.filter((r) => r.tt !== 'da-thu').reduce((s, r) => s + r.gia, 0);
  const donSec = muc('ĐƠN HÀNG &amp; DOANH THU', 'don', donAll.length) + `<div class="bsl-cuon" data-bang="don"><table class="bsl-bang" data-bang="don">
    <thead><tr>${dauCot('don', 'luc', 'Ngày', 'so')}${dauCot('don', 'khach', 'Khách hàng')}${dauCot('don', 'goi', 'Gói')}${dauCot('don', 'gia', 'Giá', 'so')}${dauCot('don', 'trangThai', 'Trạng thái')}</tr></thead>
    <tbody>${donRows}</tbody>
    <tfoot><tr><td colspan="2">Tổng (${donAll.length} đơn)</td><td colspan="3">Đã thu ${fmtTien(daThuTong)} · Chờ thu ${fmtTien(choThuTong)}</td></tr></tfoot></table></div>`;

  // bảng 4: phiên Claude Code
  const phienAll = (coServer ? phien : []).map((p) => ({
    cwd: p.cwd || 'Claude Code', model: p.model || '', trangThai: ttPhien[p.trangThai] || p.trangThai, lop: ttLopPhien[p.trangThai] || 'cho',
    pct: p.contextMax ? Math.min(100, Math.round((p.context / p.contextMax) * 100)) : -1,
    hd: (p.congCu || '') + (p.chiTiet ? ' · ' + p.chiTiet : ''), congCu: p.congCu || '', chiTiet: p.chiTiet || '', luc: p.luc || '',
  })).filter((r) => khop(r.cwd, r.model, r.hd, r.trangThai));
  const phienSX = sxMang(phienAll, 'phien');
  const phienSec = phienAll.length || (coServer && phien.length)
    ? muc('PHIÊN CLAUDE CODE', 'phien', phienAll.length) + `<div class="bsl-cuon" data-bang="phien"><table class="bsl-bang" data-bang="phien">
      <thead><tr>${dauCot('phien', 'cwd', 'Dự án')}${dauCot('phien', 'model', 'Model')}${dauCot('phien', 'trangThai', 'Trạng thái')}${dauCot('phien', 'pct', 'Ngữ cảnh', 'so')}${dauCot('phien', 'hd', 'Hoạt động gần nhất')}${dauCot('phien', 'luc', 'Giờ', 'so')}</tr></thead>
      <tbody>${phienSX.map((r) => `<tr><td class="ten">${esc(r.cwd)}</td><td class="canh">${esc(r.model)}</td><td class="canh"><span class="trang-tt ${r.lop}">${esc(r.trangThai)}</span></td><td class="so">${r.pct >= 0 ? r.pct + '%' : '—'}</td><td class="mo">${esc(r.congCu)}${r.chiTiet ? ' · ' + htmlTep(r.chiTiet) : ''}</td><td class="so">${esc(String(r.luc).slice(11, 19))}</td></tr>`).join('') || '<tr><td colspan="6" class="mo">Không khớp tìm kiếm.</td></tr>'}</tbody></table></div>` : '';

  // bảng 5: hoạt động gần đây
  const hdAll = suKien.slice(-30).map((ev) => ({
    luc: ev.luc || '', ten: ev.ten || 'Claude', congCu: ev.congCu || '', chiTiet: ev.chiTiet || '',
  })).filter((r) => khop(r.ten, r.congCu, r.chiTiet));
  const hdSX = sxMang(hdAll.slice().reverse(), 'hd');
  const hdSec = hdAll.length || (coServer && suKien.length)
    ? muc('HOẠT ĐỘNG GẦN ĐÂY', 'hd', hdAll.length) + `<div class="bsl-cuon" data-bang="hd"><table class="bsl-bang" data-bang="hd">
      <thead><tr>${dauCot('hd', 'luc', 'Giờ', 'so')}${dauCot('hd', 'ten', 'Ai')}${dauCot('hd', 'congCu', 'Công cụ')}${dauCot('hd', 'chiTiet', 'Chi tiết')}</tr></thead>
      <tbody>${hdSX.map((r) => `<tr><td class="so">${esc(String(r.luc).slice(11, 19))}</td><td class="canh">${esc(r.ten)}</td><td class="canh">${esc(r.congCu)}</td><td class="mo">${htmlTep(r.chiTiet)}</td></tr>`).join('') || '<tr><td colspan="4" class="mo">Không khớp tìm kiếm.</td></tr>'}</tbody></table></div>` : '';

  const gitSec = (coServer && gitInfo && !gitInfo.loi) ? muc('KHO MÃ (GIT)') + `<div class="bsl-cuon" data-bang="git"><table class="bsl-bang" data-bang="git">
    <tbody>
      <tr><td class="ten">Nhánh</td><td>${esc(gitInfo.nhanh)}</td></tr>
      <tr><td class="ten">Gợi ý</td><td class="mo">${esc(goiYGit(gitInfo))}</td></tr>
      <tr><td class="ten">File thay đổi</td><td class="mo">${gitInfo.thayDoi.length ? esc(gitInfo.thayDoi.join(' · ').slice(0, 300)) : 'sạch'}</td></tr>
      <tr><td class="ten">Commit gần nhất</td><td class="mo">${gitInfo.log.map((l) => `${esc(l.hash)} · ${esc(String(l.luc || '').slice(0, 16).replace('T', ' '))} · ${esc(l.moTa)}`).join('<br>')}</td></tr>
    </tbody></table></div>` : '';

  const html = kpiHtml + pbSec + viecSec + donSec + phienSec + hdSec + gitSec;
  const sig = cbHtml + html;
  if (sig === bslHtmlCu) return; // không đổi thì khỏi vẽ lại (giữ nguyên vị trí cuộn, bôi đen)
  bslHtmlCu = sig;
  const viTriCuon = {};
  kh.querySelectorAll('.bsl-cuon').forEach((e) => { if (e.dataset.bang) viTriCuon[e.dataset.bang] = e.scrollTop; });
  $('bsl-canhbao').innerHTML = cbHtml;
  $('bsl-than').innerHTML = html;
  kh.querySelectorAll('.bsl-cuon').forEach((e) => { if (e.dataset.bang && viTriCuon[e.dataset.bang]) e.scrollTop = viTriCuon[e.dataset.bang]; });
}
function datCheDo(cd) {
  hienDanhSach(false);
  cheDo = cd === 'bang' ? 'bang' : '3d';
  localStorage.setItem('phongh-che-do', cheDo);
  document.body.classList.toggle('che-do-bang', cheDo === 'bang');
  $('bang-so-lieu').classList.toggle('hien', cheDo === 'bang');
  const b = $('nut-cd-bang');
  if (b) {
    b.textContent = cheDo === 'bang' ? '🧊 Mô hình 3D' : '🧮 Bảng số liệu';
    b.title = cheDo === 'bang' ? 'Quay lại mô hình 3D' : 'Xem bảng số liệu (không có mô hình 3D)';
  }
  if (cheDo === 'bang') {
    $('ho-so').classList.remove('hien'); $('viec').classList.remove('hien'); $('dich-vu').classList.remove('hien');
    nhacMo = false; dvMo = false; dangXem = null;
    veBangSoLieu();
    if (coServer) { taiViec(); taiGit(); taiDon(); }
  }
}

/* ---------- lệnh copy cho tất cả việc đang chờ ---------- */
function taoLenhTatCa() {
  const choDs = viec.filter((v) => v.trangThai === 'cho');
  const capNhat = 'D:/MCP GOOGLE/marketing-ai-agent/phongh-town/phongh-office/tools/cap-nhat-viec.cjs';
  const dong = choDs.map((v) => `- #${v.id} — phòng ${v.phongBanTen}${v.agent ? ' · agent ' + v.agent : ''}: ${String(v.noiDung).replace(/\s+/g, ' ').slice(0, 220)}`).join('\n');
  return `Làm lần lượt ${choDs.length} việc PhongH đang chờ (cũ → mới, làm xong việc này mới sang việc kế):\n${dong}\n\n` +
    `Với mỗi việc: đọc file D:/MCP GOOGLE/marketing-ai-agent/phongh-town/phongh-office/du-lieu/viec/<id>.json (có sẵn "lenh" hướng dẫn trong đó), rồi chạy: node "${capNhat}" <id> dang-lam; dùng subagent phù hợp (slug gợi ý trong noiDung nếu có; chưa thuê thì báo tôi thuê trước); làm xong ghi sản phẩm ra file thật rồi chạy: node "${capNhat}" <id> xong "<tóm tắt + đường dẫn sản phẩm>". Lỗi thì: node "${capNhat}" <id> loi "<lỗi>".`;
}

/* ---------- xuất báo cáo Markdown ---------- */
function xuatBaoCao() {
  const d = new Date().toLocaleDateString('sv');
  const md = (s) => String(s == null ? '' : s).replace(/\|/g, '/').replace(/\r?\n/g, ' ');
  const ttTen = { cho: 'Chờ làm', 'dang-lam': 'Đang làm', xong: 'Xong', loi: 'Lỗi' };
  const ttDon = { 'bao-gia': 'Báo giá', 'da-coc': 'Đã cọc', 'da-thu': 'Đã thu' };
  const L = [`# Báo cáo Văn phòng PhongH — ${d}`, '', `## Việc (${viec.length})`, ''];
  if (viec.length) {
    L.push('| Mã | Trạng thái | Phòng ban | Agent | Nội dung | Kết quả |', '|---|---|---|---|---|---|');
    for (const v of viec) L.push(`| ${md(v.id)} | ${ttTen[v.trangThai] || md(v.trangThai)} | ${md(v.phongBanTen || v.phongBan)} | ${md(v.agent || '')} | ${md(String(v.noiDung || '').slice(0, 300))} | ${md(v.ketQua || '')} |`);
  } else L.push('(chưa có việc)');
  L.push('', '## Đơn hàng & doanh thu', '', `- Đã thu: ${fmtTien(tongDon.daThu)} · Chờ thu: ${fmtTien(tongDon.choThu)} · ${tongDon.soDon || don.length || 0} đơn`, '');
  if (don.length) {
    L.push('| Ngày | Khách hàng | Gói | Giá | Trạng thái |', '|---|---|---|---|---|');
    for (const x of don) { const g = GOI_MAP[x.goi]; L.push(`| ${md(String(x.luc || '').slice(0, 10))} | ${md(x.khach)} | ${md(g ? g.ten : x.goi)} | ${fmtTien(x.gia)} | ${ttDon[x.trangThai] || md(x.trangThai)} |`); }
  } else L.push('(chưa có đơn)');
  if (dungLuong && dungLuong.tong && dungLuong.tong.luot) {
    const t = dungLuong.tong;
    L.push('', '## Token Claude Code hôm nay', '', `- ${t.luot} lượt · vào ${fmtTok(t.vao)} · ra ${fmtTok(t.ra)} · cache đọc ${fmtTok(t.cacheDoc)} · ≈ $${(Number(t.tien) || 0).toFixed(2)}`);
  }
  const blob = new Blob([L.join('\n') + '\n'], { type: 'text/markdown;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `bao-cao-phongh-${d}.md`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  hienThongBao('<b>📥 Đã tải báo cáo</b>' + esc(a.download), 3000);
}

/* ---------- chụp ảnh văn phòng 3D ---------- */
function chupAnh() {
  try {
    C.renderer.render(C.scene, C.cam);
    const url = C.renderer.domElement.toDataURL('image/png');
    const d = new Date();
    const ten = 'phongh-toancanh-' + d.toLocaleDateString('sv').replace(/-/g, '') + '-' + String(d.getHours()).padStart(2, '0') + String(d.getMinutes()).padStart(2, '0') + '.png';
    const a = document.createElement('a');
    a.href = url; a.download = ten;
    document.body.appendChild(a); a.click(); a.remove();
    hienThongBao('<b>📸 Đã chụp ảnh văn phòng</b>' + esc(ten), 3000);
  } catch (e) { hienThongBao('<b>Không chụp được ảnh</b>' + esc(e.message), 3500, 'loi'); }
}

/* ---------- giao việc ---------- */
function hienThongBao(html, ms = 3500, kieu = '') {
  const tb = $('thong-bao');
  tb.innerHTML = html;
  tb.className = 'hien' + (kieu ? ' ' + kieu : '');
  tb.style.pointerEvents = 'auto';
  clearTimeout(tbHen);
  if (ms) tbHen = setTimeout(() => { tb.className = ''; tb.style.pointerEvents = 'none'; }, ms);
}

async function saoChep(text, xong) {
  try { await navigator.clipboard.writeText(text); }
  catch {
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
  }
  if (xong) hienThongBao('<b>📋 Đã copy</b>' + esc(xong), 2200);
}

/* ---------- xem tệp agent đang làm (ý tưởng từ my-virtual-office 0.24 trên GitHub) ---------- */
function duongTep(s) {
  s = String(s || '').trim();
  return /^[A-Za-z]:[\\/][^|<>"]+$/.test(s) && !/…$/.test(s) ? s : '';
}
function htmlTep(duong, nhan) {
  return duongTep(duong) ? `<button class="tep-mo" data-tep="${esc(duong)}" title="Bấm để xem tệp">${esc(nhan || duong)}</button>` : esc(nhan || duong);
}
async function moTep(duong) {
  $('xem-tep').classList.add('hien');
  $('xt-ten').textContent = '…';
  $('xt-duong').textContent = duong;
  $('xt-than').innerHTML = '<div class="trong">Đang đọc tệp…</div>';
  try {
    const r = await fetch('./api/tep?duong=' + encodeURIComponent(duong), { cache: 'no-store' });
    const j = await r.json();
    if (!r.ok || !j.ok) throw new Error(j.loi || ('HTTP ' + r.status));
    $('xt-ten').textContent = j.ten;
    $('xt-than').innerHTML = `<pre class="da-noi-dung">${esc(j.noiDung)}</pre>`;
  } catch (e) {
    $('xt-ten').textContent = 'Không đọc được';
    $('xt-than').innerHTML = `<div class="trong">${esc(e.message)}</div>`;
  }
}
async function taiHanMuc() {
  if (!coServer) return;
  try {
    const r = await fetch('./api/han-muc', { cache: 'no-store' });
    const j = await r.json();
    if (j && j.ok && j.hanMuc && j.hanMuc.ok) {
      hanMuc = j.hanMuc;
      veHudHanMuc();
      if (nhacMo) vePhien();
      if (cheDo === 'bang') veBangSoLieu();
    }
  } catch {}
}
function tgCon(ms) {
  const d = ms - Date.now();
  if (!d || d <= 0) return 'sắp đặt lại';
  const p = Math.round(d / 60000), h = Math.floor(p / 60);
  if (p < 60) return p + ' phút';
  return h >= 24 ? Math.floor(h / 24) + ' ngày ' + (h % 24) + 'h' : h + 'h ' + (p % 60) + 'p';
}
function veHudHanMuc() {
  const el = $('hud-hanmuc'); if (!el) return;
  if (!(hanMuc && hanMuc.ok)) { el.classList.remove('hien'); return; }
  const lop = hanMuc.phanTram5h <= 15 ? 'cam' : hanMuc.phanTram5h <= 30 ? 'vang' : '';
  el.className = 'hien' + (lop ? ' ' + lop : '');
  el.innerHTML = `<span>⚡ AI còn <b>${hanMuc.phanTram5h}%</b> (5h) / <b>${hanMuc.phanTramTuan}%</b> (tuần)</span>`;
  el.title = `Hạn mức MiniMax Token Plan · cửa sổ 5h còn ${hanMuc.phanTram5h}% (đặt lại sau ${tgCon(hanMuc.het5h)}) · tuần còn ${hanMuc.phanTramTuan}% (đặt lại sau ${tgCon(hanMuc.hetTuan)}) · cập nhật ${String(hanMuc.luc || '').slice(11, 16)} UTC`;
}

function nhanSangPhong(id, ms = 4000) {
  C.batPhong(id, true);
  clearTimeout(henSang[id]);
  henSang[id] = setTimeout(() => { if (chon !== id) C.batPhong(id, false); }, ms);
}

async function guiViec() {
  if ($('gv-gui').disabled) return;
  const noiDung = $('gv-noi-dung').value.trim();
  if (!noiDung) return;
  if (!coServer) {
    hienThongBao('<b>Chưa có server</b>Chạy <code>node tools\\serve.mjs</code> (hoặc double-click phongh-office\\chay.cmd) rồi mở lại trang.', 5000, 'loi');
    return;
  }
  const phongBan = $('gv-phong').value, agent = $('gv-agent').value || null;
  const canhBao = noiDung.length>2000 ? 'Nội dung quá 2.000 ký tự. Hãy rút gọn trước khi giao.' : quyTrinh.validate(noiDung,phongBan,agent);
  if (canhBao) { hienThongBao(esc(canhBao),5000,'loi'); return; }
  $('gv-gui').disabled = true;
  try {
    const r = await fetch('./api/viec', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phongBan, agent, noiDung }) });
    const j = await r.json();
    if (!r.ok || !j.ok) throw new Error(j.loi || ('HTTP ' + r.status));
    viec.unshift({ ...j.viec, lenh: j.lenh });
    capNhatBadge();
    $('gv-noi-dung').value = '';
    nhanSangPhong(phongBan, 4500);
    hienThongBao(`<b>✓ Đã giao việc #${esc(j.viec.id)} cho phòng ${esc(j.viec.phongBanTen)}</b>Dán lệnh dưới vào Claude Code để agent làm việc này.<br><button id="tb-copy">📋 Copy lệnh cho Claude Code</button>`, 10000);
    const nut = $('tb-copy');
    if (nut) nut.onclick = () => saoChep(j.lenh, 'Đã copy lệnh — dán vào Claude Code');
    if (nhacMo) veViec();
  } catch (e) {
    hienThongBao('<b>Không giao được việc</b>' + esc(e.message), 4500, 'loi');
  }
  $('gv-gui').disabled = false;
}

/* ---------- hoạt động thật từ hook Claude Code ---------- */
function themHoatDong(ev) {
  suKien.push(ev);
  if (suKien.length > 200) suKien.shift();
  const ds = $('hd-ds');
  const d = document.createElement('div'); d.className = 'hd';
  d.innerHTML = `<span class="t">${esc(String(ev.luc || '').slice(11, 19))}</span><span class="ai">[${esc(ev.ten || 'Claude')}]</span><span class="n">${esc(ev.congCu)}${ev.chiTiet ? ' · ' + htmlTep(ev.chiTiet) : ''}</span>`;
  ds.prepend(d);
  while (ds.children.length > 10) ds.lastChild.remove();
  $('hd-nho').classList.add('hien');
  $('hd-dem').textContent = suKien.length;
  if (ev.phong) {
    nhanSangPhong(ev.phong, 4000);
    const a = nv[ev.phong];
    if (a) C.datBong(a, ev.congCu + (ev.chiTiet ? ' · ' + ev.chiTiet.slice(0, 40) : ''), 2300);
  }
}

function fmtTok(n) {
  n = Number(n) || 0;
  return n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e3 ? Math.round(n / 1e3) + 'k' : String(n);
}
function capNhatNutAmThanh() {
  const b = $('nut-amthanh'); if (!b) return;
  b.textContent = amThanh ? '🔊' : '🔇';
  b.title = amThanh ? 'Âm thanh: bật (bấm để tắt)' : 'Âm thanh: tắt (bấm để bật)';
}
function keu(loai) {
  if (!amThanh) return;
  try {
    amCtx = amCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (amCtx.state === 'suspended') amCtx.resume().catch(() => {});
    const now = amCtx.currentTime;
    const not = loai === 'duyet' ? [[880, 0], [660, 0.16], [880, 0.32]] : [[660, 0], [990, 0.13]];
    for (const [f, t] of not) {
      const o = amCtx.createOscillator(), g = amCtx.createGain();
      o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, now + t);
      g.gain.exponentialRampToValueAtTime(0.09, now + t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + t + 0.16);
      o.connect(g).connect(amCtx.destination);
      o.start(now + t); o.stop(now + t + 0.2);
    }
  } catch {}
}
function capNhatChipDuyet() {
  const b = $('cb-duyet'); if (!b) return;
  const so = phien.filter((p) => p.trangThai === 'cho-duyet').length;
  b.classList.toggle('hien', so > 0);
  if (so) b.textContent = '⏳ Chờ bạn duyệt' + (so > 1 ? ' (' + so + ')' : '');
}
function capNhatPhien(ds, dl) {
  for (const p of ds) {
    if (p.trangThai === 'cho-duyet') {
      const k = p.id + '|' + p.luc;
      if (!daBaoDuyet.has(k)) {
        daBaoDuyet.add(k);
        keu('duyet');
        hienThongBao(`<b>⏳ Claude Code đang chờ bạn duyệt</b>${esc(p.cwd || 'phiên ' + p.id)} · ${esc(p.congCu || '')}${p.chiTiet ? ' · ' + esc(p.chiTiet) : ''}`, 9000);
      }
    }
    if (p.trangThai === 'xong' && trangThaiPhienTruoc[p.id] && trangThaiPhienTruoc[p.id] !== 'xong') keu('xong');
  }
  for (const p of ds) trangThaiPhienTruoc[p.id] = p.trangThai;
  if (daBaoDuyet.size > 200) daBaoDuyet = new Set();
  const sig = JSON.stringify([ds.map((p) => [p.id, p.trangThai, p.luc, p.context]), dl && dl.tong]);
  if (sig === phienSig) return;
  phienSig = sig; phien = ds; dungLuong = dl || null;
  capNhatChipDuyet();
  if (nhacMo) vePhien();
  if (cheDo === 'bang') veBangSoLieu();
}

async function pollSuKien() {
  if (!coServer) return;
  try {
    const r = await fetch(hookSan ? './api/su-kien?since=' + hookTong : './api/su-kien', { cache: 'no-store' });
    if (!r.ok) return;
    const j = await r.json();
    if (j.phien || j.dungLuong !== undefined) capNhatPhien(j.phien || [], j.dungLuong);
    if (nhacMo && Date.now() - gitLuc > 15000) taiGit();
    if (!hookSan) { hookSan = true; hookTong = j.tong || 0; return; } // lần đầu: chỉ lấy mốc, không đổ log cũ
    if (!j.tong || j.tong <= hookTong) return;
    hookTong = j.tong;
    for (const ev of j.suKien || []) themHoatDong(ev);
    if (nhacMo) moDh ? veViec() : veHoatDong();
    if (cheDo === 'bang') veBangSoLieu();
  } catch {}
}

/* ---------- trạng thái kho mã (git) ---------- */
function veGitHtml() {
  if (!coServer) return '';
  const g = gitInfo;
  const dau = `<h5>KHO MÃ (GIT) <button data-git-refresh="1" title="Tải lại">↻</button>${g && g.url ? `<a href="${esc(g.url)}" target="_blank" rel="noopener">GitHub ↗</a>` : ''}</h5>`;
  if (!g) return `<div class="git-hop">${dau}<div class="dong">Đang đọc git…</div></div>`;
  if (g.loi) return `<div class="git-hop">${dau}<div class="dong">Lỗi: ${esc(g.loi)}</div></div>`;
  return `<div class="git-hop">${dau}
    <div class="dong">Nhánh <b>${esc(g.nhanh)}</b> · ${g.thayDoi.length ? `<b>${g.thayDoi.length}</b> file thay đổi` : 'sạch'}${g.truoc ? ` · <b>${g.truoc}</b> commit chưa đẩy` : ''}${g.sau ? ` · <b>${g.sau}</b> commit chờ kéo` : ''}</div>
    <div class="dong">Gợi ý: ${esc(goiYGit(g))}</div>
    ${g.thayDoi.slice(0, 6).map((d) => `<div class="dong">${esc(d)}</div>`).join('')}${g.thayDoi.length > 6 ? `<div class="dong">… +${g.thayDoi.length - 6} file</div>` : ''}
    ${g.log.map((l) => `<div class="dong">${esc(l.hash)} · ${esc(String(l.luc || '').slice(0, 16).replace('T', ' '))} · ${esc(l.moTa)}</div>`).join('')}
  </div>`;
}
function goiYGit(g) {
  if (g.truoc) return `có ${g.truoc} commit chưa đẩy — bấm ☁ Đồng bộ hoặc git push`;
  if (g.sau) return `có ${g.sau} commit trên GitHub chưa kéo về — server tự pull khi đồng bộ`;
  if (g.thayDoi.length) return `còn ${g.thayDoi.length} file chưa commit`;
  return 'kho mã sạch, khớp với GitHub';
}
async function taiGit(ve) {
  if (!coServer) return;
  try {
    const r = await fetch('./api/git', { cache: 'no-store' });
    const j = await r.json();
    gitInfo = j && j.ok ? j.git : { loi: (j && j.loi) || 'không đọc được git' };
  } catch { gitInfo = { loi: 'không kết nối được server' }; }
  gitLuc = Date.now();
  if ((ve || nhacMo) && nhacMo) veGit();
  if (cheDo === 'bang') veBangSoLieu();
}

/* ---------- DỊCH VỤ & ĐƠN HÀNG (kiếm tiền) ---------- */
const TT_DON = { 'bao-gia': 'ĐÃ BÁO GIÁ', 'da-coc': 'ĐÃ CỌC', 'da-thu': 'ĐÃ THU TIỀN' };
const fmtTien = (n) => (Number(n) || 0).toLocaleString('vi-VN') + ' đ';

function moDichVu() {
  dvMo = true;
  $('ho-so').classList.remove('hien');
  $('viec').classList.remove('hien');
  nhacMo = false; dangXem = null;
  $('dich-vu').classList.add('hien');
  veDichVu();
  if (coServer) taiDon();
}
function dongDichVu() { dvMo = false; $('dich-vu').classList.remove('hien'); }

async function taiDon() {
  if (!coServer) return;
  try {
    const r = await fetch('./api/don', { cache: 'no-store' });
    if (!r.ok) return;
    const j = await r.json();
    if (!j.ok) return;
    don = j.don || [];
    tongDon = j.tong || tongDon;
    capNhatBadge();
    if (dvMo) veDichVu();
  } catch {}
}

function veDichVu() {
  const kq = $('dv-than'); if (!kq) return;
  const co = (goi) => goi.agents.filter((s) => daThue.includes(s)).length;
  const tips = `<div class="goi-tips"><h5>5 BƯỚC KIẾM TIỀN (từ nghiên cứu thị trường AI agency 2026)</h5><ol>${KINH_TIPS.map((t) => `<li>${esc(t)}</li>`).join('')}</ol><div class="nguon">Nguồn &amp; số liệu tham khảo: <b>phongh-office/NGHIEN-CUU.md</b> — giá là gợi ý, tự điều chỉnh theo khách hàng và thị trường của bạn.</div></div>`;
  const goiHtml = GOI.map((g) => {
    const n = g.agents.length, da = co(g);
    return `<div class="goi-the">
      <div class="dau"><span class="bieu">${g.icon}</span><div><div class="ten">${esc(g.ten)}</div><div class="meta">${esc(g.thoiGian)} · <span class="gia">${esc(g.gia)}</span></div></div></div>
      <div class="mo">${esc(g.moTa)}</div>
      <ol>${g.buoc.map((b) => `<li>${esc(b)}</li>`).join('')}</ol>
      <div>${g.agents.map((a) => `<span class="chip">${esc(a)}</span>`).join('')}</div>
      <div class="meta">Đầu ra: ${g.dauRa.map(esc).join(' · ')}</div>
      <div class="meta">Nghiệm thu: ${esc(g.chuan)}</div>
      <div class="nut-hang">
        <button class="nut-bam" data-gui-goi="${esc(g.id)}"${dangGuiGoi ? ' disabled' : ''}>${dangGuiGoi === g.id ? 'Đang giao…' : '➕ Giao gói vào hàng đợi'}</button>
        <button class="nut-bam" data-thue-goi="${esc(g.id)}"${(!coServer || dangThueGoi) ? ' disabled' : ''}>${dangThueGoi === g.id ? 'Đang thuê đội…' : `🧑‍💼 Thuê đội của gói (${da}/${n})`}</button>
      </div>
    </div>`;
  }).join('');

  const dsDon = don.map((d) => {
    const g = GOI_MAP[d.goi];
    const tt = d.trangThai === 'da-thu' ? 'xong' : d.trangThai === 'da-coc' ? 'dang-lam' : 'cho';
    return `<div class="don-dong">
      <span class="trang-tt ${tt}">${TT_DON[d.trangThai] || esc(d.trangThai)}</span>
      <span class="ten">${esc(d.khach)} <span class="meta">· ${esc(g ? g.ten : (d.goi || 'khác'))}</span></span>
      <span class="gia">${fmtTien(d.gia)}</span>
      <span class="ngay">${esc(String(d.luc || '').slice(0, 10))}</span>
      ${coServer && d.trangThai !== 'da-thu' ? `<button class="nut-bam" data-don-tiep="${esc(d.id)}">${d.trangThai === 'bao-gia' ? '→ Đã cọc' : '→ Đã thu'}</button>` : ''}
    </div>`;
  }).join('') || `<div class="trong">${coServer ? 'Chưa có đơn nào. Ghi đơn đầu tiên ở ô trên.' : 'Chưa có đơn nào được đồng bộ.'}</div>`;
  const tongHtml = `<div class="don-tong"><span>Đã thu: <b>${fmtTien(tongDon.daThu)}</b></span><span>Chờ thu: <b>${fmtTien(tongDon.choThu)}</b></span><span>${tongDon.soDon || don.length || 0} đơn</span></div>`;
  const donHtml = !coServer
    ? (don.length ? tongHtml + dsDon + '<div class="trong">Bản trên GitHub Pages — chỉ xem. Ghi / sửa đơn cần chạy server local (<code>node tools\\serve.mjs</code>).</div>' : '<div class="trong">Chưa có đơn nào được đồng bộ. Ghi đơn cần chạy server local (<code>node tools\\serve.mjs</code>).</div>')
    : tongHtml + `<div class="don-form">
        <input id="don-khach" placeholder="Tên khách hàng" autocomplete="off">
        <select id="don-goi">${GOI.map((g) => `<option value="${esc(g.id)}">${esc(g.icon)} ${esc(g.ten)}</option>`).join('')}<option value="khac">Khác / khác gói</option></select>
        <input id="don-gia" type="number" min="0" step="100000" placeholder="Giá (đ)">
        <select id="don-tt">${Object.entries(TT_DON).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select>
        <button class="nut-bam" data-luu-don="1">＋ Lưu đơn</button>
      </div>` + dsDon;

  kq.innerHTML = tips +
    `<div class="dv-hang"><span class="dv-muc">GÓI DỊCH VỤ BÁN ĐƯỢC (${GOI.length})</span><input id="dv-khach" placeholder="Khách hàng cho gói (tuỳ chọn)" autocomplete="off"></div>` +
    `<div class="goi-luoi">${goiHtml}</div>` +
    `<div class="dv-muc">ĐƠN HÀNG &amp; DOANH THU</div>` + donHtml;
}

async function guiGoi(id) {
  if (!coServer) { hienThongBao('<b>Chưa có server</b>Chạy <code>node tools\\serve.mjs</code> rồi mở lại trang.', 4500, 'loi'); return; }
  const g = GOI_MAP[id]; if (!g) return;
  const khach = ($('dv-khach') && $('dv-khach').value.trim()) || '';
  const noiDung = taoNoiDungGoi(g, khach);
  dangGuiGoi = id; veDichVu();
  try {
    const r = await fetch('./api/viec', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phongBan: g.phongBan[0], agent: null, noiDung }) });
    const j = await r.json();
    if (!r.ok || !j.ok) throw new Error(j.loi || ('HTTP ' + r.status));
    viec.unshift({ ...j.viec, lenh: j.lenh });
    capNhatBadge();
    nhanSangPhong(g.phongBan[0], 4500);
    hienThongBao(`<b>✓ Đã giao gói ${esc(g.ten)} — việc #${esc(j.viec.id)}</b>Dán lệnh dưới vào Claude Code để làm.<br><button id="tb-copy">📋 Copy lệnh cho Claude Code</button>`, 10000);
    const nut = $('tb-copy'); if (nut) nut.onclick = () => saoChep(j.lenh, 'Đã copy lệnh — dán vào Claude Code');
  } catch (e) { hienThongBao('<b>Không giao được gói</b>' + esc(e.message), 4500, 'loi'); }
  dangGuiGoi = null; veDichVu();
}

async function thueGoi(id) {
  if (!coServer) return;
  const g = GOI_MAP[id]; if (!g) return;
  dangThueGoi = id; veDichVu();
  let ok = 0; const loi = [];
  for (const pb of g.phongBan) {
    try {
      const r = await fetch('./api/thue', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phongBan: pb }) });
      const j = await r.json();
      if (j && j.daCai) { daThue = [...new Set([...daThue, ...j.daCai])]; ok += j.daCai.length; }
      if (j && j.loi && j.loi.length) loi.push(j.loi[0]);
      if (!r.ok) loi.push(j && j.loi ? String(j.loi).slice(0, 80) : 'HTTP ' + r.status);
    } catch (e) { loi.push(pb + ': ' + e.message); }
  }
  dangThueGoi = null;
  if (loi.length && !ok) hienThongBao('<b>Không thuê được đội của gói</b>' + esc(loi[0]), 5000, 'loi');
  else hienThongBao(`<b>✓ Đã thuê đội gói ${esc(g.ten)} — ${ok} agent</b>${loi.length ? esc(loi.length + ' lỗi, vd: ' + loi[0]) : 'Đã cài vào .claude\\agents\\phongh\\ — mở phiên Claude Code mới để dùng.'}`, 5000, loi.length ? 'loi' : '');
  veDichVu();
  if (dangXem) veLaiHoSo();
  capNhatBadge();
}

async function luuDon() {
  const khach = ($('don-khach') && $('don-khach').value.trim()) || '';
  if (!khach) { hienThongBao('<b>Thiếu tên khách</b>Nhập tên khách hàng rồi bấm Lưu đơn.', 2800, 'loi'); return; }
  const goi = $('don-goi').value, gia = Number($('don-gia').value || 0), trangThai = $('don-tt').value;
  try {
    const r = await fetch('./api/don', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ khach, goi, gia, trangThai }) });
    const j = await r.json();
    if (!r.ok || !j.ok) throw new Error(j.loi || ('HTTP ' + r.status));
    don = j.don; tongDon = j.tong; veDichVu();
    hienThongBao(`<b>✓ Đã lưu đơn của ${esc(khach)}</b>${fmtTien(gia)} · ${TT_DON[trangThai]}`, 2600);
  } catch (e) { hienThongBao('<b>Không lưu được đơn</b>' + esc(e.message), 4000, 'loi'); }
}

async function donTiep(id) {
  const d = don.find((x) => x.id === id); if (!d) return;
  const next = d.trangThai === 'bao-gia' ? 'da-coc' : 'da-thu';
  try {
    const r = await fetch('./api/don', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, trangThai: next }) });
    const j = await r.json();
    if (!r.ok || !j.ok) throw new Error(j.loi || ('HTTP ' + r.status));
    don = j.don; tongDon = j.tong; veDichVu();
    hienThongBao(`<b>Đơn ${esc(d.khach)} → ${TT_DON[next]}</b>${fmtTien(d.gia)}`, 2200);
  } catch (e) { hienThongBao('<b>Không cập nhật được đơn</b>' + esc(e.message), 4000, 'loi'); }
}

function giaoNhanh(phongId, slug) {
  $('ho-so').classList.remove('hien');
  dangXem = null;
  chonPhong(phongId);
  $('gv-agent').value = slug;
  setTimeout(() => { $('gv-noi-dung').focus(); }, 50);
  hienThongBao(`<b>Đã chọn agent ${esc(slug)}</b>Gõ việc ở ô dưới rồi bấm ➤ (hoặc Enter).`, 3200);
}

/* ---------- chọn phòng ban / agent ở ô giao việc ---------- */
function dienPhongSelect() {
  $('gv-phong').innerHTML = PHONG.map((p) => `<option value="${esc(p.id)}">${esc(p.emoji)} ${esc(p.ten)} (${p.soAgent})</option>`).join('');
  dienAgentSelect();
}
function dienAgentSelect() {
  const pb = layPhongBan($('gv-phong').value);
  $('gv-agent').innerHTML = '<option value="">Cả phòng ban (tự chọn agent)</option>' +
    (pb ? pb.agents.map((a) => `<option value="${esc(a.slug)}">${esc(a.emoji || '🤖')} ${esc(a.ten)}</option>`).join('') : '');
}

/* ---------- nối sự kiện ---------- */
function hienDanhSach(mo) {
  $('bang-phong-ban').classList.toggle('mo', mo);
  $('nut-phong').setAttribute('aria-expanded', String(mo));
}
$('nut-phong').onclick = () => hienDanhSach(!$('bang-phong-ban').classList.contains('mo'));
$('ds-phong-ban').onclick = (e) => {
  const the = e.target.closest('.the-pb'); if (!the) return;
  hienDanhSach(false);
  if (the.dataset.agent) moAgent(the.dataset.phong, the.dataset.agent);
  else moPhong(the.dataset.phong);
};
$('hd-ds').onclick = (e) => {
  const tep = e.target.closest('[data-tep]'); if (tep) moTep(tep.dataset.tep);
};
$('xt-dong').onclick = () => $('xem-tep').classList.remove('hien');
$('o-tim').oninput = (e) => veTimKiem(e.target.value);
$('hs-than').addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target && e.target.id === 'chat-o') {
    const b = $('hs-than').querySelector('[data-chat-gui]'); if (b) b.click();
  }
});
$('hs-than').onclick = (e) => {
  const quay = e.target.closest('[data-quay]');
  if (quay) { moPhong(quay.dataset.quay); return; }
  const doc = e.target.closest('[data-doc]');
  if (doc) { docFile(doc.dataset.doc, doc); return; }
  const ch = e.target.closest('[data-chat-gui]');
  if (ch) { guiChat(ch.dataset.chatGui, ch.dataset.chatPhong); return; }
  const tPb = e.target.closest('[data-thue-pb]');
  if (tPb) { thue(tPb.dataset.thuePb); return; }
  const tAg = e.target.closest('[data-thue-agent]');
  if (tAg) { thue(tAg.dataset.thuePhong, tAg.dataset.thueAgent); return; }
  const tG = e.target.closest('[data-giao-agent]');
  if (tG) { giaoNhanh(tG.dataset.giaoPhong, tG.dataset.giaoAgent); return; }
  const the = e.target.closest('.agent-the');
  if (the && chon) moAgent(chon, the.dataset.agent, true);
};
$('hs-dong').onclick = () => {
  $('ho-so').classList.remove('hien');
  if (chon) C.batPhong(chon, false);
  chon = null; dangXem = null;
  C.datLaiToanCanh();
  veDanhSachPhong();
};
$('nut-toancanh').onclick = () => {
  $('ho-so').classList.remove('hien');
  if (chon) C.batPhong(chon, false);
  chon = null; dangXem = null;
  C.datLaiToanCanh();
  veDanhSachPhong();
};
function moViec() {
  $('ho-so').classList.remove('hien'); $('dich-vu').classList.remove('hien'); dvMo = false; dangXem = null;
  nhacMo = true; $('viec').classList.add('hien'); veViec(); if (coServer) { taiViec(); taiGit(); }
}
$('nut-viec').onclick = moViec;
$('cb-duyet').onclick = moViec;
$('vc-dong').onclick = () => { nhacMo = false; $('viec').classList.remove('hien'); };
$('vc-than').onclick = (e) => {
  const tep = e.target.closest('[data-tep]');
  if (tep) { moTep(tep.dataset.tep); return; }
  const jump = e.target.closest('[data-dept],[data-status]');
  if (jump) {
    if (jump.dataset.dept) { $('vc-pb').value = jump.dataset.dept; $('vc-tim').value = ''; }
    locViec = jump.dataset.status || 'tat-ca';
    moDh = false;
    kanban = false;
    veViec();
    $('vc-ds').scrollIntoView({block:'nearest'});
    return;
  }
  const chuyen = e.target.closest('[data-chuyen]');
  if (chuyen) {
    const sel = chuyen.parentElement.querySelector('select');
    if (!sel.value) { sel.focus(); return; }
    const v = viec.find(v=>String(v.id)===chuyen.dataset.chuyen && v.trangThai==='xong');
    if (!v || !coServer) return;
    const o = $('gv-noi-dung');
    if (o.value.trim() && !confirm('Thay nội dung đang soạn bằng bản bàn giao?')) return;
    $('vc-dong').click();
    datCheDo('3d');
    chonPhong(sel.value);
    o.value = 'Tiếp nhận việc #' + v.id + ' từ ' + (v.phongBanTen || v.phongBan) + '. Nội dung: ' + v.noiDung +
      (v.ketQua ? '. Kết quả: ' + v.ketQua : '') + '. Bước tiếp theo: ';
    o.focus();
    o.setSelectionRange(o.value.length,o.value.length);
    return;
  }
  if (e.target.closest('[data-git-refresh]')) { taiGit(true); return; }
  const loc = e.target.closest('[data-loc-viec]');
  if (loc) { locViec = loc.dataset.locViec; veViec(); return; }
  const het = e.target.closest('[data-copy-het]');
  if (het) { saoChep(taoLenhTatCa(), 'Đã copy lệnh làm tất cả việc đang chờ — dán vào Claude Code'); return; }
  const b = e.target.closest('[data-copy-viec]'); if (!b) return;
  const v = viec.find((x) => x.id === b.dataset.copyViec);
  if (v && v.lenh) saoChep(v.lenh, 'Đã copy lệnh cho Claude Code — dán vào Claude Code');
};
$('gv-phong').onchange = dienAgentSelect;
const quyTrinh = ganQuyTrinh(()=>viec,(dept,slug,content)=>{
  const input=$('gv-noi-dung');
  if (input.value.trim() && !confirm('Thay bản nháp ở ô giao việc bằng bước này?')) return false;
  if ($('viec').classList.contains('hien')) $('vc-dong').click();
  datCheDo('3d');
  hienDanhSach(false);
  chonPhong(dept);
  $('gv-agent').value=slug;
  input.value=content;
  setTimeout(()=>{input.focus();input.setSelectionRange(content.length,content.length);},0);
  return true;
});
ganKho(C,quyTrinh.open);
$('gv-gui').onclick = guiViec;
$('nut-dichvu').onclick = moDichVu;
$('dv-dong').onclick = dongDichVu;
$('dv-than').onclick = (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.guiGoi) guiGoi(b.dataset.guiGoi);
  else if (b.dataset.thueGoi) thueGoi(b.dataset.thueGoi);
  else if (b.dataset.luuDon) luuDon();
  else if (b.dataset.donTiep) donTiep(b.dataset.donTiep);
};
$('gv-noi-dung').addEventListener('keydown', (e) => { if (e.key === 'Enter') guiViec(); });
$('nut-amthanh').onclick = () => {
  amThanh = !amThanh;
  localStorage.setItem('phongh-am', amThanh ? '1' : '0');
  capNhatNutAmThanh();
  if (amThanh) keu('xong');
};
capNhatNutAmThanh();
$('nut-anh').onclick = chupAnh;
$('nut-cd-bang').onclick = () => datCheDo(cheDo === 'bang' ? '3d' : 'bang');
$('bsl-tim').oninput = (e) => { bslTim = e.target.value.trim().toLowerCase(); veBangSoLieu(); };
$('bsl-tai').onclick = () => { if (coServer) { taiViec(); taiDon(); taiGit(); } else taiTrangThaiCong(); veBangSoLieu(); };
$('bsl-than').onclick = (e) => {
  const tep = e.target.closest('[data-tep]');
  if (tep) { moTep(tep.dataset.tep); return; }
  const th = e.target.closest('th[data-sx]');
  if (th) {
    const [bang, k] = th.dataset.sx.split(':');
    const cu = sapXep[bang];
    sapXep[bang] = cu && cu.k === k ? { k, giam: !cu.giam } : { k, giam: true };
    veBangSoLieu(); return;
  }
  const csv = e.target.closest('[data-csv]');
  if (csv) { xuatCsvBang(csv.dataset.csv); return; }
};
$('vc-xuat').onclick = xuatBaoCao;
$('gv-mau').onclick = () => {
  const kh = $('mau-viec'); const mo = !kh.classList.contains('hien');
  if (mo && !kh.innerHTML) kh.innerHTML = MAU_VIEC.map((m, i) => `<button data-mau="${i}">${m.icon} ${esc(m.ten)}</button>`).join('');
  kh.classList.toggle('hien', mo);
  $('gv-mau').classList.toggle('chon', mo);
};
$('mau-viec').onclick = (e) => {
  const b = e.target.closest('[data-mau]'); if (!b) return;
  const m = MAU_VIEC[Number(b.dataset.mau)]; if (!m) return;
  $('gv-phong').value = m.phong; dienAgentSelect();
  $('gv-noi-dung').value = m.noiDung;
  $('mau-viec').classList.remove('hien'); $('gv-mau').classList.remove('chon');
  $('gv-noi-dung').focus();
};
document.addEventListener('keydown', (e) => {
  const t = e.target || {};
  const dangNhap = /INPUT|TEXTAREA|SELECT/.test(t.tagName || '') || t.isContentEditable;
  if (e.key === 'Escape') {
    if ($('xem-tep').classList.contains('hien')) { $('xem-tep').classList.remove('hien'); }
    else if ($('viec').classList.contains('hien')) { nhacMo = false; $('viec').classList.remove('hien'); }
    else if (dvMo) dongDichVu();
    else if ($('ho-so').classList.contains('hien')) $('hs-dong').click();
    return;
  }
  if (dangNhap || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === '/') { e.preventDefault(); datCheDo('3d'); hienDanhSach(true); $('o-tim').focus(); }
  else if (e.key === 'v' || e.key === 'V') moViec();
  else if (e.key === 'd' || e.key === 'D') moDichVu();
  else if (e.key === 'b' || e.key === 'B') datCheDo(cheDo === 'bang' ? '3d' : 'bang');
});
$('nut-dongbo').onclick = async () => {
  if (!coServer) { hienThongBao('<b>☁ Bản GitHub Pages</b>Chỉ xem dữ liệu đã đồng bộ. Đồng bộ cần chạy server local.', 4000); return; }
  if (dongBo.dangChay) { hienThongBao('<b>☁ Đang đồng bộ…</b>Đợi vài giây nhé.', 1800); return; }
  dongBo = { ...dongBo, dangChay: true }; capNhatNutDongBo();
  try {
    const r = await fetch('./api/dong-bo', { method: 'POST' });
    const j = await r.json();
    dongBo = (j && j.dongBo) || { ...dongBo, dangChay: false, ok: false, loi: 'HTTP ' + r.status };
    capNhatNutDongBo();
    if (dongBo.ok) { hienThongBao('<b>☁ Đã đồng bộ lên GitHub</b>Bản Pages sẽ giống local sau ~1 phút.', 3500); taiViec(); }
    else hienThongBao('<b>☁ Không đồng bộ được</b>' + esc(dongBo.loi || 'lỗi không rõ'), 5000, 'loi');
  } catch (e) {
    dongBo = { ...dongBo, dangChay: false, ok: false, loi: e.message }; capNhatNutDongBo();
    hienThongBao('<b>☁ Không đồng bộ được</b>' + esc(e.message), 4000, 'loi');
  }
};
C.datChonPhong((p) => moPhong(p.id));

/* ---------- lúc rảnh: trưởng phòng đi lại trong phòng rồi về bàn ---------- */
function nguoiRong(a, now) {
  if (a.duong.length || now < a.henIdle) return;
  const p = layPhong(a.phong);
  if (!p) return;
  if (a.oBan) {
    const x = p.x + rand(-4.0, 4.0), z = p.z + rand(-2.4, -0.9);
    a.oBan = false; a.henIdle = now + 30000;
    C.diTheo(a, [{ x, z }], () => { a.henIdle = performance.now() + rand(1200, 3200); });
  } else {
    a.henIdle = now + 30000;
    C.diTheo(a, [viTriBan(p)], () => { a.oBan = true; a.henIdle = performance.now() + rand(4000, 9000); });
  }
}

/* ---------- khởi động ---------- */
$('ts-phong').textContent = PHONG.length;
$('ts-agent').textContent = TONG_AGENT;
$('ts-pill').textContent = PHONG.length + ' PHÒNG BAN · ' + TONG_AGENT + ' AGENT';
$('o-tim').placeholder = 'Tìm agent (' + TONG_AGENT + ')…';
veDanhSachPhong();
veBangPhong();
dienPhongSelect();
datCheDo(cheDo);
setTimeout(() => { $('hong-dan').style.display = 'none'; }, 14000);

/* dò server cục bộ: có thì bật giao việc / thuê phòng ban / hoạt động thật */
(async function thuServer() {
  if (!/\.github\.io$/i.test(location.hostname)) { // bản trên GitHub Pages: không có server cục bộ
    try {
      const r = await fetch('./api/viec', { cache: 'no-store' });
      const j = r.ok ? await r.json() : null;
      if (j && j.ok) {
        coServer = true;
        viec = j.viec || [];
        daThue = j.daThue || [];
        if (j.dongBo) dongBo = j.dongBo;
        capNhatBadge();
        pollSuKien();
        setInterval(taiViec, 4000);
        setInterval(pollSuKien, 2500);
        taiHanMuc();
        setInterval(taiHanMuc, 60000);
      }
    } catch {}
  }
  if (!coServer) await taiTrangThaiCong(); // Pages / không có server: đọc dữ liệu đã đồng bộ (chỉ xem)
  capNhatNutDongBo();
})();

let truoc = performance.now();
function vong() {
  requestAnimationFrame(vong);
  const now = performance.now();
  const dt = Math.min(0.1, (now - truoc) / 1000); truoc = now;
  for (const a of Object.values(nv)) if (!a.henIdle) a.henIdle = now + rand(1500, 9000);
  C.capNhat(dt, now / 1000, now, cheDo === '3d' && !$('kho')?.open);
  for (const a of Object.values(nv)) nguoiRong(a, now);
}
vong();

window.__phongh = { PHONG, PHONG_BAN, NGUON, GOI, C, moPhong, moAgent, chonPhong, guiViec, taiViec, saoChep,
  moDichVu, guiGoi, thueGoi, luuDon, donTiep, taiDon,
  get coServer() { return coServer; }, get viec() { return viec; }, get daThue() { return daThue; },
  get don() { return don; }, get tongDon() { return tongDon; },
  get dongBo() { return dongBo; }, get phien() { return phien; }, get dungLuong() { return dungLuong; },
  get gitInfo() { return gitInfo; }, get chatTheo() { return chatTheo; }, get amThanh() { return amThanh; },
  get cheDo() { return cheDo; }, datCheDo, xuatCsvBang, get hanMuc() { return hanMuc; }, moTep };
