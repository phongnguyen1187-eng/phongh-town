/**
 * Sinh ảnh minh họa isometric 3D cho thị trấn (Bước 6) bằng MiniMax Image-01.
 *
 *   node tools/gen-anh-minh-hoa.mjs              → sinh tất cả
 *   node tools/gen-anh-minh-hoa.mjs cho-trai-cay → sinh một cái
 *
 * Ảnh gốc nền cyan ghi vào anh_minh_hoa_goc/, xong chạy:
 *   node tools/xoa-nen.cjs --src=anh_minh_hoa_goc --dest=anh_minh_hoa --names=<danh sách> --no-balance
 *
 * LƯU Ý: nền BẮT BUỘC là cyan (#00FFFF) — xem README.md mục 4.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const OUT = path.join(ROOT, 'anh_minh_hoa_goc');
const KEY = process.env.ANTHROPIC_AUTH_TOKEN;
const ENDPOINT = 'https://api.minimax.io/v1/image_generation';

const BG = 'Background: fill the whole square with one solid flat pure chroma-key cyan (#00FFFF) as a perfectly flat solid colour field, no studio backdrop, no texture, no gradient, no vignette, no floor, no ground, no cast shadow, no scenery.';

/* Tông màu của thị trấn: pastel ấm, gỗ sáng, xanh bạc hà, hồng đào */
const STYLE = 'Style: cute isometric 3D diorama render, soft pastel palette (warm cream, light wood, mint green, peach pink, sky blue), chunky rounded shapes, soft even studio lighting, no cast shadow, clean and simple, high-end 3D toy render. Constraints: one object only, no text, no letters, no watermark, no border, no people, no background scenery.';

const DS = {
  'nghien-cuu':        'Subject: one small isometric desk with a big magnifying glass, a stack of three books and a small globe on top.',
  'viet-bai':          'Subject: one small isometric writing desk with an open notebook, a big yellow pencil and a cup of tea on top.',
  'kiem-duyet':        'Subject: one small isometric desk with a clipboard checklist showing green tick marks and a wooden rubber stamp on top.',
  'dang-facebook':     'Subject: one small isometric smartphone standing upright showing a big pink heart and a white paper plane.',
  'do-so-lieu':        'Subject: one small isometric 3D bar chart with four pastel bars and a green arrow pointing up.',
  'tra-loi-comment':   'Subject: one small isometric rounded chat bubble with three dots inside and a small headset beside it.',
  'cho-trai-cay':      'Subject: one small isometric fruit market stall with three wooden crates full of colourful fruit and a striped awning.',
  'vao-cua-thi-tran':  'Subject: one small isometric welcome arch gate with two posts, a curved sign board and two small lanterns.',
  'hop-qua':           'Subject: one small isometric gift basket with fruit inside, a big pink ribbon bow and a handle.',
  'xe-giao-hang':      'Subject: one small isometric delivery van with a pastel mint body, cream roof and round wheels.',
};

async function gen(name, prompt) {
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: 'image-01', prompt, aspect_ratio: '1:1', n: 1, response_format: 'url' })
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const j = await res.json();
  const url = j?.data?.image_urls?.[0];
  if (!url) throw new Error('khong co image_urls');
  fs.mkdirSync(OUT, { recursive: true });
  const buf = Buffer.from(await (await fetch(url)).arrayBuffer());
  fs.writeFileSync(path.join(OUT, name + '.jpg'), buf);
  console.log(`  ${name}.jpg  ${(buf.length / 1024).toFixed(0)} KB`);
}

const want = process.argv.slice(2);
const jobs = want.length ? want : Object.keys(DS);
if (!KEY) { console.error('Thieu bien ANTHROPIC_AUTH_TOKEN'); process.exit(2); }
const fail = [];
for (const j of jobs) {
  if (!DS[j]) { console.error(`  ${j}: khong co trong danh sach`); continue; }
  try {
    await gen(j, `Create one square 1:1 image, about 1536 x 1536. ${BG} ${DS[j]} The object sits in the centre, fully visible with space around it, about 70% of the image width. ${STYLE}`);
  } catch (e) { console.error(`  ${j}: LOI ${e.message}`); fail.push(j); }
  await new Promise(r => setTimeout(r, 1500));
}
console.log('\nXong' + (fail.length ? ` (loi: ${fail.join(', ')})` : '') + '. Tiep theo chay xoa-nen.cjs');
