/* PhongH — Văn phòng AI 3D: 18 phòng ban, 269 agent thật (agency-agents) + Giao việc thật + Thuê phòng ban */
import { $, esc, PHONG, PHONG_BAN, NGUON, TONG_AGENT, layPhong, layPhongBan, viTriBan, rand } from './cau-hinh.js';
import { khoiTaoCanh } from './canh.js';

const C = khoiTaoCanh();
const nv = C.nhan;
const PB_MAP = Object.fromEntries(PHONG_BAN.map((pb) => [pb.id, pb]));

let chon = null;            // id phòng ban đang xem
let dangXem = null;         // { phong, slug } đang mở trong cửa sổ hồ sơ
let dangCai = null;         // khoá đang cài agent (phòng ban id hoặc slug)
let viec = [], daThue = [], suKien = [];
let coServer = false, nhacMo = false, hookTong = 0, tbHen = null;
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

/* ---------- bảng số trên từng phòng trong 3D ---------- */
function veBangPhong() {
  for (const p of PHONG) C.datBangPhong(p.id, p.soAgent + ' agent');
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
        <button class="nut-bam" data-doc="${esc(a.file)}">📄 Đọc file .md</button>
        <a class="nut-link" href="${urlGithub}" target="_blank" rel="noopener">↗ Mở trên GitHub</a>
        ${nutThue}
      </div>
    </div>
    <div id="hs-file"></div>`;
  $('hs-than').scrollTop = 0;
}

function veLaiHoSo() {
  if (!dangXem) return;
  if (dangXem.slug) moAgent(dangXem.phong, dangXem.slug, true);
  else moPhong(dangXem.phong);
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
}

async function taiViec() {
  if (!coServer) return;
  try {
    const r = await fetch('./api/viec', { cache: 'no-store' });
    if (!r.ok) return;
    const j = await r.json();
    if (!j.ok) return;
    viec = j.viec || [];
    daThue = j.daThue || [];
    capNhatBadge();
    if (nhacMo) veViec();
  } catch {}
}

function veViec() {
  const dem = (tt) => viec.filter((v) => v.trangThai === tt).length;
  $('vc-phu').textContent = `${dem('cho')} chờ · ${dem('dang-lam')} đang làm · ${dem('xong')} xong · ${dem('loi')} lỗi · ${viec.length} việc`;
  const ttTen = { cho: 'CHỜ LÀM', 'dang-lam': 'ĐANG LÀM', xong: 'XONG', loi: 'LỖI' };
  const ds = viec.map((v) => {
    const pb = PB_MAP[v.phongBan] || { emoji: '🏢', tenVi: v.phongBan, mau: '#888' };
    return `<div class="vc-the" style="--mau:${pb.mau}">
      <div class="vc-dau"><span class="vc-id">#${esc(v.id)}</span><span class="trang-tt ${esc(v.trangThai)}">${ttTen[v.trangThai] || esc(v.trangThai)}</span><span class="vc-gio">${esc(String(v.luc || '').slice(0, 16).replace('T', ' '))}</span></div>
      <div class="vc-noi">${esc(v.noiDung)}</div>
      <div class="vc-meta">${pb.emoji} ${esc(v.phongBanTen || pb.tenVi)} · ${v.agent ? esc(v.agentTen || v.agent) + ' · ' + esc(v.agent) : 'cả phòng ban (tự chọn agent)'} · file: du-lieu/viec/${esc(v.id)}.json</div>
      ${v.ketQua ? `<div class="vc-kq">${esc(v.ketQua)}</div>` : ''}
      <div class="vc-nut">${v.trangThai !== 'xong' && v.lenh ? `<button data-copy-viec="${esc(v.id)}">📋 Copy lệnh cho Claude Code</button>` : ''}</div>
    </div>`;
  }).join('') || '<div class="trong">Chưa có việc nào. Chọn phòng ban + agent ở ô Giao việc dưới cùng, gõ việc rồi bấm ➤.</div>';
  const hd = suKien.slice(-24).reverse().map((ev) => `<div class="hd"><span class="t">${esc(String(ev.luc || '').slice(11, 19))}</span><span class="ai">[${esc(ev.ten || 'Claude')}]</span><span class="n">${esc(ev.congCu)}${ev.chiTiet ? ' · ' + esc(ev.chiTiet) : ''}</span></div>`).join('')
    || '<div class="trong">Chưa có hoạt động. Gắn hook: <code>node phongh-office\\tools\\gan-hook.cjs</code> rồi mở phiên Claude Code mới.</div>';
  $('vc-than').innerHTML = ds + `<div class="vc-hd"><h5>HOẠT ĐỘNG THẬT (HOOK CLAUDE CODE)</h5>${hd}</div>`;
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

function nhanSangPhong(id, ms = 4000) {
  C.batPhong(id, true);
  clearTimeout(henSang[id]);
  henSang[id] = setTimeout(() => { if (chon !== id) C.batPhong(id, false); }, ms);
}

async function guiViec() {
  const noiDung = $('gv-noi-dung').value.trim();
  if (!noiDung) return;
  if (!coServer) {
    hienThongBao('<b>Chưa có server</b>Chạy <code>node tools\\serve.mjs</code> (hoặc double-click phongh-office\\chay.cmd) rồi mở lại trang.', 5000, 'loi');
    return;
  }
  const phongBan = $('gv-phong').value, agent = $('gv-agent').value || null;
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
  d.innerHTML = `<span class="t">${esc(String(ev.luc || '').slice(11, 19))}</span><span class="ai">[${esc(ev.ten || 'Claude')}]</span><span class="n">${esc(ev.congCu)}${ev.chiTiet ? ' · ' + esc(ev.chiTiet) : ''}</span>`;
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

async function pollSuKien() {
  if (!coServer) return;
  try {
    const r = await fetch('./api/su-kien?since=' + hookTong, { cache: 'no-store' });
    if (!r.ok) return;
    const j = await r.json();
    if (hookTong === 0) { hookTong = j.tong || 0; return; }
    if (!j.tong || j.tong === hookTong) return;
    hookTong = j.tong;
    for (const ev of j.suKien || []) themHoatDong(ev);
    if (nhacMo) veViec();
  } catch {}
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
$('ds-phong-ban').onclick = (e) => {
  const the = e.target.closest('.the-pb'); if (!the) return;
  if (the.dataset.agent) moAgent(the.dataset.phong, the.dataset.agent);
  else moPhong(the.dataset.phong);
};
$('o-tim').oninput = (e) => veTimKiem(e.target.value);
$('hs-than').onclick = (e) => {
  const quay = e.target.closest('[data-quay]');
  if (quay) { moPhong(quay.dataset.quay); return; }
  const doc = e.target.closest('[data-doc]');
  if (doc) { docFile(doc.dataset.doc, doc); return; }
  const tPb = e.target.closest('[data-thue-pb]');
  if (tPb) { thue(tPb.dataset.thuePb); return; }
  const tAg = e.target.closest('[data-thue-agent]');
  if (tAg) { thue(tAg.dataset.thuePhong, tAg.dataset.thueAgent); return; }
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
$('nut-viec').onclick = () => { nhacMo = true; $('viec').classList.add('hien'); veViec(); if (coServer) taiViec(); };
$('vc-dong').onclick = () => { nhacMo = false; $('viec').classList.remove('hien'); };
$('vc-than').onclick = (e) => {
  const b = e.target.closest('[data-copy-viec]'); if (!b) return;
  const v = viec.find((x) => x.id === b.dataset.copyViec);
  if (v && v.lenh) saoChep(v.lenh, 'Đã copy lệnh cho Claude Code — dán vào Claude Code');
};
$('gv-phong').onchange = dienAgentSelect;
$('gv-gui').onclick = guiViec;
$('gv-noi-dung').addEventListener('keydown', (e) => { if (e.key === 'Enter') guiViec(); });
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
setTimeout(() => { $('hong-dan').style.display = 'none'; }, 14000);

/* dò server cục bộ: có thì bật giao việc / thuê phòng ban / hoạt động thật */
(async function thuServer() {
  if (/\.github\.io$/i.test(location.hostname)) return; // bản trên GitHub Pages: không có server cục bộ
  try {
    const r = await fetch('./api/viec', { cache: 'no-store' });
    if (!r.ok) return;
    const j = await r.json();
    if (!j || !j.ok) return;
    coServer = true;
    viec = j.viec || [];
    daThue = j.daThue || [];
    capNhatBadge();
    pollSuKien();
    setInterval(taiViec, 4000);
    setInterval(pollSuKien, 2500);
  } catch {}
})();

let truoc = performance.now();
function vong() {
  requestAnimationFrame(vong);
  const now = performance.now();
  const dt = Math.min(0.1, (now - truoc) / 1000); truoc = now;
  for (const a of Object.values(nv)) if (!a.henIdle) a.henIdle = now + rand(1500, 9000);
  C.capNhat(dt, now / 1000, now);
  for (const a of Object.values(nv)) nguoiRong(a, now);
}
vong();

window.__phongh = { PHONG, PHONG_BAN, NGUON, C, moPhong, moAgent, chonPhong, guiViec, taiViec, saoChep,
  get coServer() { return coServer; }, get viec() { return viec; }, get daThue() { return daThue; } };
