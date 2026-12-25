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
    else if (t.loai === 'bao-cao' && !/^du-lieu-fanpage-/.test(t.ten)) viec.push({ cot: 'xong', ten: 'Báo cáo: ' + slug(t.ten), phong: 'do-so-lieu', ngay: ngay(t), file: t.duongDan });
  }
  if (kpi && !viec.some((v) => v.phong === 'do-so-lieu')) viec.push({ cot: 'xong', ten: 'Kéo số liệu fanpage', phong: 'do-so-lieu', ngay: kpi.ngay || ngay({ luc: kpi.luc || '' }), file: 'reports/' + kpi._file });
  const homNay = new Date().toISOString().slice(0, 10);
  viec.sort((a, b) => (b.ngay === homNay) - (a.ngay === homNay) || b.ngay.localeCompare(a.ngay));

  const doiNgu = ['nghien-cuu', 'viet-bai', 'kiem-duyet', 'dang-facebook', 'do-so-lieu', 'tra-loi-comment'].map((id) => ({
    id, coVaiTro: fs.existsSync(path.join(GOC_DU_AN, 'agents', id, 'VAI_TRO.md')), soViec: viec.filter((v) => v.phong === id).length,
  }));

  return {
    luc: new Date().toISOString(), ngay: homNay,
    duAn: { ten: 'TONY FRUIT — Fanpage', trangThai: 'Đang chạy', fanpage: kpi && kpi.fanpage ? kpi.fanpage.ten : (kpi ? '' : '') },
    doiNgu, taiLieu, viec, soViecHomNay: viec.filter((v) => v.ngay === homNay).length, kpi,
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
