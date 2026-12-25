/**
 * Sinh 7 ảnh nhân vật cho thị trấn bằng MiniMax Image-01.
 *
 *   node tools/gen-nhan-vat.mjs            → sinh tất cả
 *   node tools/gen-nhan-vat.mjs nghien-cuu → sinh một bé
 *
 * Key lấy từ biến môi trường ANTHROPIC_AUTH_TOKEN (đã có sẵn trên máy này).
 * Ảnh gốc nền cyan ghi vào linh_vat_goc/, xong chạy tools/xoa-nen.cjs.
 *
 * LƯU Ý: nền BẮT BUỘC là cyan (#00FFFF) — xem README.md mục 4 để biết vì sao.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const OUT = path.join(ROOT, 'linh_vat_goc');
const KEY = process.env.ANTHROPIC_AUTH_TOKEN;
const ENDPOINT = 'https://api.minimax.io/v1/image_generation';

const BG = 'Background: fill the whole square with one solid flat pure chroma-key cyan (#00FFFF) as a perfectly flat solid colour field, no studio backdrop, no texture, no gradient, no vignette, no floor, no ground, no cast shadow, no scenery.';

const BASE = `Create one square 1:1 image, about 1536 x 1536. ${BG} Subject: one small cute plush toy character standing upright in the centre, full body visible with space around it, about 70% of the image height. The character is a soft rounded hood-and-body bean shape in short dense warm vanilla fleece, slightly wider at the bottom, with a big flat oval peach face window. Face: two tiny black dot eyes set wide apart, a tiny happy open smile, soft pink blush. Short stubby fleece arms, one arm raised in a small wave. A narrow deep burgundy knitted scarf wraps the neck with one short tail in front. Style: very simple, cute, baby-like, calm and friendly. Soft studio lighting, even soft lighting, no cast shadow, high-end 3D plush render, visible soft fleece texture. Constraints: one character only, no text, no watermark, no border, no extra props, no sharp details, no outlines.`;

const ACC = {
  'nghien-cuu': 'The character wears a small magnifying glass on a strap and holds a wooden clipboard.',
  'viet-bai': 'The character holds a small pencil up in one hand and looks down as if writing.',
  'kiem-duyet': 'The character wears a tiny monocle and folds both arms calmly.',
  'dang-facebook': 'The character wears a small headset with a microphone and waves enthusiastically.',
  'it': 'The character wears tiny round glasses and a small headset, holds a small silver wrench in one hand and a tiny laptop under the other arm.',
  'do-so-lieu': 'The character wears a small bandana printed with a bar chart and holds a tiny magnifier.',
  'tra-loi-comment': 'The character holds a small rounded blank speech bubble prop in one hand.',
  'cho-trai-cay': 'The character wears a tiny straw hat shaped like a fruit basket and holds a small red apple.',
  'giam-doc': 'The character wears a small shiny gold crown and holds a tiny brown briefcase.',
  'dieu-phoi': 'The character wears a small headset with a microphone and holds a small round clock, one arm pointing forward.',
  'chinh': 'The character wears a small dark cap and carries a brown mail satchel on a strap across the body.'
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
const jobs = want.length ? want : Object.keys(ACC);
if (!KEY) { console.error('Thieu bien ANTHROPIC_AUTH_TOKEN'); process.exit(2); }
for (const j of jobs) {
  try { await gen(j, BASE + ' ' + (ACC[j] || '')); }
  catch (e) { console.error(`  ${j}: LOI ${e.message}`); }
  await new Promise(r => setTimeout(r, 1500));
}
console.log('\nXong. Tiep theo chay: node tools/xoa-nen.cjs');
