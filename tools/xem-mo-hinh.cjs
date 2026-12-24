/**
 * Xem truoc cac mo hinh Kenney de chon dung mo hinh cho Bước 5.
 *   node tools/xem-mo-hinh.cjs [nhom]
 * Gom nhom: nha (nha CityKit), cay (cay), duong (duong), khac (khac)
 */
const fs = require('fs');
const path = require('path');
const PUPPETEER_PATH = process.env.PUPPETEER_PATH || 'D:/MCP GOOGLE/node_modules/puppeteer';
const puppeteer = require(PUPPETEER_PATH);
const ROOT = __dirname.replace(/[\\/]tools$/, '');

const NHOM = {
  nha: {
    thu_muc: 'mo_hinh/CityKitSuburban/Models/GLB format/',
    ten: ['building-type-a', 'building-type-c', 'building-type-e', 'building-type-g',
          'building-type-i', 'building-type-k', 'building-type-m', 'building-type-o',
          'building-type-q', 'building-type-s', 'building-type-u'],
  },
  nha2: {
    thu_muc: 'mo_hinh/CityKitCommercial/Models/GLB format/',
    ten: ['building-a', 'building-d', 'building-g', 'building-j', 'building-m',
          'building-skyscraper-a', 'low-detail-building-a', 'low-detail-building-h',
          'detail-awning', 'detail-parasol-a', 'detail-overhang'],
  },
  cay: {
    thu_muc: 'mo_hinh/NatureKit/Models/GLTF format/',
    ten: ['tree_default', 'tree_oak', 'tree_detailed', 'tree_blocks', 'tree_fat',
          'tree_pineTallA', 'tree_small', 'tree_tall', 'plant_bushLarge',
          'pot_large', 'sign', 'statue_obelisk'],
  },
  duong: {
    thu_muc: 'mo_hinh/NatureKit/Models/GLTF format/',
    ten: ['ground_pathStraight', 'ground_pathTile', 'path_stone', 'path_wood',
          'platform_stone', 'bed', 'campfire_logs', 'log_stack', 'stump_round',
          'cliff_rock', 'rock_largeA', 'bridge_center_stone'],
  },
};

const nhom = process.argv[2] || 'nha';
const n = NHOM[nhom];
if (!n) { console.error('Nhom khong co: ' + Object.keys(NHOM).join(', ')); process.exit(1); }

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
body{margin:0;background:#20293a;font-family:Consolas,monospace}
#c{display:grid;grid-template-columns:repeat(6,1fr);gap:4px;padding:8px}
figure{margin:0;background:#39445c;border-radius:6px;text-align:center;padding:4px}
img{width:100%;height:150px;object-fit:contain}
figcaption{color:#cfe;font-size:10px;padding:2px}
</style></head><body><div id="c"></div>
<script type="importmap">{"imports":{"three":"/vendor/three.module.js","three/addons/":"/vendor/addons/"}}</script>
<script type="module">
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
const ten = ${JSON.stringify(n.ten)};
const thuMuc = '/' + ${JSON.stringify(n.thu_muc)};
const loader = new GLTFLoader();
let x = 0;
for (const t of ten){
  loader.load(thuMuc + t + '.glb', (gltf)=>{
    const o = gltf.scene;
    const b = new THREE.Box3().setFromObject(o);
    const h = b.max.y - b.min.y;
    o.scale.setScalar(4 / h);
    o.position.y -= b.min.y * o.scale.y;
    o.rotation.y = Math.PI * 0.25;
    const r = new THREE.WebGLRenderer({ antialias:true, alpha:true });
    r.setSize(240,150); r.setClearColor(0x39445c, 1);
    const sc = new THREE.Scene();
    sc.add(o);
    sc.add(new THREE.HemisphereLight(0xffffff, 0x556070, 1.4));
    const d = new THREE.DirectionalLight(0xffffff, 2.0); d.position.set(4,6,5); sc.add(d);
    const c = new THREE.PerspectiveCamera(40, 240/150, 0.1, 100);
    c.position.set(6,4.5,6); c.lookAt(0,1.8,0);
    r.render(sc, c);
    const f = document.createElement('figure');
    const img = new Image(); img.src = r.domElement.toDataURL();
    f.appendChild(img);
    const cap = document.createElement('figcaption'); cap.textContent = t; f.appendChild(cap);
    document.getElementById('c').appendChild(f);
    window.__xong = (window.__xong||0)+1;
  }, undefined, ()=>{ window.__xong = (window.__xong||0)+1; });
}
</script></body></html>`;

fs.writeFileSync(path.join(ROOT, 'output', '_xem-mo-hinh.html'), html);

(async () => {
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--enable-webgl', '--ignore-gpu-blocklist',
      '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-gpu-sandbox'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1500, height: 1100 });
  page.on('pageerror', (e) => console.log('[pageerror] ' + e.message));
  await page.goto('http://localhost:3421/output/_xem-mo-hinh.html', { waitUntil: 'networkidle2', timeout: 60000 });
  await page.waitForFunction(() => window.__xong >= 12, { timeout: 60000 }).catch(() => {});
  await new Promise((r) => setTimeout(r, 1200));
  const f = path.join(ROOT, 'output', `mo-hinh-${nhom}.png`);
  await page.screenshot({ path: f, fullPage: true });
  console.log('OK -> ' + f);
  await browser.close();
})().catch((e) => { console.error('LOI:', e.message); process.exit(1); });
