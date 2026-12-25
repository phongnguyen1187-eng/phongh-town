/**
 * AGENT HQ — server nhỏ chạy trên máy (giống video: localhost:4317).
 *
 *   node van-phong-ai/server.mjs        (từ thư mục phongh-town)
 *   → http://localhost:4317/van-phong-ai/
 *
 * Việc của server:
 *   1. Trả file tĩnh của phongh-town (để trang dùng ../vendor, ../linh_vat_moi).
 *   2. GET  /van-phong-ai/api/su-kien?since=N → các sự kiện hook Claude Code ghi vào
 *      van-phong-ai/du-lieu/events.jsonl (do tools/hook-claude-code.cjs ghi).
 *   3. POST /van-phong-ai/api/giao-viec      → ghi yêu cầu vào du-lieu/giao-viec.jsonl
 *      để phiên Claude Code nào đó đọc và làm (không tự chạy gì).
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');            // phongh-town/
const DU_LIEU = path.join(HERE, 'du-lieu');
const EVENTS = path.join(DU_LIEU, 'events.jsonl');
const GIAO_VIEC = path.join(DU_LIEU, 'giao-viec.jsonl');
const SO_LIEU_TUAN = path.join(DU_LIEU, 'so-lieu-tuan.json');

// Số liệu nhập tay (mô hình "Nhập số liệu tuần" của SOZO) — lưu cục bộ, không commit.
function docSoLieuTuan() {
  try { const j = JSON.parse(fs.readFileSync(SO_LIEU_TUAN, 'utf8')); return Array.isArray(j) ? j : []; } catch { return []; }
}
const PORT = Number(process.env.PORT || 4317);

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml', '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json', '.md': 'text/markdown; charset=utf-8',
  '.ico': 'image/x-icon', '.webm': 'video/webm',
};

function docSuKien() {
  try {
    return fs.readFileSync(EVENTS, 'utf8').split('\n').filter(Boolean).map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
  } catch { return []; }
}

/* ---------- dữ liệu thật của dự án (đọc file trong marketing-ai-agent) ---------- */
const GOC_DU_AN = path.resolve(ROOT, '..');
const dsThuMuc = (dir) => { try { return fs.readdirSync(path.join(GOC_DU_AN, dir)); } catch { return []; } };
const slug = (f) => f.replace(/\.md$/i, '').replace(/^\d{4}[-_]?\d{2}[-_]?\d{2}[-_]?/, '');

/* ---------- bảng KẾT NỐI: trạng thái kết nối nền tảng thật ---------- */
const FB_DIR = path.join(GOC_DU_AN, 'tools', 'facebook-poster');
let knCache = { luc: 0, data: null };

async function kiemFacebook() {
  let cfg;
  try { cfg = JSON.parse(fs.readFileSync(path.join(FB_DIR, 'config.json'), 'utf8')); } catch { return { trangThai: 'chua-ket-noi', mo: 'Chưa có tools/facebook-poster/config.json' }; }
  let token = '';
  try { token = fs.readFileSync(path.join(FB_DIR, 'secrets', 'facebook-page-token.txt'), 'utf8').trim(); } catch {}
  if (!token) return { trangThai: 'chua-ket-noi', ten: cfg.tenFanpage, pageId: cfg.pageId, mo: 'Chưa có token trong tools/facebook-poster/secrets/facebook-page-token.txt' };
  const GV = cfg.graphVersion || 'v23.0';
  const goi = async (p) => {
    const r = await fetch(`https://graph.facebook.com/${GV}${p}${p.includes('?') ? '&' : '?'}access_token=${encodeURIComponent(token)}`, { signal: AbortSignal.timeout(7000) });
    return r.json();
  };
  try {
    const pg = await goi(`/${cfg.pageId}?fields=name,fan_count,followers_count`);
    if (pg.error) return { trangThai: 'loi', ten: cfg.tenFanpage, pageId: cfg.pageId, mo: pg.error.message };
    // dùng /me/posts (token trang): /{pageId}/feed bị #10 dù token đủ quyền
    const bai = await goi(`/me/posts?limit=1&fields=id`);
    const thieu = bai.error ? bai.error.message : '';
    return {
      trangThai: thieu ? 'thieu-quyen' : 'da-ket-noi', ten: pg.name, pageId: cfg.pageId,
      fan: pg.fan_count ?? 0, nguoiTheoDoi: pg.followers_count ?? 0,
      mo: thieu ? 'Token thiếu quyền đọc/đăng (pages_read_engagement / pages_manage_posts). Tạo lại token trong Graph API Explorer: tick trang → Continue rồi chạy lay-token.mjs.' : '',
      luc: new Date().toISOString(),
    };
  } catch (e) { return { trangThai: 'loi', ten: cfg.tenFanpage, pageId: cfg.pageId, mo: 'Không gọi được Graph API: ' + e.message }; }
}

function docMcp() {
  try {
    const j = JSON.parse(fs.readFileSync(path.join(ROOT, '..', '..', '.mcp.json'), 'utf8'));
    return Object.keys(j.mcpServers || {});
  } catch { return []; }
}

async function docKetNoi() {
  if (knCache.data && Date.now() - knCache.luc < 45000) return knCache.data;
  const facebook = await kiemFacebook();
  const fileKpi = dsThuMuc('reports').filter((f) => /^du-lieu-fanpage-\d{4}-\d{2}-\d{2}\.json$/.test(f)).sort();
  const data = {
    luc: new Date().toISOString(),
    facebook,
    mcp: docMcp(),
    soLieu: fileKpi.length ? { ngay: (fileKpi[fileKpi.length - 1].match(/\d{4}-\d{2}-\d{2}/) || [''])[0], file: 'reports/' + fileKpi[fileKpi.length - 1] } : null,
  };
  knCache = { luc: Date.now(), data };
  return data;
}

function docIt() {
  try {
    const j = JSON.parse(fs.readFileSync(path.join(GOC_DU_AN, '..', 'shared', 'database.json'), 'utf8'));
    const ne = Array.isArray(j.networkEvents) ? j.networkEvents : [];
    const al = Array.isArray(j.alerts) ? j.alerts : [];
    const t7 = Date.now() - 7 * 864e5;
    const trong7n = (x, k) => new Date(x[k] || 0).getTime() > t7;
    return { suKienMang: ne.length, suKien7Ngay: ne.filter((e) => trong7n(e, 'timestamp')).length, canhBao7Ngay: al.filter((a) => trong7n(a, 'createdAt')).length, luc: ne.length ? ne[ne.length - 1].timestamp : null };
  } catch { return null; }
}

function docDuAn() {
  const taiLieu = [];
  const them = (loai, thuMuc, f) => {
    try {
      const st = fs.statSync(path.join(GOC_DU_AN, thuMuc, f));
      if (!st.isFile()) return;
      taiLieu.push({ ten: f, duongDan: `${thuMuc}/${f}`, loai, kb: Math.round(st.size / 102.4) / 10, luc: st.mtime.toISOString() });
    } catch {}
  };
  dsThuMuc('research').filter((f) => f.endsWith('.md')).forEach((f) => them('nghien-cuu', 'research', f));
  dsThuMuc('content').filter((f) => f.endsWith('.md') && !f.startsWith('_')).forEach((f) => {
    const loai = /-KIEM\.md$/i.test(f) ? 'kiem-duyet' : /-DANG\.md$/i.test(f) ? 'dang-bai' : /-TRA_LOI\.md$/i.test(f) ? 'tra-loi-comment' : /^GHI_CHU_/i.test(f) ? 'ghi-chu' : 'bai-viet';
    them(loai, 'content', f);
  });
  dsThuMuc('reports').filter((f) => /\.(md|json|csv)$/i.test(f)).forEach((f) => them('bao-cao', 'reports', f));
  taiLieu.sort((a, b) => b.luc.localeCompare(a.luc));

  // KPI: file kéo số liệu fanpage mới nhất
  let kpi = null;
  const fileKpi = dsThuMuc('reports').filter((f) => /^du-lieu-fanpage-\d{4}-\d{2}-\d{2}\.json$/.test(f)).sort();
  if (fileKpi.length) {
    try { kpi = JSON.parse(fs.readFileSync(path.join(GOC_DU_AN, 'reports', fileKpi[fileKpi.length - 1]), 'utf8')); kpi._file = fileKpi[fileKpi.length - 1]; } catch {}
  }

  // Kanban: suy ra từ file thật (research/, content/, reports/)
  const viec = [];
  const ngay = (t) => t.luc.slice(0, 10);
  for (const t of taiLieu) {
    if (t.loai === 'nghien-cuu') viec.push({ cot: 'xong', ten: 'Nghiên cứu: ' + slug(t.ten), phong: 'nghien-cuu', ngay: ngay(t), file: t.duongDan });
    else if (t.loai === 'ghi-chu') viec.push({ cot: 'cho', ten: 'Ghi chú chờ viết: ' + slug(t.ten), phong: 'viet-bai', ngay: ngay(t), file: t.duongDan });
    else if (t.loai === 'bai-viet') viec.push({ cot: 'dang-lam', ten: 'Bài: ' + slug(t.ten), phong: 'viet-bai', ngay: ngay(t), file: t.duongDan });
    else if (t.loai === 'kiem-duyet') {
      let nd = ''; try { nd = fs.readFileSync(path.join(GOC_DU_AN, t.duongDan), 'utf8'); } catch {}
      const pass = /KET_QUA:\s*PASS/i.test(nd);
      viec.push({ cot: pass ? 'cho-dang' : 'dang-lam', ten: (pass ? 'PASS — ' : 'Cần sửa — ') + slug(t.ten).replace(/-KIEM$/, ''), phong: 'kiem-duyet', ngay: ngay(t), file: t.duongDan });
    } else if (t.loai === 'dang-bai') viec.push({ cot: 'xong', ten: 'Đã đăng: ' + slug(t.ten).replace(/-DANG$/, ''), phong: 'dang-facebook', ngay: ngay(t), file: t.duongDan });
    else if (t.loai === 'tra-loi-comment') viec.push({ cot: 'xong', ten: 'Trả lời comment', phong: 'tra-loi-comment', ngay: ngay(t), file: t.duongDan });
    else if (t.loai === 'bao-cao' && !/^du-lieu-fanpage-/.test(t.ten)) {
      const laIt = /^IT_/.test(t.ten);
      viec.push({ cot: 'xong', ten: (laIt ? 'IT: ' : 'Báo cáo: ') + slug(t.ten), phong: laIt ? 'it' : 'do-so-lieu', ngay: ngay(t), file: t.duongDan });
    }
  }
  if (kpi && !viec.some((v) => v.phong === 'do-so-lieu')) viec.push({ cot: 'xong', ten: 'Kéo số liệu fanpage', phong: 'do-so-lieu', ngay: kpi.ngay || ngay({ luc: kpi.luc || '' }), file: 'reports/' + kpi._file });
  const homNay = new Date().toISOString().slice(0, 10);
  viec.sort((a, b) => (b.ngay === homNay) - (a.ngay === homNay) || b.ngay.localeCompare(a.ngay));

  const doiNgu = ['nghien-cuu', 'viet-bai', 'kiem-duyet', 'dang-facebook', 'do-so-lieu', 'tra-loi-comment', 'it'].map((id) => ({
    id, coVaiTro: fs.existsSync(path.join(GOC_DU_AN, 'agents', id, 'VAI_TRO.md')), soViec: viec.filter((v) => v.phong === id).length,
  }));

  return {
    luc: new Date().toISOString(), ngay: homNay,
    duAn: { ten: 'TONY FRUIT — Fanpage', trangThai: 'Đang chạy', fanpage: kpi && kpi.fanpage ? kpi.fanpage.ten : (kpi ? '' : '') },
    doiNgu, taiLieu, viec, soViecHomNay: viec.filter((v) => v.ngay === homNay).length, kpi, it: docIt(),
  };
}

function traJson(res, code, obj) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(obj));
}

const server = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://localhost');
  const duong = decodeURIComponent(u.pathname);

  if (duong === '/') { res.writeHead(302, { Location: '/van-phong-ai/' }); return res.end(); }

  if (duong.endsWith('/api/su-kien') && req.method === 'GET') {
    const ds = docSuKien();
    const since = Number(u.searchParams.get('since') || 0);
    if (!since) return traJson(res, 200, { tong: ds.length, suKien: [] });
    const tu = Math.max(0, Math.min(since, Math.max(0, ds.length - 100)));
    return traJson(res, 200, { tong: ds.length, suKien: ds.slice(tu).slice(-60) });
  }

  if (duong.endsWith('/api/du-an') && req.method === 'GET') {
    try { return traJson(res, 200, docDuAn()); } catch (e) { return traJson(res, 500, { loi: e.message }); }
  }

  if (duong.endsWith('/api/tai-lieu') && req.method === 'GET') {
    const dd = String(u.searchParams.get('file') || '');
    const abs = path.normalize(path.join(GOC_DU_AN, dd));
    const trongThuMuc = ['research', 'content', 'reports'].some((d) => abs.startsWith(path.join(GOC_DU_AN, d) + path.sep));
    if (!dd || !trongThuMuc || !fs.existsSync(abs) || !fs.statSync(abs).isFile()) return traJson(res, 404, { loi: 'Không có file: ' + dd });
    const nd = fs.readFileSync(abs, 'utf8');
    return traJson(res, 200, { file: dd, noiDung: nd.length > 200000 ? nd.slice(0, 200000) + '\n… (file dài, đã cắt)' : nd });
  }

  if (duong.endsWith('/api/it-mang') && req.method === 'GET') {
    // mỗi điểm mạng (VP212, VP19MCT…) một file reports/it-mang-<MA>-<ngày>.json — lấy bản mới nhất mỗi điểm
    try {
      const dir = path.join(GOC_DU_AN, 'reports');
      const fs2 = fs.readdirSync(dir);
      const moiNhat = {};
      for (const f of fs2) {
        const m = f.match(/^it-mang-([A-Z0-9]+)-(\d{4}-\d{2}-\d{2})\.json$/);
        if (m && (!moiNhat[m[1]] || m[2] >= moiNhat[m[1]][0])) moiNhat[m[1]] = [m[2], f];
      }
      const ds = []; let dichVuChung = null; let luc = '';
      for (const [, [, f]] of Object.entries(moiNhat)) {
        try {
          const j = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
          if (!ds.some((x) => x.ma === j.ma)) ds.push(j);
          if (j.luc && j.luc > luc) luc = j.luc;
          if (j.dichVuChung) dichVuChung = j.dichVuChung;
        } catch {}
      }
      ds.sort((a, b) => String(a.ma).localeCompare(String(b.ma)));
      return traJson(res, 200, { luc, ngay: String(luc).slice(0, 10), mang: ds, dichVuChung });
    } catch { return traJson(res, 200, { mang: [], dichVuChung: null }); }
  }

  if (duong.endsWith('/api/so-lieu-tuan') && req.method === 'GET') return traJson(res, 200, { muc: docSoLieuTuan() });
  if (duong.endsWith('/api/so-lieu-tuan') && req.method === 'POST') {
    let than = '';
    req.on('data', (c) => { than += c; if (than.length > 50000) req.destroy(); });
    req.on('end', () => {
      try {
        const j = JSON.parse(than || '{}');
        const ngay = String(j.ngay || '');
        const nenTang = String(j.nenTang || '').trim();
        if (!/^\d{4}-\d{2}-\d{2}$/.test(ngay) || !nenTang) return traJson(res, 400, { loi: 'thiếu nenTang hoặc ngay (YYYY-MM-DD)' });
        const so = {};
        for (const [k, v] of Object.entries(j.so || {})) {
          if (String(v).trim() === '') continue;
          const n = Number(v);
          if (Number.isFinite(n)) so[k] = n;
        }
        const kenh = String(j.kenh || '');
        // nhập lại cùng nền tảng + kênh + kỳ + ngày → ghi đè số cũ (giống SOZO)
        const muc = docSoLieuTuan().filter((m) => !(m.nenTang === nenTang && m.kenh === kenh && m.ky === String(j.ky || 'tuan') && m.ngay === ngay));
        muc.push({ nenTang, kenh, ky: String(j.ky || 'tuan'), ngay, so, ghiChu: String(j.ghiChu || '').slice(0, 300), luc: new Date().toISOString() });
        fs.mkdirSync(DU_LIEU, { recursive: true });
        fs.writeFileSync(SO_LIEU_TUAN, JSON.stringify(muc, null, 1) + '\n', 'utf8');
        return traJson(res, 200, { ok: true, muc });
      } catch { return traJson(res, 400, { loi: 'JSON hỏng' }); }
    });
    return;
  }

  if (duong.endsWith('/api/ket-noi') && req.method === 'GET') {
    docKetNoi().then((d) => traJson(res, 200, d)).catch((e) => traJson(res, 500, { loi: e.message }));
    return;
  }

  if (duong.endsWith('/api/giao-viec') && req.method === 'POST') {
    let than = '';
    req.on('data', (c) => { than += c; if (than.length > 20000) req.destroy(); });
    req.on('end', () => {
      try {
        const j = JSON.parse(than || '{}');
        const noiDung = String(j.noiDung || '').trim();
        if (!noiDung) return traJson(res, 400, { loi: 'thiếu noiDung' });
        fs.mkdirSync(DU_LIEU, { recursive: true });
        fs.appendFileSync(GIAO_VIEC, JSON.stringify({ luc: new Date().toISOString(), noiDung }) + '\n');
        return traJson(res, 200, { ok: true });
      } catch { return traJson(res, 400, { loi: 'JSON hỏng' }); }
    });
    return;
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }

  // file tĩnh trong phongh-town/, chặn đi ra ngoài (..) và chặn .git
  const file = path.normalize(path.join(ROOT, duong));
  if (!file.startsWith(ROOT + path.sep) || file.includes(`${path.sep}.git${path.sep}`) || file.endsWith(`${path.sep}.git`)) {
    res.writeHead(403); return res.end('Forbidden');
  }
  let f = file;
  try { if (fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); } catch { res.writeHead(404); return res.end('Không tìm thấy'); }
  fs.readFile(f, (e, buf) => {
    if (e) { res.writeHead(404); return res.end('Không tìm thấy'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(f).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(buf);
  });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`AGENT HQ đang chạy: http://localhost:${PORT}/van-phong-ai/`);
  console.log(`(tự chạy: http://localhost:${PORT}/van-phong-ai/#auto)  — Ctrl+C để dừng`);
});
