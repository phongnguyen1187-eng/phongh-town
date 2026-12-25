/* Cảnh 3D: toà nhà văn phòng nhìn từ trên xuống (Three.js, camera trực giao) */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { PHONG, DOI, RONG, SAU, DUONG_A, DUONG_B, layPhong, cuaPhong, viTriBan, cssMau } from './cau-hinh.js';

export function khoiTaoCanh() {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(innerWidth, innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  document.getElementById('canh-3d').appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x070812);

  const TAM = new THREE.Vector3(-2, 0, -7.5);
  const HUONG = new THREE.Vector3(0, 0.82, 0.57).normalize();
  const cam = new THREE.OrthographicCamera(-30, 30, 18, -18, 0.1, 300);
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
    const hW = Math.max(37.5, 17.5 * asp), hH = hW / asp;
    cam.left = -hW; cam.right = hW; cam.top = hH; cam.bottom = -hH;
    cam.updateProjectionMatrix();
  }
  datLaiCamera();
  addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight); datLaiCamera(); });

  /* ---------- đèn ---------- */
  scene.add(new THREE.HemisphereLight(0x9fb4ff, 0x14162a, 1.25));
  const dl = new THREE.DirectionalLight(0xfff1e0, 1.7); dl.position.set(-18, 34, 22); scene.add(dl);
  const dl2 = new THREE.DirectionalLight(0x6688ff, 0.7); dl2.position.set(18, 22, -22); scene.add(dl2);

  /* ---------- helper dựng khối ---------- */
  const vat = (mau, opt = {}) => new THREE.MeshStandardMaterial({ color: mau, roughness: 0.88, metalness: 0.03, ...opt });
  const hop = (w, h, d, mau, opt) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mau && mau.isMaterial ? mau : vat(mau, opt));
  const dat = (m, x, y, z) => { m.position.set(x, y, z); return m; };
  const g = new THREE.Group(); scene.add(g);

  /* ---------- nền + đường ---------- */
  g.add(dat(hop(63, 0.4, 26, 0x0d101e), 6, -0.2, -2.5));
  for (const z of [DUONG_A, DUONG_B]) {
    g.add(dat(hop(59, 0.04, 2.4, 0x161a2b), 6, 0.025, z));
    for (let x = -22; x <= 34; x += 1.5) g.add(dat(hop(0.7, 0.02, 0.12, 0x4b5272), x, 0.055, z));
  }
  for (const x of [-12, 0, 12, 24]) {
    g.add(dat(hop(1.0, 0.04, 23.4, 0x141827), x, 0.022, -2.5));
    for (let z = -13.5; z <= 8.5; z += 1.6) g.add(dat(hop(0.12, 0.02, 0.7, 0x3f4664), x, 0.05, z));
  }
  g.add(dat(hop(76, 0.04, 3.2, 0x161a2b), 6, 0.02, 12.2));
  for (let x = -30; x <= 40; x += 1.6) g.add(dat(hop(0.8, 0.02, 0.14, 0x4b5272), x, 0.05, 12.2));
  g.add(dat(hop(65, 0.06, 0.9, 0x1f2438), 6, 0.03, 10.45));
  g.add(dat(hop(63, 0.05, 0.1, new THREE.MeshBasicMaterial({ color: 0xff5fa2 })), 6, 0.07, -15.35));

  /* ---------- đồ đạc ---------- */
  function taoBan(x, z, opt = {}) {
    const { rong = 2.4, sau = 0.95 } = opt;
    const grp = new THREE.Group(); grp.position.set(x, 0, z);
    grp.add(dat(hop(rong, 0.09, sau, 0xc9a27a), 0, 0.76, 0));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) grp.add(dat(hop(0.09, 0.72, 0.09, 0xa87f5a), sx * (rong / 2 - 0.14), 0.36, sz * (sau / 2 - 0.12)));
    const scrMat = new THREE.MeshStandardMaterial({ color: 0x0a1020, emissive: 0x35e0ff, emissiveIntensity: 0.06, roughness: 0.4 });
    const scr = new THREE.Mesh(new THREE.BoxGeometry(Math.min(0.85, rong * 0.38), 0.5, 0.07), scrMat);
    scr.position.set(0, 1.16, -sau * 0.18); scr.rotation.x = -0.1; grp.add(scr);
    grp.add(dat(hop(0.34, 0.035, 0.2, 0x1c2030), 0, 0.83, -sau * 0.2));
    grp.add(dat(hop(0.07, 0.18, 0.05, 0x1c2030), 0, 0.93, -sau * 0.22));
    grp.add(dat(hop(0.7, 0.03, 0.22, 0x262b3c), 0, 0.82, sau * 0.2));
    grp.add(dat(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.11, 10), vat(0xf1f3f8)), rong * 0.33, 0.86, sau * 0.08));
    grp.add(dat(hop(0.3, 0.02, 0.22, 0xf5f7ff), -rong * 0.3, 0.81, sau * 0.12));
    g.add(grp);
    return { grp, scrMat };
  }
  function taoGhe(x, z, xoay = 0) {
    const grp = new THREE.Group(); grp.position.set(x, 0, z); grp.rotation.y = xoay;
    grp.add(dat(hop(0.56, 0.09, 0.56, 0x2a2e40), 0, 0.46, 0));
    grp.add(dat(hop(0.56, 0.5, 0.08, 0x2a2e40), 0, 0.76, -0.26));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) grp.add(dat(hop(0.05, 0.42, 0.05, 0x1b1e2c), sx * 0.23, 0.21, sz * 0.23));
    g.add(grp);
  }
  function taoCay(x, z) {
    const grp = new THREE.Group(); grp.position.set(x, 0, z);
    grp.add(dat(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 0.36, 10), vat(0xb08a63)), 0, 0.18, 0));
    const la = vat(0x4fc98a);
    grp.add(dat(new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 1), la), 0, 0.78, 0));
    grp.add(dat(new THREE.Mesh(new THREE.IcosahedronGeometry(0.28, 1), la), 0.22, 1.05, 0.05));
    grp.add(dat(new THREE.Mesh(new THREE.IcosahedronGeometry(0.24, 1), la), -0.2, 0.95, -0.08));
    g.add(grp);
  }
  function taoKeSach(x, z, rong = 1.8) {
    const grp = new THREE.Group(); grp.position.set(x, 0, z);
    grp.add(dat(hop(rong, 1.5, 0.42, 0x8a6a4a), 0, 0.75, 0));
    const mau = [0xe85a5a, 0xf2c14e, 0x5ad1e8, 0x8ee85a, 0xc78ae8, 0xf29f4e, 0xe8e8f2];
    let i = 0;
    for (const yy of [0.45, 0.85, 1.25]) for (let xx = -rong / 2 + 0.14; xx < rong / 2 - 0.1; xx += 0.13) grp.add(dat(hop(0.09, 0.28, 0.06, mau[i++ % mau.length]), xx, yy, 0.2));
    g.add(grp);
  }
  function taoTuHoSo(x, z) {
    const grp = new THREE.Group(); grp.position.set(x, 0, z);
    grp.add(dat(hop(0.9, 1.1, 0.55, 0x61718f), 0, 0.55, 0));
    grp.add(dat(hop(0.62, 0.05, 0.05, 0x2c3448), 0, 0.8, 0.29));
    grp.add(dat(hop(0.62, 0.05, 0.05, 0x2c3448), 0, 0.45, 0.29));
    g.add(grp);
  }
  function taoMayNuoc(x, z) {
    const grp = new THREE.Group(); grp.position.set(x, 0, z);
    grp.add(dat(hop(0.5, 0.95, 0.5, 0xd8dbe8), 0, 0.48, 0));
    grp.add(dat(new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.45, 12), vat(0x5aa9e6)), 0, 1.17, 0));
    g.add(grp);
  }
  function taoBang(x, z, rong = 2.2) {
    const grp = new THREE.Group(); grp.position.set(x, 0, z);
    grp.add(dat(hop(rong + 0.12, 1.05, 0.06, 0x39405a), 0, 1.35, 0));
    grp.add(dat(hop(rong, 0.93, 0.05, 0xe9edf6), 0, 1.35, 0.03));
    g.add(grp);
  }
  function taoBanTron(x, z, r = 1.0) {
    const grp = new THREE.Group(); grp.position.set(x, 0, z);
    grp.add(dat(new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.1, 24), vat(0xb98f68)), 0, 0.74, 0));
    grp.add(dat(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.38, 0.7, 12), vat(0x5a4a3c)), 0, 0.36, 0));
    g.add(grp);
  }

  /* ---------- từng phòng ---------- */
  function taoTuong(p) {
    const t = 0.16, h = 0.8, yc = 0.06 + h / 2, mau = 0x8e96b8;
    const z1 = p.z - SAU / 2, z2 = p.z + SAU / 2, x1 = p.x - RONG / 2, x2 = p.x + RONG / 2;
    for (const phia of ['bac', 'nam']) {
      const zz = phia === 'bac' ? z1 : z2;
      if (p.cua === phia) {
        g.add(dat(hop(4.6, h, t, mau), p.x - 3.2, yc, zz));
        g.add(dat(hop(4.6, h, t, mau), p.x + 3.2, yc, zz));
      } else g.add(dat(hop(RONG, h, t, mau), p.x, yc, zz));
    }
    g.add(dat(hop(t, h, SAU, mau), x1 + t / 2, yc, p.z));
    g.add(dat(hop(t, h, SAU, mau), x2 - t / 2, yc, p.z));
  }
  function chuTrenSan(p) {
    const c = document.createElement('canvas'); let x = c.getContext('2d');
    const co = 60, font = `600 ${co}px "Segoe UI",system-ui,sans-serif`;
    x.font = font; x.letterSpacing = '5px';
    const w = Math.ceil(x.measureText(p.ten).width) + 24, h = Math.ceil(co * 1.4);
    c.width = w; c.height = h; x = c.getContext('2d');
    x.font = font; x.letterSpacing = '5px'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillStyle = 'rgba(226,233,255,0.82)'; x.fillText(p.ten, w / 2, h / 2 + 2);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    let H = 0.62, W = H * w / h; if (W > 9.2) { W = 9.2; H = W * h / w; }
    const m = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.set(p.x, 0.115, p.z - 1.95); g.add(m);
  }
  function trangTri(p) {
    const X = p.x, Z = p.z;
    if (p.agent) {
      const opt = p.id === 'giam-doc' ? { rong: 3.1, sau: 1.25 } : {};
      p.manHinh = taoBan(X, Z + 0.75, opt).scrMat;
    }
    if (p.id === 'giam-doc') { taoBang(X - 2.3, Z - 2.85, 2.4); taoCay(X + 4.4, Z - 2.1); taoCay(X - 4.5, Z + 2.1); }
    else if (p.id === 'dieu-phoi') { taoBanTron(X - 3.5, Z - 1.3, 1.0); taoGhe(X - 4.55, Z - 1.3, Math.PI / 2); taoGhe(X - 2.45, Z - 1.3, -Math.PI / 2); taoCay(X + 4.4, Z - 2.1); }
    else if (p.id === 'hop') {
      g.add(dat(hop(4.8, 0.1, 2.0, 0xb98f68), X, 0.74, Z + 0.5));
      g.add(dat(hop(0.3, 0.7, 0.9, 0x4a3c34), X - 1.8, 0.36, Z + 0.5));
      g.add(dat(hop(0.3, 0.7, 0.9, 0x4a3c34), X + 1.8, 0.36, Z + 0.5));
      for (const dx of [-1.5, -0.5, 0.5, 1.5]) { taoGhe(X + dx, Z - 0.65, 0); taoGhe(X + dx, Z + 1.65, Math.PI); }
      taoBang(X, Z - 2.85, 2.4); taoCay(X - 4.6, Z + 2.1); taoCay(X + 4.6, Z + 2.1);
    } else if (p.id === 'sanh') {
      g.add(dat(hop(4.4, 1.0, 0.8, 0x2f3b55), X, 0.5, Z + 1.0));
      g.add(dat(hop(4.6, 0.08, 0.95, 0x9ea9c8), X, 1.04, Z + 1.0));
      g.add(dat(hop(2.4, 0.45, 0.9, 0x34425e), X - 2.7, 0.24, Z - 1.6));
      g.add(dat(hop(2.4, 0.5, 0.2, 0x34425e), X - 2.7, 0.65, Z - 2.0));
      taoCay(X - 4.5, Z + 2.0); taoCay(X + 4.5, Z - 2.0);
    } else if (p.id === 'cho-trai-cay') {
      g.add(dat(hop(2.4, 0.85, 0.9, 0x7a6a4a), X, 0.43, Z + 0.75));
      const mauQua = [0xff9a3c, 0xff5a5a, 0xffe066, 0x7ed957, 0xb07be8, 0xff8fb1];
      let k = 0;
      for (const dx of [-0.8, -0.27, 0.27, 0.8]) g.add(dat(hop(0.42, 0.16, 0.5, mauQua[k++ % mauQua.length]), X + dx, 0.94, Z + 0.72));
      g.add(dat(hop(1.6, 0.85, 0.8, 0x8a7452), X - 3.9, 0.43, Z + 0.9));
      for (const dx of [-4.35, -3.9, -3.45]) g.add(dat(hop(0.38, 0.16, 0.5, mauQua[k++ % mauQua.length]), X + dx, 0.94, Z + 0.9));
      taoKeSach(X + 3.8, Z - 2.6, 2.0); taoCay(X - 4.6, Z - 2.1);
    } else if (p.id === 'khu-mo') {
      for (const [dx, dz] of [[-2.7, -0.6], [2.7, -0.6], [-2.7, 1.9], [2.7, 1.9]]) {
        g.add(dat(hop(1.7, 0.07, 0.8, 0xe8ecf5), X + dx, 0.74, Z + dz));
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(dat(hop(0.08, 0.72, 0.08, 0xc8cede), X + dx + sx * 0.7, 0.37, Z + dz + sz * 0.3));
        g.add(dat(hop(0.62, 0.4, 0.06, 0x111827), X + dx, 1.02, Z + dz - 0.18));
        taoGhe(X + dx, Z + dz + 0.55, 0);
      }
      taoMayNuoc(X + 4.6, Z - 2.2); taoCay(X - 4.6, Z - 2.2); taoKeSach(X, Z - 2.65, 2.2);
    } else if (p.id === 'kiem-duyet') { taoCay(X + 4.45, Z - 2.1); taoTuHoSo(X - 4.5, Z - 2.2); taoKeSach(X - 2.4, Z - 2.66, 1.9); taoBang(X + 2.4, Z - 2.85, 1.7); }
    else if (p.id === 'viet-bai') { taoCay(X + 4.45, Z - 2.1); taoTuHoSo(X - 4.5, Z - 2.2); taoKeSach(X - 2.6, Z - 2.66, 1.9); }
    else if (p.id === 'nghien-cuu') { taoCay(X + 4.45, Z - 2.1); taoTuHoSo(X - 4.5, Z - 2.2); taoKeSach(X + 2.6, Z - 2.66, 1.9); }
    else if (p.id === 'dang-facebook') { taoCay(X + 4.45, Z - 2.1); taoTuHoSo(X - 4.5, Z - 2.2); taoBang(X - 2.4, Z - 2.85, 1.8); }
    else if (p.id === 'tra-loi-comment') { taoCay(X + 4.45, Z - 2.1); taoTuHoSo(X - 4.5, Z - 2.2); taoBang(X - 2.4, Z - 2.85, 1.8); }
    else if (p.id === 'do-so-lieu') { taoCay(X + 4.45, Z - 2.1); taoTuHoSo(X - 4.5, Z - 2.2); taoBang(X - 2.4, Z - 2.85, 1.8); }
    else if (p.id === 'it') {
      // tủ server + màn hình giám sát + router treo tường
      const tuServer = (x, z, mauLed) => {
        g.add(dat(hop(0.8, 1.55, 0.6, 0x1a2133), x, 0.8, z));
        for (let i = 0; i < 5; i++) g.add(dat(hop(0.58, 0.05, 0.03, mauLed), x, 0.42 + i * 0.26, z + 0.32));
      };
      tuServer(X - 4.4, Z - 2.3, 0x22d3ee); tuServer(X - 3.5, Z - 2.3, 0x4ade80);
      taoBang(X + 1.2, Z - 2.85, 2.6);
      g.add(dat(hop(0.5, 0.09, 0.34, 0x0f1626), X + 4.2, 1.42, Z - 2.85));
      g.add(dat(hop(0.5, 0.03, 0.03, 0x22d3ee), X + 4.2, 1.48, Z - 2.68));
    }
  }
  for (const p of PHONG) {
    p.sang = 0; p.bat = false; p.manHinh = null;
    p.matSan = new THREE.MeshStandardMaterial({ color: p.mau, emissive: p.mau, emissiveIntensity: 0, roughness: 0.95 });
    p.matVien = new THREE.LineBasicMaterial({ color: 0x9fb4ff, transparent: true, opacity: 0.16 });
    g.add(dat(new THREE.Mesh(new THREE.BoxGeometry(RONG - 0.06, 0.08, SAU - 0.06), p.matSan), p.x, 0.06, p.z));
    const hx = RONG / 2 - 0.1, hz = SAU / 2 - 0.1, y = 0.11;
    const diem = [[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]].map(([dx, dz]) => new THREE.Vector3(p.x + dx, y, p.z + dz));
    g.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(diem), p.matVien));
    p.vatSan = new THREE.Mesh(new THREE.BoxGeometry(RONG, 0.02, SAU), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
    p.vatSan.position.set(p.x, 0.34, p.z);
    g.add(p.vatSan);
    taoTuong(p);
    g.add(dat(hop(1.8, 0.035, 0.55, 0xd9b08a), p.x, 0.05, cuaPhong(p).z));
    chuTrenSan(p);
    p.bang = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false }));
    p.bang.visible = false; p.bang.renderOrder = 5; p.bang.position.set(p.x, 1.5, p.z - 1.6);
    g.add(p.bang);
    trangTri(p);
  }

  /* ---------- nhân vật ---------- */
  const tex = new THREE.TextureLoader();
  const nhan = {};
  function taoNhan(a) {
    const c = document.createElement('canvas'); let x = c.getContext('2d');
    const co = 46, pad = 22, font = `700 ${co}px "Segoe UI",system-ui,sans-serif`;
    x.font = font;
    const w = Math.ceil(x.measureText(a.ten).width) + pad * 2 + 10, h = co + pad;
    c.width = w; c.height = h; x = c.getContext('2d');
    x.beginPath(); x.roundRect(2, 2, w - 4, h - 4, h * 0.32);
    x.fillStyle = 'rgba(11,13,24,0.92)'; x.fill();
    x.lineWidth = 3; x.globalAlpha = 0.55; x.strokeStyle = a.mauCss; x.stroke(); x.globalAlpha = 1;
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
      id: d.id, ten: d.ten, mau: d.mau, mauCss: cssMau(d.mau), phong: d.phong,
      g: new THREE.Group(), duong: [], khiXong: null, tocDo: 3.5, pha: Math.random() * 6.28,
      trangThai: 'cho', oBan: true, henIdle: 0, batDauViec: 0, soCongCu: 0, congCuCuoi: '',
      bongHet: 0, size: 1.55, trongPhong: null, trenDuong: null,
    };
    if (d.id === 'chinh') { a.g.position.set(16.4, 0, -8.75); a.trongPhong = 'sanh'; a.trenDuong = DUONG_A; }
    else { const v = viTriBan(p); a.g.position.set(v.x, 0, v.z); }
    const bong = new THREE.Mesh(new THREE.CircleGeometry(0.34, 20), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.38, depthWrite: false }));
    bong.rotation.x = -Math.PI / 2; bong.position.y = 0.125; a.g.add(bong);
    const map = tex.load('../linh_vat_moi/' + d.id + '.png', (t) => { t.colorSpace = THREE.SRGBColorSpace; });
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
    else { x.fillStyle = 'rgba(248,250,255,0.97)'; x.fill(); }
    x.font = font; x.fillStyle = hong ? '#ff8fc0' : '#12162a'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(text, w / 2, h / 2 + 1);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    const m = a.bong.material;
    if (m.map) m.map.dispose();
    m.map = t; m.needsUpdate = true;
    const H = 0.56; a.bong.scale.set(H * w / h, H, 1);
    a.bong.position.set(0, 2.32, 0.15); a.bong.visible = true;
    a.bongHet = performance.now() + ms;
  }
  /* bảng số liệu thật treo trên phòng (như bảng trạng thái các phòng trong SOZO) */
  function datBangPhong(id, text) {
    const p = layPhong(id); if (!p || !p.bang) return;
    if (!text) { p.bang.visible = false; return; }
    const co = 34, trai = 14, phai = 14, font = `600 ${co}px "Segoe UI",system-ui,sans-serif`;
    const c = document.createElement('canvas'); let x = c.getContext('2d');
    x.font = font;
    const w = Math.ceil(x.measureText(text).width) + trai + 20 + phai, h = co + 22;
    c.width = w; c.height = h; x = c.getContext('2d');
    x.beginPath(); x.roundRect(2, 2, w - 4, h - 4, (h - 4) / 2);
    x.fillStyle = 'rgba(248,250,255,0.95)'; x.fill();
    x.beginPath(); x.arc(trai + 8, h / 2, 6, 0, Math.PI * 2); x.fillStyle = p.mauCss; x.fill();
    x.font = font; x.fillStyle = '#111528'; x.textAlign = 'left'; x.textBaseline = 'middle';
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

  function capNhat(dt, t, now) {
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
      else if (a.trangThai === 'cho' && a.oBan) nhap = 0.012 + Math.sin(t * 5 + a.pha) * 0.012;
      a.spr.position.y = a.size * 0.36 + nhap;
      a.nhan.position.z = (a.id !== 'chinh' && a.oBan && !dangDi) ? (a.id === 'giam-doc' ? 1.72 : 1.5) : 0.42;
      if (a.bong.visible && now > a.bongHet) a.bong.visible = false;
    }
    for (const p of PHONG) {
      p.sang += ((p.bat ? 1 : 0) - p.sang) * Math.min(1, dt * 5);
      p.matSan.emissiveIntensity = p.sang * 0.5;
      p.matVien.opacity = 0.16 + p.sang * 0.8;
      if (p.manHinh) p.manHinh.emissiveIntensity = 0.06 + p.sang * 1.7;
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
    renderer.render(scene, cam);
  }

  return {
    scene, cam, controls, renderer, phong: layPhong, nhan,
    diTheo, datBong, batPhong, datBangPhong, focusPhong, datLaiToanCanh, capNhat,
    datChonPhong: (cb) => { onChonPhong = cb; },
  };
}
