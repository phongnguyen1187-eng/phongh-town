#!/usr/bin/env node
/**
 * Hook Claude Code → ghi 1 dòng JSON vào van-phong-ai/du-lieu/events.jsonl.
 * Server.mjs đọc file này; trang AGENT HQ hiện sự kiện trong HOẠT ĐỘNG TRỰC TIẾP.
 *
 * CHỈ chạy khi người dùng tự thêm vào .claude/settings.json (xem README). KHÔNG tự gắn hook.
 * Không bao giờ làm hỏng phiên Claude Code: mọi lỗi đều nuốt và thoát 0.
 *
 * Ví dụ settings.json:
 *   "hooks": {
 *     "PreToolUse": [{ "matcher": "*", "hooks": [{ "type": "command",
 *       "command": "node \"D:/MCP GOOGLE/marketing-ai-agent/phongh-town/van-phong-ai/tools/hook-claude-code.cjs\"" }] }],
 *     "SubagentStart": [{ "hooks": [{ "type": "command",
 *       "command": "node \"D:/MCP GOOGLE/marketing-ai-agent/phongh-town/van-phong-ai/tools/hook-claude-code.cjs\"" }] }]
 *   }
 */
const fs = require('fs');
const path = require('path');
let s = '';
process.stdin.on('data', (c) => { s += c; });
process.stdin.on('end', () => {
  try {
    const j = JSON.parse(s || '{}');
    let agent = j.agent_type || j.agent_name || j.subagent_type || '';
    if (!agent && j.transcript_path) { const m = String(j.transcript_path).match(/agent-([a-z0-9-]+)/i); if (m) agent = m[1]; }
    agent = agent || 'claude';
    const vao = j.tool_input || {};
    const chiTiet = String(vao.file_path || vao.path || vao.command || vao.query || vao.pattern || vao.description || '')
      .replace(/\s+/g, ' ').slice(0, 80);
    const ev = { luc: new Date().toISOString(), ten: agent, loai: j.hook_event_name || '', congCu: j.tool_name || '', chiTiet };
    const dir = path.join(__dirname, '..', 'du-lieu');
    fs.mkdirSync(dir, { recursive: true });
    fs.appendFileSync(path.join(dir, 'events.jsonl'), JSON.stringify(ev) + '\n');
  } catch (e) { /* bỏ qua */ }
  process.exit(0);
});
