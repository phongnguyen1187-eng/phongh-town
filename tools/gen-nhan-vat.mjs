/**
 * Sinh 11 ảnh nhân vật (chibi vector) cho văn phòng AI bằng MiniMax Image-01.
 *
 *   node tools/gen-nhan-vat.mjs            → sinh tất cả
 *   node tools/gen-nhan-vat.mjs nghien-cuu → sinh một nhân vật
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

const BASE = `Create one square 1:1 image, about 1536 x 1536. ${BG} Subject: one cute chibi character (big head, small body, about 2.5 heads tall) standing upright in the centre, full body visible with space around it, about 70% of the image height. Style: clean modern flat vector illustration, smooth rounded shapes, simple crisp edges, soft pastel and vibrant professional colours, gentle minimal shading, big friendly eyes, small happy smile, soft rosy cheeks, neat hair. Professional office outfit, modest and tasteful. Constraints: one character only, no text, no watermark, no border, no extra props, no outlines, no photorealism.`;

const ACC = {
  'giam-doc': 'A confident woman with neat dark hair in a bun, wearing a tailored deep navy blazer with a thin gold trim and a white blouse, small golden lapel pin, holding a slim leather folder under one arm. The blazer is solid deep navy with gold trim only, no teal, no cyan, no light blue on the clothing.',
  'chinh': 'A friendly young man with short neat hair, wearing a light grey vest over a white shirt with a slim silver tie, a brown mail satchel strap across his chest, holding a small sealed envelope.',
  'dieu-phoi': 'A cheerful woman with a short bob haircut, wearing a rose-pink blazer over a white blouse, a slim headset with a small microphone, holding a round desk clock and pointing forward.',
  'nghien-cuu': 'A curious young woman with round glasses and shoulder-length dark hair, wearing a sky-blue shirt with rolled sleeves, holding a wooden clipboard and a magnifying glass.',
  'viet-bai': 'A thoughtful young woman with a long ponytail, wearing a soft lavender cardigan over a white shirt, holding a small notebook and a pencil.',
  'kiem-duyet': 'A calm confident man with neat short hair, wearing a mint-green blazer over a white shirt, holding a checklist clipboard with a green check mark.',
  'dang-facebook': 'A lively young woman with wavy hair, wearing a sky-blue shirt and a small headset with microphone, holding a smartphone in one hand and giving a thumbs up.',
  'it': 'A friendly young man with messy short hair and small round glasses, wearing a teal hoodie with a headset with microphone around his neck, holding a small silver laptop in one hand and a tiny wrench in the other.',
  'do-so-lieu': 'A cheerful young man with short hair and a bright orange polo shirt, holding a tablet with a simple pastel bar chart on its screen.',
  'tra-loi-comment': 'A warm smiling young woman with a bun hairstyle, wearing a soft rose-pink shirt with a small headset, holding a rounded speech-bubble card. The shirt is solid rose pink only, no teal, no cyan, no light blue on the clothing.',
  'cho-trai-cay': 'A cheerful gardener-vendor wearing a wide straw hat and a lime-green apron over a cream shirt, holding a woven basket full of colourful fruits (red apple, orange, yellow banana, green grapes).'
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
  try { await gen(j, BASE + ' The character: ' + (ACC[j] || '')); }
  catch (e) { console.error(`  ${j}: LOI ${e.message}`); }
  await new Promise(r => setTimeout(r, 1500));
}
console.log('\nXong. Tiep theo chay: node tools/xoa-nen.cjs --names=' + Object.keys(ACC).join(','));
