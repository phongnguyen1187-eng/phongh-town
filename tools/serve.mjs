#!/usr/bin/env node
/**
 * Server tĩnh cho thị trấn 3D — thay cho `python -m http.server` (máy này không có Python).
 *
 *   node tools/serve.mjs            → chạy ở cổng 3421
 *   node tools/serve.mjs 8080       → chạy ở cổng khác
 *
 * Mở http://localhost:3421/
 *
 * Vì sao cần server thay vì mở file://
 * - Trình duyệt chặn tải mô hình 3D (.glb/.gltf) và texture qua file:// (CORS).
 * - Three.js dùng ES module nên cũng không chạy được từ file://.
 */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = Number(process.argv[2]) || 3421;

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

http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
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
  console.log('Thư mục gốc: ' + ROOT);
  console.log('Nhấn Ctrl+C để tắt.');
});
