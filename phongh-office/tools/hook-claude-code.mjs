/**
 * Hook Claude Code (PreToolUse) → ghi 1 dòng hoạt động thật vào phongh-office/du-lieu/events.jsonl.
 * Văn phòng PhongH đọc file này qua GET /phongh-office/api/su-kien để hiện "HOẠT ĐỘNG THẬT"
 * và làm sáng phòng ban tương ứng.
 *
 * Không tự gắn hook — chạy: node phongh-office/tools/gan-hook.cjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PHONG_BAN } from '../du-lieu.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(HERE, '..', 'du-lieu', 'events.jsonl');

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

function chiTiet(inp) {
  if (!inp || typeof inp !== 'object') return '';
  const lay = inp.file_path || inp.notebook_path || inp.command || inp.pattern || inp.query || inp.url ||
    inp.prompt || inp.description || inp.subagent_type || '';
  const s = String(lay).replace(/\s+/g, ' ').trim();
  return s.length > 160 ? s.slice(0, 157) + '…' : s;
}

let raw = '';
process.stdin.setEncoding('utf8');
try {
  for await (const c of process.stdin) raw += c;
  const j = JSON.parse(raw || '{}');
  const inp = j.tool_input || {};
  const agent = timAgent(inp.subagent_type, j.agent_type, j.agent_id, j.transcript_path);
  const ev = {
    luc: new Date().toISOString(),
    congCu: j.tool_name || j.hook_event_name || 'Claude',
    chiTiet: chiTiet(inp),
    phong: agent ? agent.phong : null,
    agent: agent ? agent.slug : null,
    ten: agent ? agent.ten : (j.agent_type ? String(j.agent_type) : 'Claude'),
  };
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.appendFileSync(OUT, JSON.stringify(ev) + '\n', 'utf8');
} catch { /* hook không được làm hỏng phiên Claude Code */ }
process.exit(0);
