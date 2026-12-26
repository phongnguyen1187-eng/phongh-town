/**
 * Sinh 18 ảnh trưởng phòng cho Văn phòng PhongH bằng MiniMax Image-01 (nền cyan #00FFFF).
 *
 *   node phongh-office/tools/gen-nhan-vat.mjs                 → sinh cả 18
 *   node phongh-office/tools/gen-nhan-vat.mjs design finance  → sinh vài phòng
 *
 * Key: biến môi trường ANTHROPIC_AUTH_TOKEN (giống tools/gen-nhan-vat.mjs của thị trấn).
 * Ảnh gốc vào phongh-office/linh_vat_goc/, xoá nền bằng:
 *   node tools/xoa-nen.cjs --src=phongh-office/linh_vat_goc --dest=phongh-office/linh_vat --names=a,b,c --no-balance
 * Nền BẮT BUỘC cyan — xem README.md mục 4.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(HERE, '..', 'linh_vat_goc');
const KEY = process.env.ANTHROPIC_AUTH_TOKEN;
const ENDPOINT = 'https://api.minimax.io/v1/image_generation';

const BG = 'Background: fill the whole square with one solid flat pure chroma-key cyan (#00FFFF) as a perfectly flat solid colour field, no studio backdrop, no texture, no gradient, no vignette, no floor, no ground, no cast shadow, no scenery.';

const BASE = `Create one square 1:1 image, about 1536 x 1536. ${BG} Subject: one small cute plush toy character standing upright in the centre, full body visible with space around it, about 70% of the image height. The character is a soft rounded hood-and-body bean shape in short dense warm vanilla fleece, slightly wider at the bottom, with a big flat oval peach face window. Face: two tiny black dot eyes set wide apart, a tiny happy open smile, soft pink blush. Short stubby fleece arms, one arm raised in a small wave. A narrow deep burgundy knitted scarf wraps the neck with one short tail in front. Style: very simple, cute, baby-like, calm and friendly. Soft studio lighting, even soft lighting, no cast shadow, high-end 3D plush render, visible soft fleece texture. Constraints: one character only, no text, no watermark, no border, no extra props, no sharp details, no outlines.`;

const ACC = {
  'academic':           'The character wears a tiny graduation cap with a small tassel and holds a small closed book.',
  'design':             'The character wears a tiny blue beret and holds a small wooden paint palette and a paintbrush.',
  'engineering':        'The character wears tiny round glasses and a small headset, holds a small silver wrench in one hand and a tiny laptop under the other arm.',
  'finance':            'The character wears a tiny dark vest with a small gold coin badge and holds a small calculator.',
  'game-development':   'The character wears a small gaming headset and holds a small game controller with both hands.',
  'gis':                'The character holds a small folded paper map and wears a tiny round compass on a strap.',
  'healthcare':         'The character wears a tiny white doctor coat and a small stethoscope around the neck.',
  'marketing':          'The character holds a small shiny megaphone up in one hand and wears a tiny headset with microphone.',
  'paid-media':         'The character wears a small target bullseye badge on the chest and holds a tiny dart.',
  'product':            'The character holds a small brown cardboard product box with both hands.',
  'project-management': 'The character wears a small lanyard badge and holds a tiny clipboard with a small round stopwatch.',
  'research':           'The character wears a small magnifying glass on a strap and holds a wooden clipboard.',
  'sales':              'The character wears a tiny dark tie and holds a small brown briefcase with a small rising arrow chart.',
  'security':           'The character wears a small shield badge on the chest and holds a tiny golden key.',
  'spatial-computing':  'The character wears a small white virtual-reality headset over the eyes and holds a tiny glowing cube.',
  'specialized':        'The character wears a tiny star-shaped badge and holds a small sparkling wand and a tiny toolbox.',
  'support':            'The character wears a small life-ring badge and a headset with microphone, one arm raised in a wave.',
  'testing':            'The character wears tiny safety goggles and holds a small glass beaker in one hand and a clipboard in the other.',
};

async function gen(name, prompt) {
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: 'image-01', prompt, aspect_ratio: '1:1', n: 1, response_format: 'url' }),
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

// chạy song song 3 ảnh một lúc cho nhanh
let i = 0;
async function nguoi() {
  while (i < jobs.length) {
    const j = jobs[i++];
    const prompt = BASE + ' ' + (ACC[j] || '');
    let xong = false;
    for (let thu = 1; thu <= 2 && !xong; thu++) {
      try { await gen(j, prompt); xong = true; }
      catch (e) { console.log(`  LOI ${j} lan ${thu}: ${e.message}`); if (thu === 2) process.exitCode = 1; }
    }
  }
}
await Promise.all(Array.from({ length: Math.min(3, jobs.length) }, nguoi));
console.log('Xong. Buoc tiep: node tools/xoa-nen.cjs --src=phongh-office/linh_vat_goc --dest=phongh-office/linh_vat --names=' + jobs.join(',') + ' --no-balance');
