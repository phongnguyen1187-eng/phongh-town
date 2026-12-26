/**
 * Sinh 18 ảnh trưởng phòng cho Văn phòng PhongH bằng MiniMax Image-01 (nền cyan #00FFFF).
 * Bản 26/12/2026 (lần 2): phong cách "executive mascot" — suit thanh lịch, đồng brass, porcelain ivory
 * cho hợp văn phòng kính + gỗ óc chó + đồng.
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

const BG = 'Background: one solid flat pure chroma-key cyan (#00FFFF), no gradient, no shadow, no floor, no scenery.';

const BASE = `Square 1:1 image, ~1536x1536. ${BG} Subject: one luxury collectible vinyl-figure mascot of a stylish young professional woman standing upright in the centre, full body visible, about 72% of image height. Smooth rounded matte porcelain head, neat modern medium-length bob hair, tiny black bead eyes set wide apart, small confident friendly smile, subtle rosy cheeks. She wears a tailored charcoal-navy double-breasted blazer with satin lapels, a crisp white high-collar blouse fully buttoned, a slim satin gold-brass neck scarf, tiny brass buttons, matching tailored trousers and small polished black leather flats. Elegant modest business attire fully covering the body. Short simple arms and legs, one hand raised in a friendly small wave. Style: high-end designer toy, refined executive mascot, satin and matte porcelain materials, subtle gold trim, soft studio lighting with gentle rim light, premium 3D render, clean elegant look. Constraints: one character only, modest professional clothing, no cleavage, no bare midriff, no text, no watermark, no border, no extra props, no sharp details, no outlines.`;

const ACC = {
  'academic':           'The character wears a tiny black graduation cap with a gold tassel and holds a slim dark leather book.',
  'design':             'The character wears small round gold-rimmed glasses and holds a slim leather portfolio and a fountain pen.',
  'engineering':        'The character holds a small silver laptop in one hand and a slim brass wrench in the other.',
  'finance':            'The character wears a small gold pocket-watch chain on the vest and holds a slim gold calculator.',
  'game-development':   'The character wears a slim brass headset over the ears and holds a small black game controller.',
  'gis':                'The character holds a small rolled parchment map tied with a gold ribbon and wears a small brass compass.',
  'healthcare':         'The character wears a tiny white doctor jacket with a small brass stethoscope around the neck.',
  'marketing':          'The character holds a small brass megaphone in one hand and wears a slim headset.',
  'paid-media':         'The character holds a small round brass target plaque with a tiny dart in the centre.',
  'product':            'The character holds a small elegant matte black gift box tied with a gold ribbon.',
  'project-management': 'The character holds a slim dark clipboard with a small gold pocket watch.',
  'research':           'The character holds a small brass magnifying glass and a leather notebook.',
  'sales':              'The character holds a small dark leather briefcase and wears a slim gold tie pin.',
  'security':           'The character wears a small matte black shield badge with a gold rim and holds a tiny brass key.',
  'spatial-computing':  'The character wears a sleek white-and-gold virtual-reality headset and holds a tiny glowing gold-edged cube.',
  'specialized':        'The character holds a slim gold-tipped wand and a small dark leather toolbox.',
  'support':            'The character wears a sleek headset with a tiny microphone and raises one hand in a wave.',
  'testing':            'The character wears a tiny pair of gold-rimmed safety glasses and holds a small glass beaker.',
};

async function gen(name, prompt) {
  if (prompt.length >= 1500) throw new Error(`prompt dai ${prompt.length} ky tu (MiniMax gioi han <1500)`);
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
