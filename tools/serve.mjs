#!/usr/bin/env node
/**
 * Server cho PhongH Town + Văn phòng PhongH (thay cho `python -m http.server` — máy này không có Python).
 *
 *   node tools/serve.mjs            → chạy ở cổng 3421
 *   node tools/serve.mjs 8080       → chạy ở cổng khác
 *
 * Mở http://localhost:3421/ · Văn phòng PhongH: http://localhost:3421/phongh-office/
 *
 * Ngoài file tĩnh, server làm thêm 4 việc cho Văn phòng PhongH (mục "Giao việc thật"):
 *   GET  /phongh-office/api/viec            → danh sách việc đã giao (phongh-office/du-lieu/viec/*.json)
 *   POST /phongh-office/api/viec            → tạo việc mới { phongBan, agent?, noiDung } → trả về lệnh copy cho Claude Code
 *   GET  /phongh-office/api/su-kien?since=N → hoạt động thật hook Claude Code ghi vào du-lieu/events.jsonl
 *   GET  /phongh-office/api/thue            → các agent đã cài vào .claude/agents/phongh/
 *   POST /phongh-office/api/thue            → cài agent của phòng ban { phongBan, agent? } từ GitHub về .claude/agents/phongh/
 *   GET  /phongh-office/api/dong-bo         → trạng thái đồng bộ + dữ liệu công khai hiện tại
 *   POST /phongh-office/api/dong-bo         → đồng bộ ngay (pull → ghi du-lieu-trang-thai.json → commit + push)
 *
 * Đồng bộ local ↔ GitHub Pages (tự động): sau mỗi thay đổi việc / đơn / thuê agent, server chờ 8 giây
 * rồi ghi dữ liệu (bỏ phần "lenh" riêng của máy) vào phongh-office/du-lieu-trang-thai.json, commit và push
 * CHỈ file đó lên nhánh main. Bản trên GitHub Pages đọc file này ở chế độ chỉ xem.
 * LƯU Ý: repo phongh-town là PUBLIC — tên khách hàng, doanh thu, nội dung việc sẽ công khai trên GitHub.
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');            // phongh-town/
const PORT = Number(process.argv[2]) || Number(process.env.PORT) || 3421;

const OFFICE = path.join(ROOT, 'phongh-office');
const DU_LIEU = path.join(OFFICE, 'du-lieu');
const VIEC_DIR = path.join(DU_LIEU, 'viec');
const EVENTS = path.join(DU_LIEU, 'events.jsonl');
const MD_CACHE = path.join(DU_LIEU, 'md-cache');
const DON_FILE = path.join(DU_LIEU, 'don.json');
const TRANG_THAI_FILE = path.join(OFFICE, 'du-lieu-trang-thai.json'); // file CÔNG KHAI trong repo (đồng bộ lên GitHub Pages)
const DONG_BO_FILE = path.join(DU_LIEU, 'dong-bo.json');
// D:\MCP GOOGLE\.claude\agents\phongh  (phongh-town → marketing-ai-agent → MCP GOOGLE)
const CLAUDE_AGENTS = path.resolve(ROOT, '..', '..', '.claude', 'agents', 'phongh');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.bin': 'application/octet-stream',
  '.ktx2': 'image/ktx2',
  '.woff2': 'font/woff2'
};

/* ---------- dữ liệu 18 phòng ban / 269 agent (du-lieu.js) ---------- */
let duLieuCache = null;
async function duLieu() {
  if (!duLieuCache) duLieuCache = await import(pathToFileURL(path.join(OFFICE, 'du-lieu.js')).href);
  return duLieuCache;
}

const traJson = (res, code, obj) => {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(obj));
};
function docThan(req, gioiHan = 30000) {
  return new Promise((resolve, reject) => {
    let s = '';
    req.on('data', (c) => { s += c; if (s.length > gioiHan) { reject(new Error('body quá lớn')); req.destroy(); } });
    req.on('end', () => { try { resolve(JSON.parse(s || '{}')); } catch { reject(new Error('JSON hỏng')); } });
    req.on('error', reject);
  });
}

/* ---------- việc đã giao ---------- */
function dsViec() {
  try {
    return fs.readdirSync(VIEC_DIR).filter((f) => f.endsWith('.json')).map((f) => {
      try { return JSON.parse(fs.readFileSync(path.join(VIEC_DIR, f), 'utf8')); } catch { return null; }
    }).filter(Boolean).sort((a, b) => String(b.luc).localeCompare(String(a.luc)));
  } catch { return []; }
}
const docEvents = () => {
  try {
    return fs.readFileSync(EVENTS, 'utf8').split('\n').filter(Boolean).map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
  } catch { return []; }
};
function daThue() {
  try { return fs.readdirSync(CLAUDE_AGENTS).filter((f) => f.endsWith('.md')).map((f) => f.replace(/\.md$/, '')); } catch { return []; }
}
function docDon() { try { const j = JSON.parse(fs.readFileSync(DON_FILE, 'utf8')); return Array.isArray(j) ? j : []; } catch { return []; } }
function docDungLuong() {
  try { return JSON.parse(fs.readFileSync(path.join(DU_LIEU, 'dung-luong.json'), 'utf8')); } catch { return null; }
}
/* Hạn mức MiniMax Token Plan (ý tưởng từ các repo GitHub onWatch/AIUsage/claude-swap) — cache 2 phút */
let hanMucCache = null;
async function layHanMuc() {
  if (hanMucCache && Date.now() - hanMucCache.lucMs < 120000) return hanMucCache.kq;
  const key = process.env.ANTHROPIC_AUTH_TOKEN || process.env.ANTHROPIC_API_KEY;
  if (!key) return { ok: false, loi: 'server thiếu ANTHROPIC_AUTH_TOKEN' };
  let kq;
  try {
    const r = await fetch('https://api.minimax.io/v1/token_plan/remains', { headers: { Authorization: 'Bearer ' + key }, signal: AbortSignal.timeout(8000) });
    const j = await r.json().catch(() => null);
    const ds = j && Array.isArray(j.model_remains) ? j.model_remains : [];
    const m = ds.find((x) => x.model_name === 'general') || ds[0];
    kq = (r.ok && m)
      ? { ok: true, phanTram5h: Number(m.current_interval_remaining_percent), het5h: Number(m.end_time), phanTramTuan: Number(m.current_weekly_remaining_percent), hetTuan: Number(m.weekly_end_time), luc: new Date().toISOString() }
      : { ok: false, loi: 'API hạn mức lỗi HTTP ' + r.status };
  } catch (e) { kq = { ok: false, loi: String(e.message || e).slice(0, 120) }; }
  hanMucCache = { lucMs: Date.now(), kq };
  return kq;
}
// phiên Claude Code đang chạy: lấy sự kiện mới nhất của mỗi session_id (hook ghi kèm phien/cwd/model)
function tinhPhien(ds, dl) {
  const map = new Map();
  for (let i = ds.length - 1; i >= 0 && map.size < 12; i--) {
    const ev = ds[i];
    if (ev && ev.phien && !map.has(ev.phien)) map.set(ev.phien, ev);
  }
  const now = Date.now();
  const dlp = (dl && dl.phien) || {};
  const kq = [];
  for (const [sid, ev] of map) {
    let trangThai = ev.loai === 'cho-duyet' ? 'cho-duyet' : ev.loai === 'xong' ? 'xong' : ev.loai === 'loi' ? 'loi' : 'dang-lam';
    if (trangThai === 'dang-lam' && now - Date.parse(ev.luc || 0) > 15 * 60000) trangThai = 'nghi';
    const d = dlp[sid] || {};
    kq.push({
      id: sid.slice(0, 8), cwd: ev.cwd || '', model: d.model || ev.model || '', trangThai,
      luc: ev.luc, congCu: ev.congCu, chiTiet: ev.chiTiet, ten: ev.ten, phong: ev.phong,
      context: d.context || 0, contextMax: d.contextMax || 0,
    });
  }
  return kq;
}
const tongDonCalc = (ds) => ({
  daThu: ds.filter((d) => d.trangThai === 'da-thu').reduce((s, d) => s + (Number(d.gia) || 0), 0),
  choThu: ds.filter((d) => d.trangThai !== 'da-thu').reduce((s, d) => s + (Number(d.gia) || 0), 0),
  soDon: ds.length,
});
function ghiDon(ds) { fs.mkdirSync(DU_LIEU, { recursive: true }); fs.writeFileSync(DON_FILE, JSON.stringify(ds, null, 1) + '\n', 'utf8'); }

/* ---------- đồng bộ local ↔ GitHub: ghi dữ liệu ra phongh-office/du-lieu-trang-thai.json rồi commit + push ---------- */
let dongBoHen = null, dongBoDangChay = false, dongBoLai = false, dongBoCuoi = null;
function docDongBo() {
  if (dongBoCuoi) return dongBoCuoi;
  try { return JSON.parse(fs.readFileSync(DONG_BO_FILE, 'utf8')); } catch { return { luc: null, ok: null, dangChay: false, loi: null }; }
}
function ghiDongBo(o) {
  dongBoCuoi = o;
  try { fs.mkdirSync(DU_LIEU, { recursive: true }); fs.writeFileSync(DONG_BO_FILE, JSON.stringify(o), 'utf8'); } catch {}
}
function gomTrangThai() {
  const don = docDon();
  const viec = dsViec().map((v) => { const { lenh, ...rest } = v; return rest; });
  return { capNhat: new Date().toISOString(), viec, don, tong: tongDonCalc(don), daThue: daThue() };
}
function khoiPhucTuTrangThai() {
  // chỉ khôi phục khi máy chưa có dữ liệu local nào (máy mới); local đã có thì local là bản thật
  if (fs.existsSync(VIEC_DIR) || fs.existsSync(DON_FILE)) return false;
  let st; try { st = JSON.parse(fs.readFileSync(TRANG_THAI_FILE, 'utf8')); } catch { return false; }
  try {
    if (Array.isArray(st.viec) && st.viec.length) {
      fs.mkdirSync(VIEC_DIR, { recursive: true });
      const co = new Set(fs.readdirSync(VIEC_DIR));
      for (const v of st.viec) {
        if (v && v.id && !co.has(v.id + '.json')) fs.writeFileSync(path.join(VIEC_DIR, v.id + '.json'), JSON.stringify(v, null, 1) + '\n', 'utf8');
      }
    }
    if (!fs.existsSync(DON_FILE) && Array.isArray(st.don) && st.don.length) ghiDon(st.don);
  } catch {}
  return true;
}
const chayGit = promisify(execFile);
async function git(args) {
  // async để git mạng (pull/push) không chặn server HTTP
  const { stdout } = await chayGit('git', args, { cwd: ROOT, encoding: 'utf8', timeout: 90000, maxBuffer: 16 * 1024 * 1024, windowsHide: true });
  return String(stdout || '').trim();
}
async function dongBoGitHub(lyDo = 'tu-dong') {
  if (dongBoDangChay) { dongBoLai = true; return; }
  dongBoDangChay = true;
  ghiDongBo({ luc: new Date().toISOString(), ok: null, dangChay: true, lyDo, loi: null });
  try {
    const file = 'phongh-office/du-lieu-trang-thai.json';
    let daCongBo = false, coCommit = false;
    for (let lan = 1; lan <= 2; lan++) {
      // 1) kéo code mới từ GitHub; giữ nguyên thay đổi chưa commit của phiên khác bằng autostash
      await git(['fetch', 'origin', 'main']);
      let sau = 0;
      try { sau = Number((await git(['rev-list', '--count', 'HEAD..origin/main'])) || 0); } catch {}
      if (sau > 0) {
        try { await git(['pull', '--rebase', '--autostash', 'origin', 'main']); }
        catch (e) { try { await git(['rebase', '--abort']); } catch {} throw new Error('pull: ' + String(e.stderr || e.message).slice(0, 220)); }
      }
      // 2) ghi trạng thái hiện tại của local ra file công khai
      khoiPhucTuTrangThai();
      fs.writeFileSync(TRANG_THAI_FILE, JSON.stringify(gomTrangThai(), null, 1) + '\n', 'utf8');
      // 3) commit + push CHỈ file trạng thái (không đụng file khác)
      await git(['add', '--', file]);
      let coThayDoi = false;
      try { await git(['diff', '--cached', '--quiet', '--', file]); } catch { coThayDoi = true; }
      if (coThayDoi) { await git(['commit', '-m', `PhongH: đồng bộ dữ liệu (${lyDo})`, '--', file]); coCommit = true; }
      if (!coCommit) break;
      try { await git(['push', 'origin', 'main']); daCongBo = true; break; }
      catch (e) { if (lan === 2) throw new Error('push: ' + String(e.stderr || e.message).slice(0, 220)); }
    }
    ghiDongBo({ luc: new Date().toISOString(), ok: true, dangChay: false, lyDo, loi: null, daCongBo });
  } catch (e) {
    ghiDongBo({ luc: new Date().toISOString(), ok: false, dangChay: false, lyDo, loi: String(e.stderr || e.message || e).slice(0, 300) });
  } finally {
    dongBoDangChay = false;
    if (dongBoLai) { dongBoLai = false; henDongBo(1500, 'tu-dong'); }
  }
}
function henDongBo(ms = 8000, lyDo = 'tu-dong') {
  clearTimeout(dongBoHen);
  ghiDongBo({ ...docDongBo(), luc: new Date().toISOString(), dangChay: true, hen: true, lyDo });
  dongBoHen = setTimeout(() => { dongBoHen = null; dongBoGitHub(lyDo); }, ms);
}
function taoLenh(v) {
  const file = path.join(VIEC_DIR, v.id + '.json').replace(/\\/g, '/');
  const capNhat = path.join(OFFICE, 'tools', 'cap-nhat-viec.cjs').replace(/\\/g, '/');
  const agent = v.agent
    ? `Dùng subagent \`${v.agent}\` (${v.agentTen})`
    : `Dùng subagent phù hợp nhất trong phòng ban ${v.phongBanTen} (slug bắt đầu bằng \`${v.phongBan}-\` trong .claude/agents/phongh/; nếu phòng ban chưa được thuê thì báo tôi thuê trước)`;
  return `Làm việc PhongH #${v.id} — phòng ${v.phongBanTen}: ${v.noiDung}\n` +
    `File việc: ${file}\n` +
    `1) Bắt đầu: node "${capNhat}" ${v.id} dang-lam\n` +
    `2) ${agent} để làm. Làm xong: ghi sản phẩm ra file thật, rồi chạy: node "${capNhat}" ${v.id} xong "<tóm tắt + đường dẫn sản phẩm>". Lỗi thì: node "${capNhat}" ${v.id} loi "<lỗi>".`;
}

/* ---------- thuê phòng ban: tải file .md thật từ GitHub → .claude/agents/phongh/<slug>.md ---------- */
async function taiMd(file, repo, commit) {
  const cache = path.join(MD_CACHE, file);
  if (fs.existsSync(cache)) return fs.readFileSync(cache, 'utf8');
  const url = `https://raw.githubusercontent.com/${repo}/${commit}/${file}`;
  const r = await fetch(url, { signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(`GitHub HTTP ${r.status} cho ${file}`);
  const nd = await r.text();
  fs.mkdirSync(path.dirname(cache), { recursive: true });
  fs.writeFileSync(cache, nd, 'utf8');
  return nd;
}
function chuyenChoClaudeCode(md, agent, pb) {
  const m = md.match(/^---\r?\n[\s\S]*?\r?\n---\s*\r?\n?/);
  const than = m ? md.slice(m[0].length) : md;
  const moTa = `${agent.moTa} — Phòng ban ${pb.tenVi} (PhongH · agency-agents)`;
  return `---\nname: ${agent.slug}\ndescription: ${JSON.stringify(moTa)}\n---\n\n${than.trimStart()}`;
}

async function xuLyApi(req, res, duong, u) {
  const { PHONG_BAN, NGUON } = await duLieu();
  const pbMap = Object.fromEntries(PHONG_BAN.map((pb) => [pb.id, pb]));

  if (duong === '/phongh-office/api/viec' && req.method === 'GET') {
    const viec = dsViec().map((v) => ({ ...v, lenh: taoLenh(v) }));
    return traJson(res, 200, { ok: true, viec, daThue: daThue(), dongBo: docDongBo(), nguon: { repo: NGUON.repo, commit: NGUON.commit } });
  }

  if (duong === '/phongh-office/api/viec' && req.method === 'POST') {
    let j;
    try { j = await docThan(req); } catch (e) { return traJson(res, 400, { ok: false, loi: e.message }); }
    const noiDung = String(j.noiDung || '').trim();
    if (!noiDung) return traJson(res, 400, { ok: false, loi: 'thiếu noiDung' });
    const pb = pbMap[String(j.phongBan || '')];
    if (!pb) return traJson(res, 400, { ok: false, loi: 'phòng ban không hợp lệ' });
    const agent = j.agent ? pb.agents.find((a) => a.slug === j.agent) : null;
    if (j.agent && !agent) return traJson(res, 400, { ok: false, loi: 'agent không thuộc phòng ban này' });
    const now = new Date();
    const id = 'V' + now.toISOString().slice(0, 10).replace(/-/g, '') + '-' + crypto.randomBytes(2).toString('hex');
    const viec = {
      id, luc: now.toISOString(), phongBan: pb.id, phongBanTen: pb.tenVi,
      agent: agent ? agent.slug : null, agentTen: agent ? agent.ten : null,
      noiDung: noiDung.slice(0, 2000), trangThai: 'cho', ketQua: '',
    };
    fs.mkdirSync(VIEC_DIR, { recursive: true });
    fs.writeFileSync(path.join(VIEC_DIR, id + '.json'), JSON.stringify(viec, null, 1) + '\n', 'utf8');
    henDongBo();
    return traJson(res, 200, { ok: true, viec, lenh: taoLenh(viec) });
  }

  if (duong === '/phongh-office/api/su-kien' && req.method === 'GET') {
    const ds = docEvents();
    const dl = docDungLuong();
    const phu = { phien: tinhPhien(ds, dl), dungLuong: dl ? { ngay: dl.ngay, tong: dl.tong } : null };
    const sinceRaw = u.searchParams.get('since');
    if (sinceRaw === null || sinceRaw === '') return traJson(res, 200, { tong: ds.length, suKien: [], ...phu });
    const since = Math.max(0, Number(sinceRaw) || 0);
    const tu = Math.max(0, Math.min(since, Math.max(0, ds.length - 100)));
    return traJson(res, 200, { tong: ds.length, suKien: ds.slice(tu).slice(-60), ...phu });
  }

  if (duong === '/phongh-office/api/don') {
    if (req.method === 'GET') { const ds = docDon(); return traJson(res, 200, { ok: true, don: ds, tong: tongDonCalc(ds) }); }
    if (req.method === 'POST') {
      let j;
      try { j = await docThan(req); } catch (e) { return traJson(res, 400, { ok: false, loi: e.message }); }
      const TT = ['bao-gia', 'da-coc', 'da-thu'];
      const ds = docDon();
      if (j.id) {
        const d = ds.find((x) => x.id === j.id);
        if (!d) return traJson(res, 404, { ok: false, loi: 'không có đơn ' + j.id });
        if (j.trangThai && TT.includes(j.trangThai)) d.trangThai = j.trangThai;
        if (j.ghiChu !== undefined) d.ghiChu = String(j.ghiChu).slice(0, 500);
        d.capNhat = new Date().toISOString();
        ghiDon(ds);
        henDongBo();
        return traJson(res, 200, { ok: true, don: ds, tong: tongDonCalc(ds) });
      }
      const khach = String(j.khach || '').trim();
      if (!khach) return traJson(res, 400, { ok: false, loi: 'thiếu tên khách' });
      const gia = Number(j.gia);
      if (!Number.isFinite(gia) || gia < 0) return traJson(res, 400, { ok: false, loi: 'giá phải là số ≥ 0' });
      const now = new Date();
      const donMoi = {
        id: 'D' + now.toISOString().slice(0, 10).replace(/-/g, '') + '-' + crypto.randomBytes(2).toString('hex'),
        luc: now.toISOString(), khach: khach.slice(0, 120), goi: String(j.goi || '').slice(0, 80),
        gia, trangThai: TT.includes(j.trangThai) ? j.trangThai : 'bao-gia', ghiChu: String(j.ghiChu || '').slice(0, 500),
      };
      ds.unshift(donMoi);
      ghiDon(ds);
      henDongBo();
      return traJson(res, 200, { ok: true, don: ds, tong: tongDonCalc(ds), moi: donMoi });
    }
  }

  if (duong === '/phongh-office/api/dong-bo') {
    if (req.method === 'GET') return traJson(res, 200, { ok: true, dongBo: docDongBo(), trangThai: gomTrangThai() });
    if (req.method === 'POST') {
      clearTimeout(dongBoHen); dongBoHen = null;
      await dongBoGitHub('thu-cong');
      return traJson(res, 200, { ok: true, dongBo: docDongBo() });
    }
  }

  if (duong === '/phongh-office/api/chat' && req.method === 'POST') {
    const ip = String(req.socket.remoteAddress || '');
    if (!/^(::1|::ffff:127\.0\.0\.1|127\.0\.0\.1)$/.test(ip)) return traJson(res, 403, { ok: false, loi: 'chat chỉ cho phép từ máy này (localhost)' });
    let j;
    try { j = await docThan(req); } catch (e) { return traJson(res, 400, { ok: false, loi: e.message }); }
    const tinNhan = String(j.tinNhan || '').trim();
    if (!tinNhan) return traJson(res, 400, { ok: false, loi: 'thiếu tinNhan' });
    if (tinNhan.length > 2000) return traJson(res, 400, { ok: false, loi: 'tin nhắn quá dài (tối đa 2000 ký tự)' });
    const base = process.env.ANTHROPIC_BASE_URL, key = process.env.ANTHROPIC_AUTH_TOKEN;
    if (!base || !key) return traJson(res, 503, { ok: false, loi: 'server thiếu ANTHROPIC_BASE_URL / ANTHROPIC_AUTH_TOKEN trong biến môi trường' });
    let pb = null, a = null;
    for (const x of PHONG_BAN) { const y = x.agents.find((z) => z.slug === String(j.slug || '')); if (y) { pb = x; a = y; break; } }
    if (!a) return traJson(res, 400, { ok: false, loi: 'không có agent ' + String(j.slug || '').slice(0, 80) });
    const messages = [];
    for (const m of (Array.isArray(j.lichSu) ? j.lichSu.slice(-8) : [])) {
      const vai = m && m.vai === 'agent' ? 'assistant' : 'user';
      const nd = String((m && m.noiDung) || '').slice(0, 2000).trim();
      if (!nd) continue;
      if (messages.length && messages[messages.length - 1].role === vai) messages[messages.length - 1].content += '\n' + nd;
      else messages.push({ role: vai, content: nd });
    }
    if (!messages.length || messages[messages.length - 1].role !== 'user') messages.push({ role: 'user', content: tinNhan });
    const system = `Bạn là ${a.ten} — agent thuộc phòng ${pb.tenVi} trong văn phòng AI PhongH (bộ agent msitarzewski/agency-agents). Mô tả công việc: ${a.moTa}${a.vibe ? ' Vibe: ' + a.vibe : ''}. Trả lời ngắn gọn, thực dụng, bằng tiếng Việt, tối đa ~200 từ; không bịa số liệu, thiếu dữ liệu thì nói rõ cần gì.`;
    const model = process.env.ANTHROPIC_MODEL || 'DeepSeek-Flash';
    try {
      const r = await fetch(base.replace(/\/$/, '') + '/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-api-key': key, authorization: 'Bearer ' + key, 'anthropic-version': '2023-06-01' },
        body: JSON.stringify({ model, max_tokens: 700, system, messages }),
        signal: AbortSignal.timeout(60000),
      });
      const kq = await r.json().catch(() => null);
      if (!r.ok || !kq) return traJson(res, 502, { ok: false, loi: 'API lỗi HTTP ' + r.status + (kq && kq.error ? ': ' + String(kq.error.message || '').slice(0, 120) : '') });
      const traLoi = Array.isArray(kq.content) ? kq.content.map((c) => (c && c.type === 'text' ? c.text : '')).join('').trim() : '';
      if (!traLoi) return traJson(res, 502, { ok: false, loi: 'API không trả về nội dung' });
      return traJson(res, 200, { ok: true, traLoi, model, dung: kq.usage || null });
    } catch (e) {
      return traJson(res, 502, { ok: false, loi: 'Không gọi được API: ' + String(e.message || e).slice(0, 160) });
    }
  }

  if (duong === '/phongh-office/api/git' && req.method === 'GET') {
    try {
      const nhanh = await git(['rev-parse', '--abbrev-ref', 'HEAD']);
      const st = await git(['status', '--short']);
      const thayDoi = st ? st.split('\n').filter(Boolean) : [];
      const log = await git(['log', '-3', '--format=%h|%cI|%s']);
      const sau = Number((await git(['rev-list', '--count', 'HEAD..origin/main']).catch(() => '0')) || 0);
      const truoc = Number((await git(['rev-list', '--count', 'origin/main..HEAD']).catch(() => '0')) || 0);
      const remote = await git(['remote', 'get-url', 'origin']).catch(() => '');
      const url = String(remote).replace(/^git@github\.com:/, 'https://github.com/').replace(/\.git$/, '');
      return traJson(res, 200, {
        ok: true,
        git: {
          nhanh, thayDoi, sau, truoc, url,
          log: log.split('\n').filter(Boolean).map((l) => { const p = l.split('|'); return { hash: p[0], luc: p[1], moTa: p.slice(2).join('|') }; }),
        },
      });
    } catch (e) {
      return traJson(res, 200, { ok: false, loi: String(e.message || e).slice(0, 160) });
    }
  }

  if (duong === '/phongh-office/api/han-muc' && req.method === 'GET') {
    return traJson(res, 200, { ok: true, hanMuc: await layHanMuc() });
  }

  if (duong === '/phongh-office/api/tep' && req.method === 'GET') {
    const ip = String(req.socket.remoteAddress || '');
    if (!/^(::1|::ffff:127\.0\.0\.1|127\.0\.0\.1)$/.test(ip)) return traJson(res, 403, { ok: false, loi: 'xem tệp chỉ cho phép từ máy này (localhost)' });
    const goc = path.resolve(ROOT, '..', '..'); // D:\MCP GOOGLE
    const p = path.resolve(String(u.searchParams.get('duong') || ''));
    if (!p.toLowerCase().startsWith(goc.toLowerCase() + path.sep)) return traJson(res, 403, { ok: false, loi: 'chỉ xem được tệp trong ' + goc });
    let st; try { st = fs.statSync(p); } catch { return traJson(res, 404, { ok: false, loi: 'không có tệp' }); }
    if (!st.isFile()) return traJson(res, 400, { ok: false, loi: 'không phải tệp' });
    if (st.size > 300 * 1024) return traJson(res, 400, { ok: false, loi: 'tệp lớn hơn 300KB' });
    try { return traJson(res, 200, { ok: true, duong: p, ten: path.basename(p), noiDung: fs.readFileSync(p, 'utf8') }); }
    catch (e) { return traJson(res, 500, { ok: false, loi: 'không đọc được: ' + e.message }); }
  }

  if (duong === '/phongh-office/api/thue' && req.method === 'GET') {
    return traJson(res, 200, { ok: true, daCai: daThue(), thuMuc: CLAUDE_AGENTS });
  }

  if (duong === '/phongh-office/api/thue' && req.method === 'POST') {
    let j;
    try { j = await docThan(req); } catch (e) { return traJson(res, 400, { ok: false, loi: e.message }); }
    const pb = pbMap[String(j.phongBan || '')];
    if (!pb) return traJson(res, 400, { ok: false, loi: 'phòng ban không hợp lệ' });
    let ds = pb.agents;
    if (j.agent) {
      const a = pb.agents.find((x) => x.slug === j.agent);
      if (!a) return traJson(res, 400, { ok: false, loi: 'agent không thuộc phòng ban này' });
      ds = [a];
    }
    fs.mkdirSync(CLAUDE_AGENTS, { recursive: true });
    // tải song song 8 file một lúc cho nhanh (engineering có 67 agent)
    const ketQua = new Array(ds.length);
    let k = 0;
    const nguoi = async () => {
      while (k < ds.length) {
        const i = k++, a = ds[i];
        try {
          const md = await taiMd(a.file, NGUON.repo, NGUON.commit);
          fs.writeFileSync(path.join(CLAUDE_AGENTS, a.slug + '.md'), chuyenChoClaudeCode(md, a, pb), 'utf8');
          ketQua[i] = { ok: a.slug };
        } catch (e) { ketQua[i] = { loi: a.slug + ': ' + e.message }; }
      }
    };
    await Promise.all(Array.from({ length: Math.min(8, ds.length) }, nguoi));
    const daCai = ketQua.filter((x) => x.ok).map((x) => x.ok);
    const loi = ketQua.filter((x) => x.loi).map((x) => x.loi);
    if (daCai.length) henDongBo();
    return traJson(res, 200, { ok: loi.length === 0 || daCai.length > 0, daCai, loi, thuMuc: CLAUDE_AGENTS });
  }

  return traJson(res, 404, { ok: false, loi: 'API không tồn tại' });
}

const server = http.createServer(async (req, res) => {
  const u = new URL(req.url || '/', 'http://localhost');
  const urlPath = decodeURIComponent(u.pathname);

  if (urlPath.startsWith('/phongh-office/api/')) {
    try { await xuLyApi(req, res, urlPath, u); }
    catch (e) { if (!res.headersSent) traJson(res, 500, { ok: false, loi: e.message }); }
    return;
  }

  let rel = urlPath === '/' ? '/index.html' : urlPath;

  // Chặn trèo ra ngoài thư mục dự án
  let abs = path.resolve(ROOT, '.' + rel);
  if (!abs.startsWith(ROOT)) {
    res.writeHead(403); res.end('403'); return;
  }

  fs.stat(abs, (err, st) => {
    // thư mục có index.html → trả index.html (vd /phongh-office/)
    if (!err && st.isDirectory()) {
      rel += '/index.html';
      abs = path.join(abs, 'index.html');
      try { st = fs.statSync(abs); } catch { st = null; }
    }
    if (err || !st || !st.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('404 — không có: ' + rel);
      console.log('404 ' + rel);
      return;
    }
    const type = MIME[path.extname(abs).toLowerCase()] || 'application/octet-stream';
    res.writeHead(200, {
      'Content-Type': type,
      'Content-Length': st.size,
      // Không cache để sửa file thấy ngay khi F5
      'Cache-Control': 'no-cache'
    });
    fs.createReadStream(abs).pipe(res);
    console.log('200 ' + rel);
  });
}).listen(PORT, () => {
  console.log(`PhongH Town đang chạy: http://localhost:${PORT}/`);
  console.log(`Văn phòng PhongH:      http://localhost:${PORT}/phongh-office/`);
  console.log('Thư mục gốc: ' + ROOT);
  console.log('Nhấn Ctrl+C để tắt.');
  // đồng bộ local ↔ GitHub: khôi phục dữ liệu từ file công khai (nếu local trống) rồi kéo/đẩy 1 lần
  khoiPhucTuTrangThai();
  setTimeout(() => { dongBoGitHub('khoi-dong').then(() => {
    const d = docDongBo();
    console.log('Đồng bộ GitHub: ' + (d.ok ? 'OK' : d.ok === false ? 'LỖI — ' + d.loi : 'chưa chạy'));
  }); }, 1200);
});
