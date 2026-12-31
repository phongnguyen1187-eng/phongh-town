/* Cảnh 3D PhongH — văn phòng kính hiện đại: gỗ óc chó, đồng brass, đèn vàng ấm, nội thất Kenney Furniture Kit (CC0) */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { PHONG, DOI, TONG_AGENT, RONG, SAU, DUONG_A, DUONG_B, layPhong, cuaPhong, viTriBan } from './cau-hinh.js';

const GO = 0x6a452c, GO_DAM = 0x4a2f1d, KIM_LOAI = 0x2b3140, DONG = 0xc9a96a;
const TEN_MH = ['desk', 'deskCorner', 'chairDesk', 'chairModernCushion', 'chairRounded', 'computerKeyboard', 'computerMouse',
  'laptop', 'lampRoundTable', 'plantSmall1', 'plantSmall2', 'plantSmall3', 'pottedPlant', 'bookcaseOpen', 'bookcaseClosedWide',
  'rugRounded', 'rugRectangle', 'loungeDesignSofa', 'loungeChair', 'sideTable', 'trashcan', 'speakerSmall', 'tableCoffeeGlass'];
const CO_BONG = ['desk', 'deskCorner', 'chairDesk', 'chairModernCushion', 'chairRounded', 'pottedPlant', 'bookcaseOpen', 'bookcaseClosedWide',
  'loungeChair', 'loungeDesignSofa', 'sideTable', 'laptop', 'lampRoundTable', 'speakerSmall'];

export async function khoiTaoCanh() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(innerWidth, innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;
  renderer.shadowMap.enabled = true;
  // Chỉ nội thất và kiến trúc cố định đổ bóng.
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  renderer.domElement.addEventListener('webglcontextrestored', () => {
    renderer.shadowMap.needsUpdate = true;
  });
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  document.getElementById('canh-3d').appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x05060d);
  scene.fog = new THREE.Fog(0x05060d, 66, 140);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  // lệch phải để 6 cột phòng không bị bảng phòng ban (bên trái) che
  const TAM = new THREE.Vector3(-9.5, 0, -7.5);
  const HUONG = new THREE.Vector3(0, 0.82, 0.57).normalize();
  const cam = new THREE.OrthographicCamera(-46, 46, 29, -29, 0.1, 300);
  cam.position.copy(TAM).addScaledVector(HUONG, 70);
  cam.lookAt(TAM);

  const controls = new OrbitControls(cam, renderer.domElement);
  controls.target.copy(TAM);
  controls.enableDamping = true; controls.dampingFactor = 0.09;
  controls.enablePan = false;
  controls.minZoom = 0.7; controls.maxZoom = 3.4;
  controls.minPolarAngle = 0.15; controls.maxPolarAngle = 1.05;
  controls.minAzimuthAngle = -0.95; controls.maxAzimuthAngle = 0.95;
  controls.update();

  let camDich = null;
  function datLaiCamera() {
    const asp = innerWidth / innerHeight;
    const hW = Math.max(46.5, 17.5 * asp), hH = hW / asp;
    cam.left = -hW; cam.right = hW; cam.top = hH; cam.bottom = -hH;
    cam.updateProjectionMatrix();
  }
  datLaiCamera();
  addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight); datLaiCamera(); });

  /* ---------- đèn ---------- */
  scene.add(new THREE.HemisphereLight(0xa9c1ff, 0x0a0c14, 0.66));
  const dl = new THREE.DirectionalLight(0xffe3c0, 2.8);
  dl.position.set(-22, 42, 30);
  dl.castShadow = true;
  dl.shadow.mapSize.set(2048, 2048);
  Object.assign(dl.shadow.camera, { left: -40, right: 40, top: 34, bottom: -34, near: 1, far: 140 });
  dl.shadow.bias = -0.0005; dl.shadow.normalBias = 0.025;
  scene.add(dl);
  const dl2 = new THREE.DirectionalLight(0x7aa2ff, 0.7); dl2.position.set(28, 24, -28); scene.add(dl2);

  /* ---------- nạp mô hình Kenney (CC0) ---------- */
  const gltfLoader = new GLTFLoader();
  const mauModel = {};
  await Promise.all(TEN_MH.map(async (ten) => {
    try { const r = await gltfLoader.loadAsync('./mo_hinh/FurnitureKit/' + ten + '.glb'); mauModel[ten] = r.scene; }
    catch (e) { console.warn('Thiếu mô hình ' + ten, e); }
  }));

  /* ---------- helper dựng khối ---------- */
  const vat = (mau, opt = {}) => new THREE.MeshStandardMaterial({ color: mau, roughness: 0.7, metalness: 0.1, ...opt });
  const hop = (w, h, d, mau, opt) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mau && mau.isMaterial ? mau : vat(mau, opt));
  const dat = (m, x, y, z) => { m.position.set(x, y, z); return m; };
  const g = new THREE.Group(); scene.add(g);

  const matKinh = new THREE.MeshPhysicalMaterial({ color: 0xd6e9ff, transparent: true, opacity: 0.17, roughness: 0.06, metalness: 0.1, envMapIntensity: 1.4, side: THREE.DoubleSide, depthWrite: false });
  const matKhung = new THREE.MeshStandardMaterial({ color: KIM_LOAI, metalness: 0.85, roughness: 0.35, envMapIntensity: 1.2 });
  const matDong = new THREE.MeshStandardMaterial({ color: DONG, metalness: 0.9, roughness: 0.28, envMapIntensity: 1.5 });
  const matDa = new THREE.MeshStandardMaterial({ color: 0x0b0f1a, roughness: 0.24, metalness: 0.55, envMapIntensity: 1.3 });

  /* ---------- texture: sàn gỗ óc chó ---------- */
  function taoTextureGo() {
    const c = document.createElement('canvas'); c.width = 512; c.height = 512;
    const x = c.getContext('2d');
    const gr = x.createLinearGradient(0, 0, 512, 512); gr.addColorStop(0, '#6a452c'); gr.addColorStop(1, '#54351f');
    x.fillStyle = gr; x.fillRect(0, 0, 512, 512);
    let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const soThanh = 8, rw = 512 / soThanh;
    for (let i = 0; i < soThanh; i++) {
      const x0 = i * rw, nh = (rnd() - 0.5) * 30;
      x.fillStyle = nh > 0 ? `rgba(255,214,168,${nh / 190})` : `rgba(0,0,0,${-nh / 190})`;
      x.fillRect(x0, 0, rw, 512);
      for (let k = 0; k < 6; k++) {
        x.strokeStyle = `rgba(36,20,9,${0.05 + rnd() * 0.08})`; x.lineWidth = 1 + rnd() * 2;
        const gx = x0 + 4 + rnd() * (rw - 8); x.beginPath(); x.moveTo(gx, 0);
        x.bezierCurveTo(gx + (rnd() - 0.5) * 9, 170, gx + (rnd() - 0.5) * 9, 340, gx + (rnd() - 0.5) * 6, 512); x.stroke();
      }
      x.fillStyle = 'rgba(9,5,3,0.55)'; x.fillRect(x0, 0, 2, 512);
      const my = 50 + rnd() * 400; x.fillStyle = 'rgba(9,5,3,0.42)'; x.fillRect(x0, my, rw, 2);
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; t.repeat.set(1.7, 1);
    return t;
  }
  const texGo = taoTextureGo();

  function taoTextureManHinh(p) {
    const c = document.createElement('canvas'); c.width = 320; c.height = 180; const x = c.getContext('2d');
    x.fillStyle = '#0a1424'; x.fillRect(0, 0, 320, 180);
    const gr = x.createLinearGradient(0, 0, 320, 180); gr.addColorStop(0, p.mauCss); gr.addColorStop(1, '#0a1424');
    x.globalAlpha = 0.22; x.fillStyle = gr; x.fillRect(0, 0, 320, 180); x.globalAlpha = 1;
    x.fillStyle = p.mauCss; x.fillRect(14, 12, 70, 6);
    x.fillStyle = 'rgba(210,225,255,.55)'; x.fillRect(94, 12, 120, 6);
    x.strokeStyle = p.mauCss; x.lineWidth = 3; x.beginPath();
    [[16, 140], [50, 118], [84, 130], [118, 96], [152, 108], [186, 76], [220, 88], [254, 58], [300, 46]].forEach(([px, py], i) => i ? x.lineTo(px, py) : x.moveTo(px, py));
    x.stroke();
    x.fillStyle = 'rgba(210,225,255,.22)';
    for (let i = 0; i < 9; i++) { const h = 20 + ((i * 37) % 50); x.fillRect(20 + i * 32, 160 - h, 14, h); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }

  /* ---------- đặt mô hình Kenney: chuẩn hoá kích thước, tô màu gỗ óc chó + đồng + vải màu phòng ban ---------- */
  const nhomNoiThat = new Map();
  function datMau(ten, x, z, opt = {}) {
    const { rong, cao, xoay = 0, y = 0.09, p, tint, bong = true } = opt;
    const goc = mauModel[ten];
    if (!goc) return { grp: new THREE.Group(), cao: 0 };
    const o = goc.clone(true);
    const vai = p ? new THREE.Color(p.mauCss).lerp(new THREE.Color(0x0c1120), 0.30).getHex() : 0x33415c;
    const bang = {
      wood: GO, wooddark: GO_DAM, metal: DONG, metalmedium: 0x8a774a, metaldark: KIM_LOAI,
      carpet: vai, carpetblue: vai, carpetdarker: new THREE.Color(vai).multiplyScalar(0.72).getHex(),
      plant: 0x2f9e6e, lamp: 0xfff0c8, ...(tint || {}),
    };
    o.traverse((c) => {
      if (!c.isMesh) return;
      const maVatLieu = c.material.uuid;
      c.material = c.material.clone();
      const tenM = (c.material.name || '').toLowerCase();
      const k = Object.keys(bang).find((t) => tenM === t || tenM.includes(t));
      if (k !== undefined) c.material.color.setHex(bang[k]);
      if (tenM === 'lamp') { c.material.emissive = new THREE.Color(0xffd9a0); c.material.emissiveIntensity = 1.4; }
      c.castShadow = bong && CO_BONG.includes(ten);
      if (!c.material.transparent && !c.isSkinnedMesh && !c.morphTargetInfluences) {
        const key = [c.geometry.uuid, maVatLieu, c.material.color.getHex(), c.castShadow].join('/');
        if (!nhomNoiThat.has(key)) nhomNoiThat.set(key, []);
        nhomNoiThat.get(key).push(c);
      }
      c.receiveShadow = true;
    });
    const box1 = new THREE.Box3().setFromObject(o);
    const s1 = box1.getSize(new THREE.Vector3());
    const kScale = rong ? rong / Math.max(s1.x, s1.z, 1e-3) : (cao ? cao / Math.max(s1.y, 1e-3) : 1);
    o.scale.setScalar(kScale);
    o.updateMatrixWorld(true);
    const box2 = new THREE.Box3().setFromObject(o);
    const tam = box2.getCenter(new THREE.Vector3());
    const grp = new THREE.Group();
    o.position.set(-tam.x, -box2.min.y, -tam.z);
    grp.add(o);
    grp.position.set(x, y, z);
    grp.rotation.y = xoay;
    g.add(grp);
    return { grp, cao: box2.max.y - box2.min.y };
  }

  /* ---------- nền: sàn đá bóng + viền đồng + thảm corridor + đèn LED + logo sân ---------- */
  g.add(dat(hop(84, 0.6, 33, vat(0x0a0d17, { roughness: 0.42, metalness: 0.35 })), 0, -0.3, -1.5));
  // viền đồng quanh sàn
  for (const z of [-18.08, 15.08]) g.add(dat(hop(84.3, 0.07, 0.14, matDong), 0, 0.015, z));
  for (const x of [-42.08, 42.08]) g.add(dat(hop(0.14, 0.07, 33.1, matDong), x, 0.015, -1.5));

  // thảm hành lang đá bóng
  for (const z of [DUONG_A, DUONG_B]) {
    g.add(dat(hop(70, 0.04, 2.4, matDa), 0, 0.02, z));
    for (let x = -34; x <= 34; x += 1.5) g.add(dat(hop(0.5, 0.012, 0.08, 0x394766), x, 0.045, z));
  }
  for (const x of [-24, -12, 0, 12, 24]) {
    g.add(dat(hop(1.0, 0.04, 23.4, matDa), x, 0.018, -2.5));
  }
  g.add(dat(hop(84, 0.04, 3.4, matDa), 0, 0.016, 11.4));

  // đèn LED chạy dọc hành lang (trắng lạnh, hơi vàng)
  const matLedNgoai = new THREE.MeshBasicMaterial({ color: 0xffe4b0, transparent: true, opacity: 0.85, toneMapped: false });
  const themLed = (w, d, x, z) => g.add(dat(new THREE.Mesh(new THREE.BoxGeometry(w, 0.02, d), matLedNgoai), x, 0.048, z));
  for (const z of [DUONG_A, DUONG_B]) { themLed(70, 0.055, 0, z - 1.02); themLed(70, 0.055, 0, z + 1.02); }
  for (const x of [-24, -12, 0, 12, 24]) { themLed(0.05, 23.2, x - 0.38, -2.5); themLed(0.05, 23.2, x + 0.38, -2.5); }
  themLed(84, 0.06, 0, 9.75); themLed(84, 0.06, 0, 13.05);

  // logo PHONGH trên sân trước
  (function veLogoSan() {
    const c = document.createElement('canvas'); c.width = 1600; c.height = 260; const x = c.getContext('2d');
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = '800 150px "Segoe UI",system-ui,sans-serif'; x.letterSpacing = '26px';
    const gr = x.createLinearGradient(0, 0, 0, 260); gr.addColorStop(0, '#fff3d6'); gr.addColorStop(1, '#d9b36a');
    x.fillStyle = gr; x.fillText('PHONGH', 800, 108);
    x.font = '600 32px "Segoe UI",system-ui,sans-serif'; x.letterSpacing = '10px'; x.fillStyle = 'rgba(190,214,255,.78)';
    x.fillText(`VĂN PHÒNG AI · 18 PHÒNG BAN · ${TONG_AGENT} AGENT`, 800, 218);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(19, 3.1), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false }));
    m.rotation.x = -Math.PI / 2; m.position.set(0, 0.042, 11.6); g.add(m);
  })();

  /* ---------- từng phòng ---------- */
  function taoSan(p) {
    const mau = new THREE.Color(0xffffff).lerp(new THREE.Color(p.mauCss), 0.10);
    const mat = new THREE.MeshStandardMaterial({ map: texGo, color: mau, roughness: 0.5, metalness: 0.06 });
    const m = new THREE.Mesh(new THREE.BoxGeometry(RONG - 0.14, 0.09, SAU - 0.14), mat);
    m.position.set(p.x, 0.045, p.z); m.receiveShadow = true; g.add(m);
  }
  function taoVienLed(p) {
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(p.mauCss).lerp(new THREE.Color(0xffffff), 0.2), toneMapped: false, transparent: true, opacity: 0.45 });
    const hx = RONG / 2 - 0.14, hz = SAU / 2 - 0.14, day = 0.055, cao = 0.03, y = 0.1;
    const them = (w, d, x, z) => g.add(dat(new THREE.Mesh(new THREE.BoxGeometry(w, cao, d), mat), p.x + x, y, p.z + z));
    them(hx * 2, day, 0, -hz); them(hx * 2, day, 0, hz); them(day, hz * 2, -hx, 0); them(day, hz * 2, hx, 0);
    p.matLed = mat;
  }
  function taoTuong(p) {
    const cao = 1.12, t = 0.035, yc = 0.09 + cao / 2;
    const z1 = p.z - SAU / 2, z2 = p.z + SAU / 2, x1 = p.x - RONG / 2, x2 = p.x + RONG / 2;
    const kinh = (w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), matKinh); dat(m, x, y, z); m.renderOrder = 2; g.add(m); };
    const khung = (w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), matKhung); dat(m, x, y, z); m.castShadow = true; g.add(m); };
    for (const phia of ['bac', 'nam']) {
      const zz = phia === 'bac' ? z1 : z2;
      if (p.cua === phia) {
        const rongCua = 3.6, nua = (RONG - rongCua) / 2;
        kinh(nua - 0.1, cao - 0.1, t, p.x - rongCua / 2 - nua / 2, yc, zz);
        kinh(nua - 0.1, cao - 0.1, t, p.x + rongCua / 2 + nua / 2, yc, zz);
        khung(0.07, cao, 0.07, p.x - rongCua / 2, yc, zz); khung(0.07, cao, 0.07, p.x + rongCua / 2, yc, zz);
        khung(0.07, cao, 0.07, x1, yc, zz); khung(0.07, cao, 0.07, x2, yc, zz);
        khung(nua, 0.05, 0.06, p.x - rongCua / 2 - nua / 2, 0.09 + cao, zz);
        khung(nua, 0.05, 0.06, p.x + rongCua / 2 + nua / 2, 0.09 + cao, zz);
      } else {
        kinh(RONG - 0.14, cao - 0.1, t, p.x, yc, zz);
        khung(RONG, 0.05, 0.06, p.x, 0.09 + cao, zz);
        for (let i = 0; i <= 4; i++) khung(0.06, cao, 0.07, x1 + (RONG * i) / 4, yc, zz);
      }
    }
    for (const xx of [x1, x2]) {
      kinh(t, cao - 0.1, SAU - 0.1, xx, yc, p.z);
      khung(0.06, 0.05, SAU, xx, 0.09 + cao, p.z);
      for (let i = 0; i <= 2; i++) khung(0.07, cao, 0.06, xx, yc, z1 + (SAU * i) / 2);
    }
    // bậc cửa đá tối
    g.add(dat(hop(3.3, 0.03, 0.5, matDa), p.x, 0.07, cuaPhong(p).z));
  }
  function taoTuongNen(p) {
    const mau = new THREE.Color(p.mauCss);
    const mat = new THREE.MeshStandardMaterial({ color: 0x121724, roughness: 0.62, metalness: 0.25, emissive: mau, emissiveIntensity: 0.10 });
    const w = RONG - 2.6, h = 1.0, d = 0.12, zz = p.z - SAU / 2 + 0.35;
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    dat(m, p.x, 0.09 + h / 2, zz); m.castShadow = true; m.receiveShadow = true; g.add(m);
    g.add(dat(new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, 0.045, d + 0.03), matDong), p.x, 0.09 + h + 0.02, zz));
    const matLed = new THREE.MeshBasicMaterial({ color: mau.clone(), toneMapped: false });
    for (const sx of [-1, 1]) g.add(dat(new THREE.Mesh(new THREE.BoxGeometry(0.05, h - 0.16, 0.03), matLed), p.x + sx * (w / 2 - 0.12), 0.09 + h / 2, zz + 0.07));
    p.matTuongNen = mat; p.matLedTuong = matLed; p.mauLedGoc = mau.clone();
  }
  function taoManHinh(p, x, y, z) {
    const grp = new THREE.Group(); grp.position.set(x, y, z);
    const vo = new THREE.MeshStandardMaterial({ color: 0x0b0e16, metalness: 0.7, roughness: 0.3 });
    grp.add(dat(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.19, 0.03, 20), vo), 0, 0.015, -0.08));
    grp.add(dat(new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.22, 0.05), vo), 0, 0.14, -0.1));
    const panel = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.73, 0.045), vo);
    dat(panel, 0, 0.66, 0); panel.castShadow = true; grp.add(panel);
    const tex = taoTextureManHinh(p);
    const matMan = new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 1.0, roughness: 0.35 });
    const man = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 0.66), matMan);
    dat(man, 0, 0.66, 0.028); grp.add(man);
    g.add(grp);
    p.manHinh = matMan;
  }
  function trangTriPhong(p, i) {
    const X = p.x, Z = p.z;
    datMau('rugRounded', X, Z + 1.15, { rong: 5.8, p, y: 0.092, bong: false });
    const ban = datMau('desk', X, Z + 0.85, { rong: 2.75, p, xoay: Math.PI });
    const yMat = 0.09 + (ban.cao || 0.76) + 0.01;
    taoManHinh(p, X, yMat, Z + 0.62);
    datMau('computerKeyboard', X, Z + 1.12, { rong: 0.72, p, y: yMat, bong: false, tint: { metal: 0xd2d8e0, metalmedium: 0x8b94a3, metaldark: 0x30353f } });
    datMau('computerMouse', X + 0.56, Z + 1.1, { rong: 0.16, p, y: yMat, bong: false, tint: { metal: 0xd2d8e0, metalmedium: 0x8b94a3, metaldark: 0x30353f } });
    datMau('laptop', X - 1.02, Z + 1.02, { rong: 0.6, p, xoay: 0.25, y: yMat, tint: { metal: 0xd2d8e0, metalmedium: 0x8b94a3, metaldark: 0x30353f } });
    datMau('lampRoundTable', X + 1.12, Z + 0.55, { rong: 0.4, p, y: yMat });
    datMau('plantSmall1', X - 1.18, Z + 0.42, { rong: 0.32, p, y: yMat, bong: false });
    datMau('chairDesk', X, Z + 2.12, { rong: 0.72, p, xoay: Math.PI });
    datMau('pottedPlant', X + 4.5, Z - 2.05, { cao: 1.35, p });
    datMau('bookcaseOpen', X - 3.95, Z - 2.42, { rong: 1.35, p });
    datMau('trashcan', X + 1.6, Z + 1.4, { cao: 0.35, p, bong: false });
    if (i % 2 === 0) {
      datMau('loungeChair', X + 3.85, Z + 1.35, { rong: 0.95, p, xoay: -0.7 });
      datMau('sideTable', X + 4.45, Z + 0.75, { rong: 0.55, p });
      datMau('plantSmall2', X + 4.45, Z + 0.75, { rong: 0.28, p, y: 0.09 + 0.55, bong: false });
    } else {
      datMau('loungeDesignSofa', X + 3.7, Z + 0.8, { rong: 1.9, p, xoay: -0.35 });
      datMau('plantSmall3', X + 2.4, Z + 1.9, { rong: 0.36, p });
      datMau('speakerSmall', X + 4.35, Z - 0.6, { cao: 0.55, p });
    }
  }
  function chuTrenSan(p) {
    const c = document.createElement('canvas'); let x = c.getContext('2d');
    const co = 54, font = `600 ${co}px "Segoe UI",system-ui,sans-serif`;
    x.font = font; x.letterSpacing = '6px';
    const ten = p.ten.toUpperCase();
    const w = Math.ceil(x.measureText(ten).width) + 24, h = Math.ceil(co * 1.4);
    c.width = w; c.height = h; x = c.getContext('2d');
    x.font = font; x.letterSpacing = '6px'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillStyle = 'rgba(255,238,210,0.62)'; x.fillText(ten, w / 2, h / 2 + 2);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    let H = 0.56, W = H * w / h; if (W > 8.8) { W = 8.8; H = W * h / w; }
    const m = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false }));
    m.rotation.x = -Math.PI / 2; dat(m, p.x, 0.105, p.z - 2.05); g.add(m);
  }

  PHONG.forEach((p, i) => {
    p.sang = 0; p.bat = false; p.manHinh = null; p.matLed = null; p.matTuongNen = null; p.matLedTuong = null;
    g.add(dat(hop(RONG - 0.14, 0.1, SAU - 0.14, vat(0x181d2b, { roughness: 0.6 })), p.x, -0.02, p.z)); // đế phòng
    taoSan(p);
    taoVienLed(p);
    taoTuong(p);
    taoTuongNen(p);
    chuTrenSan(p);
    trangTriPhong(p, i);
    p.vatSan = new THREE.Mesh(new THREE.BoxGeometry(RONG, 0.02, SAU), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
    p.vatSan.position.set(p.x, 0.34, p.z);
    g.add(p.vatSan);
    p.bang = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false }));
    p.bang.visible = false; p.bang.renderOrder = 5; p.bang.position.set(p.x, 1.62, p.z - 1.5);
    g.add(p.bang);
  });

  /* ---------- nhân vật: trưởng phòng mỗi phòng ban ---------- */
  const tex = new THREE.TextureLoader();
  // Chốt vị trí sau khi bố trí xong phòng. Giữ riêng vật liệu khác màu và khác chế độ bóng.
  g.updateWorldMatrix(true, true);
  const veCucBo = g.matrixWorld.clone().invert();
  for (const ds of nhomNoiThat.values()) {
    if (ds.length < 2 || ds.some(m => m.matrixWorld.determinant() <= 0 || m.children.length)) continue;
    const mau = ds[0];
    const lo = new THREE.InstancedMesh(mau.geometry, mau.material, ds.length);
    lo.castShadow = mau.castShadow;
    lo.receiveShadow = true;
    ds.forEach((m, i) => {
      lo.setMatrixAt(i, new THREE.Matrix4().multiplyMatrices(veCucBo, m.matrixWorld));
      m.removeFromParent();
    });
    g.add(lo);
  }
  nhomNoiThat.clear();

  const nhan = {};
  function taoNhan(a) {
    const c = document.createElement('canvas'); let x = c.getContext('2d');
    const co = 44, pad = 22, font = `700 ${co}px "Segoe UI",system-ui,sans-serif`;
    x.font = font;
    const w = Math.ceil(x.measureText(a.ten).width) + pad * 2 + 12, h = co + pad;
    c.width = w; c.height = h; x = c.getContext('2d');
    x.beginPath(); x.roundRect(2, 2, w - 4, h - 4, h * 0.32);
    x.fillStyle = 'rgba(9,12,22,0.88)'; x.fill();
    x.lineWidth = 2.5; x.globalAlpha = 0.85; x.strokeStyle = a.mauCss; x.stroke(); x.globalAlpha = 1;
    x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#f2f5ff';
    x.fillText(a.ten, w / 2, h / 2 + 2);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false }));
    const H = 0.4; s.scale.set(H * w / h, H, 1); s.position.set(0, 0.36, 0.42); s.renderOrder = 4;
    return s;
  }
  for (const d of DOI) {
    const p = layPhong(d.phong);
    const a = {
      id: d.id, ten: d.ten, mau: d.mau, mauCss: d.mauCss, phong: d.phong,
      g: new THREE.Group(), duong: [], khiXong: null, tocDo: 3.2, pha: Math.random() * 6.28,
      trangThai: 'cho', oBan: true, henIdle: 0, bongHet: 0, size: 1.55,
    };
    const v = viTriBan(p); a.g.position.set(v.x, 0, v.z);
    // vòng sáng dưới chân
    a.vong = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.58, 36), new THREE.MeshBasicMaterial({ color: d.mau, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }));
    a.vong.rotation.x = -Math.PI / 2; a.vong.position.y = 0.14; a.g.add(a.vong);
    const bong = new THREE.Mesh(new THREE.CircleGeometry(0.34, 20), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.35, depthWrite: false }));
    bong.rotation.x = -Math.PI / 2; bong.position.y = 0.135; a.g.add(bong);
    const map = tex.load('./linh_vat/' + d.sprite + '.png', (t) => { t.colorSpace = THREE.SRGBColorSpace; });
    a.spr = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false }));
    a.spr.scale.set(a.size, a.size, 1); a.spr.position.y = a.size * 0.36; a.g.add(a.spr);
    a.nhan = taoNhan(a); a.g.add(a.nhan);
    a.bong = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false }));
    a.bong.visible = false; a.bong.renderOrder = 6; a.g.add(a.bong);
    scene.add(a.g);
    nhan[d.id] = a;
  }

  /* ---------- API ---------- */
  function diTheo(a, pts, xong) {
    a.duong = pts.map((q) => ({ x: q.x, z: q.z }));
    a.khiXong = xong || null;
    a.henIdle = Infinity;
  }
  function datBong(a, text, ms = 2600, kieu = 'trang') {
    const hong = kieu === 'hong', co = 40, pad = 20, font = `${hong ? 700 : 600} ${co}px "Segoe UI",system-ui,sans-serif`;
    const c = document.createElement('canvas'); let x = c.getContext('2d');
    x.font = font;
    const w = Math.ceil(x.measureText(text).width) + pad * 2, h = co + pad + 8;
    c.width = w; c.height = h; x = c.getContext('2d');
    x.beginPath(); x.roundRect(2, 2, w - 4, h - 4, h * 0.3);
    if (hong) { x.fillStyle = 'rgba(46,10,31,0.95)'; x.fill(); x.lineWidth = 3; x.strokeStyle = '#ff5fa2'; x.stroke(); }
    else { x.fillStyle = 'rgba(10,14,24,0.93)'; x.fill(); x.lineWidth = 2; x.strokeStyle = 'rgba(214,178,106,0.65)'; x.stroke(); }
    x.font = font; x.fillStyle = hong ? '#ff8fc0' : '#eef3ff'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(text, w / 2, h / 2 + 1);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    const m = a.bong.material;
    if (m.map) m.map.dispose();
    m.map = t; m.needsUpdate = true;
    const H = 0.56; a.bong.scale.set(H * w / h, H, 1);
    a.bong.position.set(0, 2.32, 0.15); a.bong.visible = true;
    a.bongHet = performance.now() + ms;
  }
  /* bảng treo trên phòng: số agent + việc chờ (kính tối, viền màu phòng ban) */
  function datBangPhong(id, text) {
    const p = layPhong(id); if (!p || !p.bang) return;
    if (!text) { p.bang.visible = false; return; }
    const co = 34, trai = 14, phai = 16, font = `600 ${co}px "Segoe UI",system-ui,sans-serif`;
    const c = document.createElement('canvas'); let x = c.getContext('2d');
    x.font = font;
    const w = Math.ceil(x.measureText(text).width) + trai + 20 + phai, h = co + 22;
    c.width = w; c.height = h; x = c.getContext('2d');
    x.beginPath(); x.roundRect(2, 2, w - 4, h - 4, (h - 4) / 2);
    x.fillStyle = 'rgba(8,11,20,0.9)'; x.fill();
    x.lineWidth = 2.5; x.strokeStyle = p.mauCss; x.stroke();
    x.beginPath(); x.arc(trai + 8, h / 2, 6, 0, Math.PI * 2); x.fillStyle = p.mauCss; x.fill();
    x.font = font; x.fillStyle = '#eef3ff'; x.textAlign = 'left'; x.textBaseline = 'middle';
    x.fillText(text, trai + 20, h / 2 + 1);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    const m = p.bang.material;
    if (m.map) m.map.dispose();
    m.map = t; m.needsUpdate = true;
    const H = 0.48; p.bang.scale.set(H * w / h, H, 1);
    p.bang.visible = true;
  }
  const batPhong = (id, bat) => { layPhong(id).bat = bat; };
  const focusPhong = (p) => { camDich = { tam: new THREE.Vector3(p.x, 0, p.z), zoom: 1.9 }; };
  const datLaiToanCanh = () => { camDich = { tam: TAM.clone(), zoom: 1 }; };

  let onChonPhong = null;
  const ray = new THREE.Raycaster(), chuot = new THREE.Vector2();
  let xuong = null;
  renderer.domElement.addEventListener('pointerdown', (e) => { xuong = { x: e.clientX, y: e.clientY }; });
  renderer.domElement.addEventListener('pointerup', (e) => {
    if (!xuong) return;
    const di = Math.hypot(e.clientX - xuong.x, e.clientY - xuong.y); xuong = null;
    if (di > 6) return;
    chuot.x = (e.clientX / innerWidth) * 2 - 1; chuot.y = -(e.clientY / innerHeight) * 2 + 1;
    ray.setFromCamera(chuot, cam);
    const trung = ray.intersectObjects(PHONG.map((p) => p.vatSan), false)[0];
    if (!trung) return;
    const p = PHONG.find((q) => q.vatSan === trung.object);
    if (p) { focusPhong(p); if (onChonPhong) onChonPhong(p); }
  });

  const mauTrang = new THREE.Color(0xffffff);
  function capNhat(dt, t, now, hienCanh = true) {
    for (const a of Object.values(nhan)) {
      if (a.duong.length) {
        const d = a.duong[0];
        const dx = d.x - a.g.position.x, dz = d.z - a.g.position.z, kc = Math.hypot(dx, dz), buoc = a.tocDo * dt;
        if (kc <= buoc) {
          a.g.position.x = d.x; a.g.position.z = d.z; a.duong.shift();
          if (!a.duong.length) { const cb = a.khiXong; a.khiXong = null; if (cb) cb(); }
        } else { a.g.position.x += dx / kc * buoc; a.g.position.z += dz / kc * buoc; }
      }
      const dangDi = a.duong.length > 0;
      let nhap = 0;
      if (dangDi) nhap = Math.abs(Math.sin(t * 9 + a.pha)) * 0.1;
      else if (a.oBan) nhap = 0.012 + Math.sin(t * 5 + a.pha) * 0.012;
      a.spr.position.y = a.size * 0.36 + nhap;
      a.nhan.position.z = (a.oBan && !dangDi) ? 1.5 : 0.42;
      if (a.vong) a.vong.material.opacity = 0.42 + Math.sin(t * 2 + a.pha) * 0.12;
      if (a.bong.visible && now > a.bongHet) a.bong.visible = false;
    }
    for (const p of PHONG) {
      p.sang += ((p.bat ? 1 : 0) - p.sang) * Math.min(1, dt * 5);
      if (p.matLed) p.matLed.opacity = 0.42 + p.sang * 0.58;
      if (p.matTuongNen) p.matTuongNen.emissiveIntensity = 0.10 + p.sang * 0.55;
      if (p.matLedTuong && p.mauLedGoc) p.matLedTuong.color.copy(p.mauLedGoc).lerp(mauTrang, p.sang * 0.55);
      if (p.manHinh) p.manHinh.emissiveIntensity = 1.0 + p.sang * 1.3;
    }
    if (camDich) {
      const k = 0.075, tam = camDich.tam;
      const dx = (tam.x - controls.target.x) * k, dy = (tam.y - controls.target.y) * k, dz = (tam.z - controls.target.z) * k;
      controls.target.x += dx; controls.target.y += dy; controls.target.z += dz;
      cam.position.x += dx; cam.position.y += dy; cam.position.z += dz;
      cam.zoom += (camDich.zoom - cam.zoom) * k;
      cam.updateProjectionMatrix();
      if (Math.abs(tam.x - controls.target.x) + Math.abs(tam.z - controls.target.z) < 0.03 && Math.abs(camDich.zoom - cam.zoom) < 0.01) camDich = null;
    }
    controls.update();
    if (hienCanh) renderer.render(scene, cam);
  }

  return {
    scene, cam, controls, renderer, phong: layPhong, nhan,
    diTheo, datBong, batPhong, datBangPhong, focusPhong, datLaiToanCanh, capNhat,
    datChonPhong: (cb) => { onChonPhong = cb; },
  };
}
