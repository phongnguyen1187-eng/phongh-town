/* PhongH — Văn phòng AI 3D: 18 phòng ban, agent thật từ repo agency-agents */
import { $, esc, PHONG, PHONG_BAN, NGUON, TONG_AGENT, layPhong, layPhongBan, viTriBan, rand } from './cau-hinh.js';
import { khoiTaoCanh } from './canh.js';

const C = khoiTaoCanh();
const nv = C.nhan;

let chon = null; // id phòng ban đang xem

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
}

function moPhong(id, slug) {
  const pb = layPhongBan(id);
  if (!pb) return;
  chonPhong(id);
  $('ho-so').classList.add('hien');
  if (slug) { moAgent(id, slug, true); return; }
  $('hs-nhan').textContent = 'PHÒNG BAN · ' + pb.agents.length + ' AGENT';
  $('hs-ten').textContent = pb.emoji + ' ' + pb.tenVi;
  $('hs-phu').textContent = pb.ten + ' · ' + pb.agents.length + ' agent · nguồn ' + NGUON.repo + ' @ ' + NGUON.commit;
  $('hs-than').innerHTML = '<div class="agent-luoi">' + pb.agents.map((a) => `
    <div class="agent-the" data-agent="${esc(a.slug)}" style="--mau:${pb.mau}">
      <div class="bieu">${esc(a.emoji || '🤖')}</div>
      <div class="than">
        <div class="ten">${esc(a.ten)}</div>
        <div class="mo">${esc(a.moTa)}</div>
      </div>
    </div>`).join('') + '</div>';
  $('hs-than').scrollTop = 0;
}

function moAgent(id, slug, giuDau) {
  const pb = layPhongBan(id), a = pb && pb.agents.find((x) => x.slug === slug);
  if (!a) return;
  if (!giuDau) chonPhong(id);
  $('ho-so').classList.add('hien');
  $('hs-nhan').textContent = 'AGENT · ' + pb.tenVi.toUpperCase();
  $('hs-ten').textContent = (a.emoji || '🤖') + ' ' + a.ten;
  $('hs-phu').textContent = pb.tenVi + ' · ' + a.file;
  const urlGithub = `https://github.com/${NGUON.repo}/blob/${NGUON.commit}/${a.file}`;
  $('hs-than').innerHTML = `
    <button class="quay-lai" data-quay="${esc(id)}">← ${esc(pb.tenVi)} (${pb.agents.length} agent)</button>
    <div class="agent-chi-tiet" style="border-left:3px solid ${pb.mau}">
      <div class="mo">${esc(a.moTa)}</div>
      ${a.vibe ? `<div class="vibe">“${esc(a.vibe)}”</div>` : ''}
      <div class="agent-file">${esc(a.file)}</div>
      <div class="hang-nut">
        <button class="nut-bam" data-doc="${esc(a.file)}">📄 Đọc file .md</button>
        <a class="nut-link" href="${urlGithub}" target="_blank" rel="noopener">↗ Mở trên GitHub</a>
      </div>
    </div>
    <div id="hs-file"></div>`;
  $('hs-than').scrollTop = 0;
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
  const the = e.target.closest('.agent-the');
  if (the && chon) moAgent(chon, the.dataset.agent, true);
};
$('hs-dong').onclick = () => {
  $('ho-so').classList.remove('hien');
  if (chon) C.batPhong(chon, false);
  chon = null;
  C.datLaiToanCanh();
  veDanhSachPhong();
};
$('nut-toancanh').onclick = () => {
  $('ho-so').classList.remove('hien');
  if (chon) C.batPhong(chon, false);
  chon = null;
  C.datLaiToanCanh();
  veDanhSachPhong();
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
setTimeout(() => { $('hong-dan').style.display = 'none'; }, 12000);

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

window.__phongh = { PHONG, PHONG_BAN, NGUON, C, moPhong, moAgent, chonPhong };
