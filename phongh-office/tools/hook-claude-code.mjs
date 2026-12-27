/**
 * Hook Claude Code (PreToolUse, Notification, Stop, SubagentStop) → ghi hoạt động thật vào
 * phongh-office/du-lieu/events.jsonl + cộng dồn token hôm nay vào phongh-office/du-lieu/dung-luong.json.
 * Văn phòng PhongH đọc các file này qua GET /phongh-office/api/su-kien để hiện "HOẠT ĐỘNG THẬT",
 * phiên Claude Code đang chạy / đang chờ bạn duyệt, và token đã dùng hôm nay.
 *
 * Không tự gắn hook — chạy: node phongh-office/tools/gan-hook.cjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PHONG_BAN } from '../du-lieu.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DU_LIEU = path.resolve(HERE, '..', 'du-lieu');
const OUT = path.join(DU_LIEU, 'events.jsonl');
const DUNG_LUONG = path.join(DU_LIEU, 'dung-luong.json');

const THEO_SLUG = new Map();
const THEO_TEN = new Map();
for (const pb of PHONG_BAN) for (const a of pb.agents) {
  const v = { phong: pb.id, slug: a.slug, ten: a.ten };
  THEO_SLUG.set(a.slug, v);
  THEO_TEN.set(a.ten.toLowerCase(), v);
}

function timAgent(...ung) {
  for (let s of ung) {
    if (!s) continue;
    s = String(s).trim();
    if (THEO_SLUG.has(s)) return THEO_SLUG.get(s);
    const th = s.toLowerCase();
    if (THEO_TEN.has(th)) return THEO_TEN.get(th);
    const b = path.basename(s).replace(/\.jsonl$/i, '').replace(/^agent-/i, '');
    if (THEO_SLUG.has(b)) return THEO_SLUG.get(b);
    const b2 = b.replace(/^phongh-/, '');
    if (THEO_SLUG.has(b2)) return THEO_SLUG.get(b2);
    for (const [slug, v] of THEO_SLUG) if (th.endsWith(slug)) return v;
  }
  return null;
}

function ngan(s, n = 160) {
  s = String(s || '').replace(/\s+/g, ' ').trim();
  return s.length > n ? s.slice(0, n - 1) + '…' : s;
}
function chiTiet(inp) {
  if (!inp || typeof inp !== 'object') return '';
  const lay = inp.file_path || inp.notebook_path || inp.command || inp.pattern || inp.query || inp.url ||
    inp.prompt || inp.description || inp.subagent_type || '';
  return ngan(lay);
}

/* Cộng dồn token từ transcript (JSONL) — đọc tăng dần theo offset, mỗi message.id tính 1 lần
 * (transcript ghi lặp 1 assistant message nhiều dòng khi stream). */
function docBangGia() {
  try { return JSON.parse(fs.readFileSync(path.join(HERE, '..', 'bang-gia.json'), 'utf8')); } catch { return {}; }
}
function tienCua(model, p, bg) {
  const g = bg[model] || bg.default || { vao: 0, ra: 0, cacheDoc: 0, cacheTao: 0 };
  return (p.vao * (g.vao || 0) + p.ra * (g.ra || 0) + p.cacheDoc * (g.cacheDoc || 0) + p.cacheTao * (g.cacheTao || 0)) / 1e6;
}
function capNhatDungLuong(j) {
  const tp = j.transcript_path;
  if (!tp) return;
  let size = 0; try { size = fs.statSync(tp).size; } catch { return; }
  const ngay = new Date().toLocaleDateString('sv'); // YYYY-MM-DD theo giờ máy
  let st; try { st = JSON.parse(fs.readFileSync(DUNG_LUONG, 'utf8')); } catch { st = null; }
  if (!st || typeof st !== 'object') st = {};
  if (st.ngay !== ngay) { st.ngay = ngay; st.tong = { vao: 0, ra: 0, cacheDoc: 0, cacheTao: 0, luot: 0 }; st.phien = {}; }
  st.tong = st.tong || { vao: 0, ra: 0, cacheDoc: 0, cacheTao: 0, luot: 0 };
  st.phien = st.phien || {};
  st.tienDo = st.tienDo || {};
  const sid = j.session_id || path.basename(tp).replace(/\.jsonl$/i, '');
  const p = st.phien[sid] || (st.phien[sid] = { model: '', vao: 0, ra: 0, cacheDoc: 0, cacheTao: 0, luot: 0, context: 0, contextMax: 0 });
  const td = st.tienDo[tp] || (st.tienDo[tp] = { doc: 0, ids: [] });
  if (size < td.doc) { td.doc = 0; td.ids = []; } // transcript bị ghi lại
  if (size > td.doc) {
    const buf = Buffer.alloc(size - td.doc);
    const fd = fs.openSync(tp, 'r');
    try { fs.readSync(fd, buf, 0, buf.length, td.doc); } finally { fs.closeSync(fd); }
    const cuoi = buf.lastIndexOf(10); // chỉ xử lý tới dòng hoàn chỉnh cuối cùng
    if (cuoi >= 0) {
      td.doc += cuoi + 1;
      const ids = new Set(td.ids);
      for (const line of buf.slice(0, cuoi + 1).toString('utf8').split('\n')) {
        if (!line) continue;
        let x; try { x = JSON.parse(line); } catch { continue; }
        const m = x.message;
        if (x.type !== 'assistant' || !m || !m.usage || !m.id || ids.has(m.id)) continue;
        ids.add(m.id); td.ids.push(m.id);
        // transcript dài nhiều ngày: chỉ cộng token của HÔM NAY (dòng không có timestamp thì tính)
        if (x.timestamp && new Date(x.timestamp).toLocaleDateString('sv') !== ngay) continue;
        const u = m.usage;
        const vao = u.input_tokens || 0, ra = u.output_tokens || 0;
        const cd = u.cache_read_input_tokens || 0, ct = u.cache_creation_input_tokens || 0;
        p.vao += vao; p.ra += ra; p.cacheDoc += cd; p.cacheTao += ct; p.luot++;
        p.context = vao + cd + ct;
        if (m.model) p.model = m.model;
        st.tong.vao += vao; st.tong.ra += ra; st.tong.cacheDoc += cd; st.tong.cacheTao += ct; st.tong.luot++;
      }
      if (td.ids.length > 400) td.ids = td.ids.slice(-400);
    }
  }
  if (j.model) p.model = j.model;
  const cw = j.context_window && j.context_window.context_window_size;
  if (cw) p.contextMax = cw;
  const bg = docBangGia();
  let tongTien = 0;
  for (const x of Object.values(st.phien)) {
    x.tien = Math.round(tienCua(x.model, x, bg) * 10000) / 10000;
    tongTien += x.tien;
  }
  st.tong.tien = Math.round(tongTien * 10000) / 10000;
  fs.mkdirSync(DU_LIEU, { recursive: true });
  fs.writeFileSync(DUNG_LUONG, JSON.stringify(st, null, 1) + '\n', 'utf8');
}

const LOAI = { Notification: 'cho-duyet', Stop: 'xong', SubagentStop: 'xong', PostToolUseFailure: 'loi', StopFailure: 'loi' };

let raw = '';
process.stdin.setEncoding('utf8');
try {
  for await (const c of process.stdin) raw += c;
  const j = JSON.parse(raw || '{}');
  const evTen = j.hook_event_name || 'PreToolUse';
  const loai = LOAI[evTen] || 'lam';
  const inp = j.tool_input || {};
  const agent = timAgent(inp.subagent_type, j.agent_type, j.agent_id, j.transcript_path);
  let congCu, ct;
  if (loai === 'cho-duyet') { congCu = 'Chờ duyệt'; ct = ngan(j.message || 'Claude Code cần bạn xử lý'); }
  else if (evTen === 'Stop') { congCu = 'Xong lượt'; ct = ngan(j.last_assistant_message || ''); }
  else if (evTen === 'SubagentStop') { congCu = 'Xong agent'; ct = ngan(j.last_assistant_message || ''); }
  else if (loai === 'loi') { congCu = j.tool_name || evTen; ct = chiTiet(inp) || ngan(j.error || j.message || ''); }
  else { congCu = j.tool_name || evTen; ct = chiTiet(inp); }
  const ev = {
    luc: new Date().toISOString(),
    loai,
    congCu,
    chiTiet: ct,
    phong: agent ? agent.phong : null,
    agent: agent ? agent.slug : null,
    ten: agent ? agent.ten : (j.agent_type ? String(j.agent_type) : 'Claude'),
    phien: String(j.session_id || ''),
    cwd: j.cwd ? path.basename(String(j.cwd)) : '',
    model: String(j.model || ''),
  };
  fs.mkdirSync(DU_LIEU, { recursive: true });
  try { // log quá 2MB thì cắt còn 2000 dòng gần nhất để file không phình mãi
    if (fs.statSync(OUT).size > 2 * 1024 * 1024) {
      const ls = fs.readFileSync(OUT, 'utf8').split('\n').filter(Boolean);
      fs.writeFileSync(OUT, ls.slice(-2000).join('\n') + '\n', 'utf8');
    }
  } catch {}
  fs.appendFileSync(OUT, JSON.stringify(ev) + '\n', 'utf8');
  try { capNhatDungLuong(j); } catch { /* token là phụ — lỗi không được làm hỏng hook */ }
} catch { /* hook không được làm hỏng phiên Claude Code */ }
process.exit(0);
