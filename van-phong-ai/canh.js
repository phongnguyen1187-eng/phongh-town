/* Cảnh 3D: toà nhà văn phòng nhìn từ trên xuống (Three.js, camera trực giao)
 * Phong cách hiện đại: sàn tối bóng, vách kính khung kim loại, đèn LED theo phòng,
 * đồ nội thất gỗ óc chó + kim loại, màn hình phát sáng, cây xanh, đổ bóng mềm. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { PHONG, DOI, RONG, SAU, DUONG_A, DUONG_B, layPhong, cuaPhong, viTriBan, cssMau } from './cau-hinh.js';

export function khoiTaoCanh() {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(innerWidth, innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.45;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false; // cảnh tĩnh → chỉ vẽ bóng 1 lần cho nhẹ máy
  document.getElementById('canh-3d').appendChild(renderer.domElement);

  const scene = new THREE.Scene();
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

  /* ---------- tiện ích canvas texture ---------- */
  function canvasTex(w, h, ve) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d'); ve(x, w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return t;
  }
  const texNen = () => canvasTex(1024, 1024, (x, w, h) => {
    x.fillStyle = '#05060f'; x.fillRect(0, 0, w, h);
    let g = x.createRadialGradient(w * 0.48, h * 0.42, 0, w * 0.48, h * 0.42, w * 0.62);
    g.addColorStop(0, '#141a3c'); g.addColorStop(0.45, '#0a0d20'); g.addColorStop(1, '#05060f');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    g = x.createRadialGradient(w * 0.8, h * 0.15, 0, w * 0.8, h * 0.15, w * 0.4);
    g.addColorStop(0, 'rgba(255,95,162,0.10)'); g.addColorStop(1, 'rgba(255,95,162,0)');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
  });
  scene.background = texNen();

  const texLuoi = canvasTex(128, 128, (x, w, h) => {
    x.fillStyle = '#10172c'; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(160,185,255,0.18)'; x.lineWidth = 1;
    x.beginPath(); x.moveTo(0.5, 0); x.lineTo(0.5, h); x.moveTo(0, 0.5); x.lineTo(w, 0.5); x.stroke();
  });
  texLuoi.wrapS = texLuoi.wrapT = THREE.RepeatWrapping; texLuoi.repeat.set(30, 14);

  const texRadial = canvasTex(128, 128, (x, w, h) => {
    const g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,255,255,0.35)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
  });

  // màn hình bàn làm việc: giao diện code / dashboard
  const texManHinh = canvasTex(256, 160, (x, w, h) => {
    x.fillStyle = '#061326'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#0c1f3a'; x.fillRect(0, 0, w, 18);
    for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(10 + i * 10, 9, 3, 0, 6.3); x.fillStyle = ['#ff5f57', '#febc2e', '#28c840'][i]; x.fill(); }
    x.fillStyle = '#091a30'; x.fillRect(0, 18, 46, h - 18);
    for (let i = 0; i < 7; i++) { x.fillStyle = 'rgba(120,170,255,0.35)'; x.fillRect(7, 30 + i * 15, 30 - (i % 3) * 7, 4); }
    const mau = ['#35e0ff', '#8b5cf6', '#4ade80', '#ffc857', '#6b7fa8'];
    for (let i = 0; i < 9; i++) {
      const y = 28 + i * 11, len = 60 + ((i * 53) % 120), ind = (i % 4) * 8;
      x.fillStyle = mau[i % mau.length]; x.globalAlpha = 0.85;
      x.fillRect(54 + ind, y, Math.min(len, w - 70 - ind), 4);
    }
    x.globalAlpha = 1;
    for (let i = 0; i < 5; i++) { const hh = 6 + ((i * 37) % 26); x.fillStyle = i % 2 ? '#35e0ff' : '#8b5cf6'; x.fillRect(142 + i * 18, h - 10 - hh, 10, hh); }
  });

  // màn hình treo tường: biểu đồ số liệu
  const texBieuDo = canvasTex(512, 240, (x, w, h) => {
    x.fillStyle = '#071426'; x.fillRect(0, 0, w, h);
    const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#0a1f3d'); g.addColorStop(1, '#081426');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(150,180,255,0.28)'; x.fillRect(20, 18, 130, 8); x.fillRect(20, 34, 80, 5);
    x.strokeStyle = 'rgba(120,150,220,0.12)'; x.lineWidth = 1;
    for (let i = 1; i < 6; i++) { x.beginPath(); x.moveTo(20, 60 + i * 26); x.lineTo(w - 20, 60 + i * 26); x.stroke(); }
    const bars = [38, 58, 46, 72, 54, 88, 66, 94, 78, 110, 84, 118];
    bars.forEach((v, i) => {
      const bx = 30 + i * 26, bh = v * 0.9;
      const bg = x.createLinearGradient(0, 200 - bh, 0, 200);
      bg.addColorStop(0, '#35e0ff'); bg.addColorStop(1, 'rgba(139,92,246,0.35)');
      x.fillStyle = bg; x.beginPath(); x.roundRect(bx, 200 - bh, 14, bh, 3); x.fill();
    });
    x.beginPath(); x.strokeStyle = '#ff5fa2'; x.lineWidth = 3;
    for (let i = 0; i <= 12; i++) { const px = 36 + i * 26, py = 150 - Math.sin(i * 0.8) * 26 - i * 3; i ? x.lineTo(px, py) : x.moveTo(px, py); }
    x.stroke();
    x.fillStyle = '#4ade80'; x.beginPath(); x.arc(w - 54, 26, 5, 0, 6.3); x.fill();
    x.fillStyle = 'rgba(190,210,255,0.55)'; x.fillRect(w - 44, 22, 30, 7);
  });

  // logo tường sảnh
  const texLogo = canvasTex(1024, 300, (x, w, h) => {
    x.clearRect(0, 0, w, h);
    const g = x.createLinearGradient(120, 0, w - 120, 0);
    g.addColorStop(0, '#35e0ff'); g.addColorStop(0.5, '#b98bff'); g.addColorStop(1, '#ff5fa2');
    x.font = '800 150px "Segoe UI",system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillStyle = g; x.shadowColor = 'rgba(53,224,255,0.55)'; x.shadowBlur = 26;
    x.fillText('AGENT HQ', w / 2, 130);
    x.shadowBlur = 0; x.font = '600 34px "Segoe UI",system-ui,sans-serif'; x.fillStyle = 'rgba(210,222,255,0.75)';
    x.fillText('TONY FRUIT  ·  AI AGENT OFFICE', w / 2, 240);
  });

  /* ---------- đèn ---------- */
  scene.add(new THREE.HemisphereLight(0xcfe0ff, 0x141a30, 1.75));
  const dl = new THREE.DirectionalLight(0xfff1df, 3.0);
  dl.position.set(-20, 38, 26);
  dl.castShadow = true;
  dl.shadow.mapSize.set(2048, 2048);
  dl.shadow.camera.left = -46; dl.shadow.camera.right = 46;
  dl.shadow.camera.top = 34; dl.shadow.camera.bottom = -34;
  dl.shadow.camera.near = 1; dl.shadow.camera.far = 130;
  dl.shadow.bias = -0.0008;
  scene.add(dl);
  const dl2 = new THREE.DirectionalLight(0x8fa0ff, 1.2); dl2.position.set(24, 20, -28); scene.add(dl2);
  const dl3 = new THREE.DirectionalLight(0xff5fa2, 0.55); dl3.position.set(0, 12, 42); scene.add(dl3);

  /* ---------- helper dựng khối ---------- */
  const vat = (mau, opt = {}) => new THREE.MeshStandardMaterial({ color: mau, roughness: 0.72, metalness: 0.06, ...opt });
  const phat = (mau, opacity = 1) => new THREE.MeshBasicMaterial({ color: mau, transparent: opacity < 1, opacity, toneMapped: false });
  const hop = (w, h, d, mau, opt) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mau && mau.isMaterial ? mau : vat(mau, opt));
  const dat = (m, x, y, z) => { m.position.set(x, y, z); return m; };
  const g = new THREE.Group(); scene.add(g);

  const M = {
    walnut: vat(0xa07a58, { roughness: 0.55 }),
    walnutDark: vat(0x4b3626, { roughness: 0.6 }),
    frame: vat(0x3c4762, { metalness: 0.75, roughness: 0.35 }),
    chrome: vat(0xc9d3ea, { metalness: 0.9, roughness: 0.22 }),
    gold: vat(0xe2bb7c, { metalness: 0.9, roughness: 0.28 }),
    charcoal: vat(0x2b3550, { roughness: 0.62 }),
    black: vat(0x121827, { roughness: 0.45, metalness: 0.35 }),
    white: vat(0xf0f3fb, { roughness: 0.5 }),
    pot: vat(0x3a435a, { roughness: 0.9 }),
    leaf1: vat(0x2e8f5b, { roughness: 0.85, flatShading: true }),
    leaf2: vat(0x3fb375, { roughness: 0.85, flatShading: true }),
    leaf3: vat(0x5fd38f, { roughness: 0.85, flatShading: true }),
    seat: vat(0x2f3a58, { roughness: 0.82 }),
    soil: vat(0x2b2016, { roughness: 1 }),
  };
  const sorSach = [0xe85a5a, 0xf2c14e, 0x5ad1e8, 0x8ee85a, 0xc78ae8, 0xf29f4e, 0xe8e8f2, 0x4f7cff, 0x2ec4b6].map((c) => vat(c, { roughness: 0.78 }));
  const sorQua = [0xff9a3c, 0xff5a5a, 0xffe066, 0x7ed957, 0xb07be8, 0xff8fb1].map((c) => vat(c, { roughness: 0.55 }));
  const glassMat = new THREE.MeshStandardMaterial({ color: 0xa6ccff, roughness: 0.08, metalness: 0.35, transparent: true, opacity: 0.24, depthWrite: false });
  const bangMat = new THREE.MeshBasicMaterial({ map: texBieuDo, toneMapped: false });
  // đèn LED tủ server (nhấp nháy)
  const leds = [];
  const ledMat = (ma, to, nhip) => { const m = phat(ma, 1); leds.push({ m, base: new THREE.Color(ma), ph: leds.length * 1.7, nhip }); return m; };
  const ledXanh = ledMat(0x22d3ee, 6, 1), ledLa = ledMat(0x4ade80, 4.2, 0.7), ledVang = ledMat(0xffc857, 2.6, 1.4);

  function thamSan(x, z, w, d, chon = 0x141a2e) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ color: chon, roughness: 0.95, metalness: 0.02 }));
    m.rotation.x = -Math.PI / 2; m.position.set(x, 0.094, z); m.receiveShadow = true; m.userData.noShadow = true;
    g.add(m); return m;
  }

  /* ---------- nền + đường ---------- */
  const nenMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: texLuoi, roughness: 0.42, metalness: 0.5 });
  const nen = dat(hop(74, 0.4, 34, nenMat), 6, -0.2, -1.6); nen.receiveShadow = true; nen.userData.noShadow = true; g.add(nen);
  {
    const matDuong = vat(0x1b243c, { roughness: 0.5, metalness: 0.45 });
    for (const z of [DUONG_A, DUONG_B]) {
      g.add(dat(hop(59, 0.04, 2.5, matDuong), 6, 0.025, z));
      for (let x = -22; x <= 34; x += 2.4) g.add(dat(hop(0.85, 0.02, 0.07, phat(0x35e0ff, 0.28)), x, 0.055, z));
      for (const zz of [z - 1.28, z + 1.28]) g.add(dat(hop(59, 0.015, 0.035, phat(0x8b7bff, 0.35)), 6, 0.05, zz));
    }
    for (const x of [-12, 0, 12, 24]) {
      g.add(dat(hop(1.0, 0.04, 23.4, matDuong), x, 0.022, -2.5));
      for (let z = -13.5; z <= 8.5; z += 2.0) g.add(dat(hop(0.06, 0.02, 0.7, phat(0x35e0ff, 0.2)), x, 0.05, z));
    }
    g.add(dat(hop(76, 0.04, 3.2, matDuong), 6, 0.02, 12.2));
    for (let x = -30; x <= 40; x += 2.2) g.add(dat(hop(0.85, 0.02, 0.09, phat(0x35e0ff, 0.28)), x, 0.05, 12.2));
    // lối đi trước toà nhà: đá tối + viền vàng champagne
    g.add(dat(hop(66, 0.05, 0.95, vat(0x1b2236, { roughness: 0.5, metalness: 0.4 })), 6, 0.03, 10.45));
    g.add(dat(hop(66, 0.02, 0.05, phat(0xdcb67a, 0.55)), 6, 0.06, 10.0));
    // dải neon hồng ranh giới sau + dải tím
    g.add(dat(hop(63, 0.05, 0.1, phat(0xff5fa2, 0.9)), 6, 0.07, -15.35));
    g.add(dat(hop(63, 0.03, 0.04, phat(0x8b5cf6, 0.55)), 6, 0.07, -15.7));
  }

  /* ---------- đồ đạc ---------- */
  function taoBan(x, z, opt = {}) {
    const { rong = 2.4, sau = 0.95, accent = 0x35e0ff } = opt;
    const grp = new THREE.Group(); grp.position.set(x, 0, z);
    grp.add(dat(hop(rong, 0.075, sau, M.walnut), 0, 0.785, 0));
    grp.add(dat(hop(rong + 0.03, 0.018, sau + 0.03, M.gold), 0, 0.742, 0));
    for (const sx of [-1, 1]) {
      const px = sx * (rong / 2 - 0.17);
      for (const sz of [-1, 1]) grp.add(dat(hop(0.045, 0.7, 0.045, M.frame), px, 0.39, sz * (sau / 2 - 0.12)));
      grp.add(dat(hop(0.045, 0.045, sau - 0.24, M.frame), px, 0.055, 0));
    }
    // dải LED dưới mép bàn
    grp.add(dat(hop(rong - 0.5, 0.022, 0.022, phat(accent, 0.75)), 0, 0.7, sau / 2 - 0.06));
    if (rong >= 2.2) { // ngăn kéo bên phải
      grp.add(dat(hop(0.5, 0.4, sau - 0.26, M.charcoal), rong / 2 - 0.42, 0.48, 0));
      grp.add(dat(hop(0.22, 0.018, 0.018, M.gold), rong / 2 - 0.42, 0.63, sau / 2 - 0.12));
    }
    const scrMat = new THREE.MeshStandardMaterial({ color: 0x0a1224, map: texManHinh, emissive: 0xffffff, emissiveMap: texManHinh, emissiveIntensity: 0.55, roughness: 0.25, metalness: 0.05 });
    const sw = Math.min(0.95, rong * 0.36), sz = -sau * 0.2;
    grp.add(dat(hop(0.34, 0.025, 0.2, M.black), 0, 0.835, sz));
    grp.add(dat(hop(0.06, 0.22, 0.045, M.black), 0, 0.94, sz - 0.02));
    const than = dat(hop(sw + 0.06, 0.5, 0.045, M.black), 0, 1.2, sz); than.rotation.x = -0.08; grp.add(than);
    const man = new THREE.Mesh(new THREE.PlaneGeometry(sw - 0.02, 0.44), scrMat);
    man.position.set(0, 1.2, sz + 0.031); man.rotation.x = -0.08; grp.add(man);
    // bàn phím, chuột, ly, sổ
    grp.add(dat(hop(0.68, 0.025, 0.2, M.black), 0, 0.835, sau * 0.16));
    grp.add(dat(hop(0.26, 0.012, 0.2, M.charcoal), rong * 0.33, 0.832, sau * 0.16));
    grp.add(dat(new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.05, 0.1, 12), M.white), rong * 0.31, 0.875, sau * 0.05));
    grp.add(dat(hop(0.28, 0.02, 0.2, vat(0xf1f4ff, { roughness: 0.85 })), -rong * 0.3, 0.82, sau * 0.1));
    g.add(grp);
    return { grp, scrMat };
  }
  function taoGhe(x, z, xoay = 0) {
    const grp = new THREE.Group(); grp.position.set(x, 0, z); grp.rotation.y = xoay;
    grp.add(dat(new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.045, 16), M.black), 0, 0.065, 0));
    grp.add(dat(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.34, 10), M.chrome), 0, 0.26, 0));
    grp.add(dat(hop(0.52, 0.09, 0.5, M.seat), 0, 0.48, 0));
    grp.add(dat(hop(0.5, 0.46, 0.07, M.seat), 0, 0.77, -0.24));
    for (const sx of [-1, 1]) grp.add(dat(hop(0.055, 0.035, 0.34, M.frame), sx * 0.3, 0.61, -0.02));
    g.add(grp);
  }
  function taoCay(x, z, l = 1) {
    const grp = new THREE.Group(); grp.position.set(x, 0, z); grp.scale.setScalar(l);
    grp.add(dat(new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.16, 0.34, 16), M.pot), 0, 0.17, 0));
    grp.add(dat(new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.03, 16), M.soil), 0, 0.345, 0));
    grp.add(dat(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.5, 8), vat(0x5a4334)), 0, 0.55, 0));
    const bun = [[0, 1.02, 0, 0.36, 0], [0.22, 1.22, 0.06, 0.25, 1], [-0.2, 1.16, -0.06, 0.23, 2], [0.04, 1.42, -0.04, 0.2, 1], [-0.12, 0.92, 0.16, 0.2, 0]];
    for (const [dx, yy, dz, r, k] of bun) grp.add(dat(new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), [M.leaf1, M.leaf2, M.leaf3][k]), dx, yy, dz));
    g.add(grp);
  }
  function taoKeSach(x, z, rong = 1.8) {
    const grp = new THREE.Group(); grp.position.set(x, 0, z);
    const cao = 1.55, sau = 0.42;
    grp.add(dat(hop(rong, cao, 0.05, M.walnutDark), 0, cao / 2 + 0.04, -sau / 2 + 0.03));
    for (const sx of [-1, 1]) grp.add(dat(hop(0.06, cao, sau, M.walnutDark), sx * (rong / 2 - 0.03), cao / 2 + 0.04, 0));
    grp.add(dat(hop(rong + 0.06, 0.06, sau + 0.04, M.walnutDark), 0, cao + 0.05, 0));
    const ke = [0.12, 0.5, 0.88, 1.26];
    for (const yy of ke) {
      grp.add(dat(hop(rong - 0.08, 0.045, sau - 0.04, M.walnut), 0, yy, 0));
      grp.add(dat(hop(rong - 0.16, 0.02, 0.02, phat(0xffc857, 0.5)), 0, yy - 0.034, sau / 2 - 0.07));
    }
    let i = 0;
    for (const yy of ke) for (let xx = -rong / 2 + 0.15; xx < rong / 2 - 0.12; xx += 0.105) {
      if ((i * 7) % 11 === 0) { i++; continue; }
      const hh = 0.2 + ((i * 37) % 10) * 0.012;
      grp.add(dat(hop(0.075, hh, 0.2, sorSach[i % sorSach.length]), xx, yy + 0.025 + hh / 2, sau * 0.12));
      i++;
    }
    g.add(grp);
  }
  function taoTuHoSo(x, z) {
    const grp = new THREE.Group(); grp.position.set(x, 0, z);
    grp.add(dat(hop(0.86, 1.12, 0.5, M.charcoal), 0, 0.58, 0));
    grp.add(dat(hop(0.92, 0.05, 0.56, M.walnut), 0, 1.165, 0));
    for (const yy of [0.3, 0.62, 0.94]) grp.add(dat(hop(0.2, 0.02, 0.02, M.gold), 0, yy, 0.255));
    g.add(grp);
  }
  function taoMayNuoc(x, z) {
    const grp = new THREE.Group(); grp.position.set(x, 0, z);
    grp.add(dat(hop(0.46, 0.96, 0.46, M.charcoal), 0, 0.48, 0));
    grp.add(dat(hop(0.3, 0.22, 0.03, M.chrome), 0, 0.62, 0.24));
    grp.add(dat(hop(0.08, 0.05, 0.08, M.black), 0, 0.48, 0.27));
    const nuoc = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.42, 16), new THREE.MeshStandardMaterial({ color: 0x7fc4ff, transparent: true, opacity: 0.6, roughness: 0.15, metalness: 0.1 }));
    grp.add(dat(nuoc, 0, 1.17, 0));
    grp.add(dat(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.08, 12), vat(0x4f9be8)), 0, 1.42, 0));
    g.add(grp);
  }
  function taoBang(x, z, rong = 2.2) {
    const grp = new THREE.Group(); grp.position.set(x, 0, z);
    grp.add(dat(hop(rong + 0.12, 0.98, 0.05, M.black), 0, 1.42, 0));
    const man = new THREE.Mesh(new THREE.PlaneGeometry(rong - 0.06, 0.86), bangMat);
    man.position.set(0, 1.42, 0.03); grp.add(man);
    g.add(grp);
  }
  function taoBanTron(x, z, r = 1.0) {
    const grp = new THREE.Group(); grp.position.set(x, 0, z);
    grp.add(dat(new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.07, 32), M.walnut), 0, 0.76, 0));
    grp.add(dat(new THREE.Mesh(new THREE.CylinderGeometry(r - 0.12, r - 0.12, 0.012, 32), glassMat), 0, 0.8, 0));
    grp.add(dat(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.34, 0.72, 16), M.frame), 0, 0.38, 0));
    g.add(grp);
  }
  function taoRui(x, z, w = 5.0, d = 2.9, chon = 0x232c46) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ color: chon, roughness: 0.96 }));
    m.rotation.x = -Math.PI / 2; m.position.set(x, 0.093, z); m.receiveShadow = true; m.userData.noShadow = true; g.add(m);
  }
  function taoDenSan(x, z, mau = 0xffd9a0) {
    const grp = new THREE.Group(); grp.position.set(x, 0, z);
    grp.add(dat(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.05, 14), M.black), 0, 0.09, 0));
    grp.add(dat(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.5, 8), M.frame), 0, 0.8, 0));
    grp.add(dat(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.22, 0.3, 14), new THREE.MeshBasicMaterial({ color: mau, toneMapped: false })), 0, 1.62, 0));
    g.add(grp);
  }
  function taoBoPhatSang(x, z) { // cột đèn trang trí ngoài trời
    const grp = new THREE.Group(); grp.position.set(x, 0, z);
    grp.add(dat(hop(0.18, 0.5, 0.18, M.frame), 0, 0.27, 0));
    grp.add(dat(hop(0.12, 0.1, 0.12, phat(0xffc857, 0.95)), 0, 0.56, 0));
    g.add(grp);
  }
  function taoChauCay(x, z, l = 1.25) {
    const grp = new THREE.Group(); grp.position.set(x, 0, z);
    grp.add(dat(hop(1.35, 0.42, 0.72, M.pot), 0, 0.24, 0));
    grp.add(dat(hop(1.2, 0.05, 0.56, M.soil), 0, 0.45, 0));
    const t = new THREE.Group(); t.position.set(0, 0.4, 0); grp.add(t);
    t.add(dat(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.8, 8), vat(0x5a4334)), 0, 0.4, 0));
    const bun = [[0, 1.1, 0, 0.5, 0], [0.3, 1.4, 0.08, 0.36, 1], [-0.3, 1.32, -0.08, 0.32, 2], [0.05, 1.72, -0.02, 0.3, 1]];
    for (const [dx, yy, dz, r, k] of bun) t.add(dat(new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), [M.leaf1, M.leaf2, M.leaf3][k]), dx, yy, dz));
    grp.scale.setScalar(l); g.add(grp);
  }
  function taoKy(rong = 2.4) { // quầy cà phê
    const grp = new THREE.Group();
    grp.add(dat(hop(rong, 0.9, 0.62, M.charcoal), 0, 0.48, 0));
    grp.add(dat(hop(rong + 0.04, 0.05, 0.68, M.walnut), 0, 0.955, 0));
    grp.add(dat(hop(rong - 0.3, 0.02, 0.02, phat(0xffc857, 0.55)), 0, 0.45, 0.32));
    // máy cà phê
    grp.add(dat(hop(0.42, 0.44, 0.36, M.black), -rong * 0.22, 1.2, -0.05));
    grp.add(dat(hop(0.3, 0.08, 0.1, M.gold), -rong * 0.22, 1.02, 0.14));
    grp.add(dat(hop(0.1, 0.05, 0.1, phat(0x4ade80, 0.9)), -rong * 0.22, 1.36, 0.13));
    for (let i = 0; i < 3; i++) grp.add(dat(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.08, 10), M.white), rong * 0.12 + i * 0.14, 1.02, 0.1));
    return grp;
  }

  /* ---------- vách kính + khung ---------- */
  function taoTuong(p, accent) {
    const h = 0.86, y = 0.07 + h / 2, x1 = p.x - RONG / 2 + 0.08, x2 = p.x + RONG / 2 - 0.08;
    const z1 = p.z - SAU / 2 + 0.08, z2 = p.z + SAU / 2 - 0.08, doCua = 1.9;
    const canh = (w, d, x, z) => {
      g.add(dat(hop(w, 0.1, d * 1.3, M.frame), x, 0.12, z));
      g.add(dat(hop(w, h, d, glassMat), x, y, z));
      g.add(dat(hop(w, 0.08, d + 0.04, M.chrome), x, 0.07 + h + 0.02, z));
    };
    for (const phia of ['bac', 'nam']) {
      const zz = phia === 'bac' ? z1 : z2, day = RONG - 0.16;
      if (p.cua === phia) {
        const c = (day - doCua) / 2;
        canh(c, 0.1, x1 + c / 2, zz); canh(c, 0.1, x2 - c / 2, zz);
        g.add(dat(hop(doCua, 0.03, 0.1, phat(accent, 0.85)), p.x, 0.1, zz));
        for (const sx of [-1, 1]) g.add(dat(hop(0.12, h + 0.12, 0.12, M.chrome), p.x + sx * doCua / 2, 0.07 + h / 2, zz));
      } else canh(day, 0.1, p.x, zz);
    }
    for (const xx of [x1, x2]) {
      g.add(dat(hop(0.1, 0.1, SAU - 0.16, M.frame), xx, 0.12, p.z));
      g.add(dat(hop(0.1, h, SAU - 0.16, glassMat), xx, y, p.z));
      g.add(dat(hop(0.12, 0.08, SAU - 0.12, M.chrome), xx, 0.07 + h + 0.02, p.z));
    }
    for (const xx of [x1, x2]) for (const zz of [z1, z2]) g.add(dat(hop(0.15, h + 0.16, 0.15, M.frame), xx, 0.07 + h / 2, zz));
  }

  function chuTrenSan(p, accentCss) {
    const co = 54, font = `700 ${co}px "Segoe UI",system-ui,sans-serif`;
    const c = document.createElement('canvas'); let x = c.getContext('2d');
    x.font = font; x.letterSpacing = '5px';
    const w = Math.ceil(x.measureText(p.ten).width) + 76, h = Math.ceil(co * 1.5);
    c.width = w; c.height = h; x = c.getContext('2d');
    x.font = font; x.letterSpacing = '5px'; x.textAlign = 'left'; x.textBaseline = 'middle';
    x.beginPath(); x.arc(26, h / 2, 8, 0, Math.PI * 2); x.fillStyle = accentCss; x.shadowColor = accentCss; x.shadowBlur = 14; x.fill();
    x.shadowBlur = 0; x.fillStyle = 'rgba(234,240,255,0.92)'; x.fillText(p.ten, 46, h / 2 + 2);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    let H = 0.58, W = H * w / h; if (W > 9.4) { W = 9.4; H = W * h / w; }
    const m = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.set(p.x, 0.12, p.z - 1.95); m.renderOrder = 2; g.add(m);
  }

  /* ---------- từng phòng ---------- */
  function trangTri(p, accent, accentCss) {
    const X = p.x, Z = p.z;
    if (p.agent) {
      const gd = p.id === 'giam-doc';
      const b = taoBan(X, Z + 0.75, { rong: gd ? 3.3 : 2.4, sau: gd ? 1.3 : 0.95, accent });
      p.manHinh = b.scrMat;
      taoRui(X, Z + 0.4, gd ? 5.4 : 4.4, gd ? 3.4 : 2.7, 0x1f2740);
    }
    if (p.id === 'giam-doc') {
      // tường gỗ thanh + credenza + đèn cây
      g.add(dat(hop(4.9, 1.55, 0.05, vat(0x121729, { roughness: 0.6 })), X, 0.85, Z - 2.78));
      for (let dx = -2.25; dx <= 2.25; dx += 0.27) g.add(dat(hop(0.14, 1.5, 0.07, M.walnut), X + dx, 0.85, Z - 2.72));
      taoTuHoSo(X - 4.35, Z - 2.25);
      taoDenSan(X + 4.25, Z - 2.35);
      taoCay(X - 4.4, Z + 2.1, 1.1); taoCay(X + 4.4, Z + 2.15, 1.05);
      taoGhe(X, Z - 0.28, 0);
    } else if (p.id === 'dieu-phoi') {
      taoBanTron(X - 3.45, Z - 1.2, 1.0);
      taoGhe(X - 4.6, Z - 1.2, Math.PI / 2); taoGhe(X - 2.3, Z - 1.2, -Math.PI / 2);
      taoCay(X + 4.4, Z - 2.1, 1.05);
      taoGhe(X, Z - 0.28, 0);
    } else if (p.id === 'hop') {
      // bàn hội nghị dài + màn hình lớn
      g.add(dat(hop(4.9, 0.1, 1.95, M.walnut), X, 0.78, Z + 0.35));
      g.add(dat(hop(4.96, 0.02, 2.0, M.gold), X, 0.72, Z + 0.35));
      for (const sx of [-1.7, 1.7]) g.add(dat(hop(0.18, 0.7, 1.5, M.frame), X + sx, 0.37, Z + 0.35));
      g.add(dat(hop(1.4, 0.014, 0.9, glassMat), X, 0.845, Z + 0.35));
      for (const dx of [-1.65, -0.55, 0.55, 1.65]) { taoGhe(X + dx, Z - 0.85, 0); taoGhe(X + dx, Z + 1.55, Math.PI); }
      taoBang(X, Z - 2.85, 3.0);
      taoCay(X - 4.6, Z + 2.1, 1.15); taoCay(X + 4.6, Z + 2.1, 1.15);
      taoRui(X, Z + 0.35, 5.9, 3.5, 0x14182a);
    } else if (p.id === 'sanh') {
      // tường logo + quầy lễ tân + sofa chờ
      g.add(dat(hop(5.2, 1.7, 0.08, vat(0x0f1526, { roughness: 0.5, metalness: 0.3 })), X, 0.95, Z - 2.98));
      const logo = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 1.4), new THREE.MeshBasicMaterial({ map: texLogo, transparent: true, toneMapped: false }));
      logo.position.set(X, 0.98, Z - 2.92); g.add(logo);
      // quầy lễ tân
      g.add(dat(hop(3.7, 0.92, 0.72, vat(0x1c2438, { roughness: 0.45, metalness: 0.35 })), X + 0.9, 0.5, Z + 1.3));
      g.add(dat(hop(3.85, 0.06, 0.84, M.gold), X + 0.9, 0.99, Z + 1.3));
      g.add(dat(hop(3.4, 0.025, 0.025, phat(0x35e0ff, 0.85)), X + 0.9, 0.2, Z + 1.68));
      // sofa chờ + bàn trà
      taoRui(X - 3.3, Z - 0.4, 3.4, 3.0, 0x1a1f34);
      g.add(dat(hop(2.5, 0.34, 0.9, M.seat), X - 3.2, 0.3, Z - 1.55));
      g.add(dat(hop(2.5, 0.5, 0.22, vat(0x2a3150, { roughness: 0.85 })), X - 3.2, 0.62, Z - 1.98));
      for (const dx of [-0.65, 0, 0.65]) g.add(dat(hop(0.62, 0.14, 0.72, vat(0x3a4266, { roughness: 0.85 })), X - 3.2 + dx, 0.54, Z - 1.55));
      g.add(dat(new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.05, 24), glassMat), X - 3.2, 0.46, Z - 0.35));
      g.add(dat(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.38, 10), M.gold), X - 3.2, 0.24, Z - 0.35));
      taoCay(X - 4.7, Z + 2.1, 1.2); taoCay(X + 4.6, Z - 2.1, 1.1);
    } else if (p.id === 'cho-trai-cay') {
      // sạp gỗ + thùng trái cây + dây đèn
      const sap = (sx, sz, w) => {
        g.add(dat(hop(w, 0.8, 0.9, vat(0x4a3828, { roughness: 0.8 })), sx, 0.42, sz));
        g.add(dat(hop(w + 0.08, 0.06, 0.98, M.walnut), sx, 0.85, sz));
        g.add(dat(hop(w - 0.4, 0.02, 0.02, phat(0xffc857, 0.6)), sx, 0.45, sz + 0.47));
        for (const dx of [-w / 2 + 0.42, 0, w / 2 - 0.42]) {
          g.add(dat(hop(0.5, 0.15, 0.6, vat(0x7a5c3e, { roughness: 0.85 })), sx + dx, 0.955, sz + 0.02));
          for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) {
            const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.09, 1), sorQua[(i + j * 3 + Math.round(sx)) % sorQua.length]);
            m.position.set(sx + dx - 0.17 + i * 0.115, 1.06 + (j ? 0.02 : 0), sz - 0.1 + j * 0.2); g.add(m);
          }
        }
      };
      sap(X + 0.3, Z + 0.85, 2.6); sap(X - 3.65, Z + 0.9, 2.0);
      // dây đèn ấm trên cao
      for (let i = 0; i < 7; i++) g.add(dat(new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), phat(i % 2 ? 0xffc857 : 0xff8fb1, 0.95)), X - 4.2 + i * 1.4, 1.55 + Math.sin(i) * 0.08, Z - 1.9));
      taoKeSach(X + 3.9, Z - 2.62, 1.9); taoCay(X - 4.7, Z - 2.15, 1.15);
    } else if (p.id === 'khu-mo') {
      for (const [dx, dz] of [[-2.75, -0.6], [2.75, -0.6], [-2.75, 1.85], [2.75, 1.85]]) {
        const b = taoBan(X + dx, Z + dz, { rong: 2.0, sau: 0.85, accent });
        taoGhe(X + dx, Z + dz + 0.75, 0);
        void b;
      }
      const ky = taoKy(2.3); ky.position.set(X + 3.2, 0, Z - 2.55); g.add(ky);
      taoMayNuoc(X + 4.65, Z - 1.3);
      taoCay(X - 4.6, Z - 2.15, 1.15); taoKeSach(X - 0.4, Z - 2.68, 2.2);
    } else if (p.id === 'it') {
      const tuServer = (x, z) => {
        const grp = new THREE.Group(); grp.position.set(x, 0, z);
        grp.add(dat(hop(0.82, 1.6, 0.62, vat(0x101624, { roughness: 0.4, metalness: 0.45 })), 0, 0.84, 0));
        grp.add(dat(hop(0.84, 0.06, 0.64, M.black), 0, 1.66, 0));
        grp.add(dat(hop(0.62, 1.42, 0.03, vat(0x0a0f1c, { roughness: 0.25, metalness: 0.5 })), 0, 0.87, 0.32));
        for (let i = 0; i < 7; i++) {
          const yy2 = 0.36 + i * 0.19;
          grp.add(dat(hop(0.5, 0.02, 0.02, M.frame), 0, yy2 + 0.06, 0.335));
          grp.add(dat(hop(0.05, 0.03, 0.02, [ledXanh, ledLa, ledVang][i % 3]), -0.2, yy2, 0.34));
          grp.add(dat(hop(0.05, 0.03, 0.02, [ledLa, ledXanh][i % 2]), -0.12, yy2, 0.34));
        }
        g.add(grp);
      };
      tuServer(X - 4.4, Z - 2.3); tuServer(X - 3.5, Z - 2.3);
      taoBang(X + 1.9, Z - 2.85, 2.4);
      // router treo tường
      g.add(dat(hop(0.52, 0.1, 0.34, 0x0f1626), X + 4.35, 1.4, Z - 2.86));
      g.add(dat(hop(0.48, 0.025, 0.025, phat(0x22d3ee, 0.95)), X + 4.35, 1.47, Z - 2.7));
      for (const sx of [-1, 1]) g.add(dat(hop(0.025, 0.34, 0.025, M.frame), X + 4.35 + sx * 0.19, 1.58, Z - 2.86));
      taoCay(X - 4.6, Z + 2.1, 1.1);
      taoGhe(X, Z - 0.28, 0);
    } else if (p.id === 'kiem-duyet') { taoCay(X + 4.45, Z - 2.1, 1.05); taoTuHoSo(X - 4.5, Z - 2.2); taoKeSach(X - 2.4, Z - 2.66, 1.9); taoBang(X + 2.35, Z - 2.85, 1.8); taoGhe(X, Z - 0.28, 0); }
    else if (p.id === 'viet-bai') { taoCay(X + 4.45, Z - 2.1, 1.05); taoTuHoSo(X - 4.5, Z - 2.2); taoKeSach(X - 2.6, Z - 2.66, 1.9); taoGhe(X, Z - 0.28, 0); }
    else if (p.id === 'nghien-cuu') { taoCay(X + 4.45, Z - 2.1, 1.05); taoTuHoSo(X - 4.5, Z - 2.2); taoKeSach(X + 2.6, Z - 2.66, 1.9); taoGhe(X, Z - 0.28, 0); }
    else if (p.id === 'dang-facebook') { taoCay(X + 4.45, Z - 2.1, 1.05); taoTuHoSo(X - 4.5, Z - 2.2); taoBang(X - 2.35, Z - 2.85, 1.8); taoGhe(X, Z - 0.28, 0); }
    else if (p.id === 'tra-loi-comment') { taoCay(X + 4.45, Z - 2.1, 1.05); taoTuHoSo(X - 4.5, Z - 2.2); taoBang(X - 2.35, Z - 2.85, 1.8); taoGhe(X, Z - 0.28, 0); }
    else if (p.id === 'do-so-lieu') { taoCay(X + 4.45, Z - 2.1, 1.05); taoTuHoSo(X - 4.5, Z - 2.2); taoBang(X - 2.35, Z - 2.85, 1.8); taoKeSach(X + 2.5, Z - 2.66, 1.9); taoGhe(X, Z - 0.28, 0); }
  }

  for (const p of PHONG) {
    p.sang = 0; p.bat = false; p.manHinh = null;
    const accent = new THREE.Color(p.mau).offsetHSL(0, 0.24, 0.22);
    const accentHex = accent.getHex(), accentCss = '#' + accentHex.toString(16).padStart(6, '0');
    const mauSan = new THREE.Color(0x141b30).lerp(new THREE.Color(p.mau), 0.44);
    p.matSan = new THREE.MeshStandardMaterial({ color: mauSan, emissive: accentHex, emissiveIntensity: 0, roughness: 0.78, metalness: 0.2 });
    const san = dat(new THREE.Mesh(new THREE.BoxGeometry(RONG - 0.08, 0.07, SAU - 0.08), p.matSan), p.x, 0.055, p.z);
    san.receiveShadow = true; san.userData.noShadow = true; g.add(san);
    // quầng sáng nền khi phòng đang làm việc
    p.matGlow = new THREE.MeshBasicMaterial({ map: texRadial, color: accentHex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    const quang = new THREE.Mesh(new THREE.PlaneGeometry(RONG - 0.3, SAU - 0.3), p.matGlow);
    quang.rotation.x = -Math.PI / 2; quang.position.set(p.x, 0.098, p.z); quang.renderOrder = 1; g.add(quang);
    // viền LED quanh phòng
    p.matVien = new THREE.MeshBasicMaterial({ color: accentHex, transparent: true, opacity: 0.5, toneMapped: false });
    const hx = RONG / 2 - 0.06, hz = SAU / 2 - 0.06, yv = 0.1, tv = 0.045;
    for (const [w, d, dx, dz] of [[RONG - 0.12, tv, 0, -hz], [RONG - 0.12, tv, 0, hz], [tv, SAU - 0.12, -hx, 0], [tv, SAU - 0.12, hx, 0]])
      g.add(dat(hop(w, 0.02, d, p.matVien), p.x + dx, yv, p.z + dz));
    p.vatSan = new THREE.Mesh(new THREE.BoxGeometry(RONG, 0.02, SAU), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
    p.vatSan.position.set(p.x, 0.34, p.z); g.add(p.vatSan);
    taoTuong(p, accentHex);
    chuTrenSan(p, accentCss);
    p.bang = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false }));
    p.bang.visible = false; p.bang.renderOrder = 5; p.bang.position.set(p.x, 1.5, p.z - 1.6);
    g.add(p.bang);
    trangTri(p, accentHex, accentCss);
  }

  /* ---------- ngoại cảnh ---------- */
  for (const [x, z] of [[-20, 10.98], [-8, 10.98], [4, 10.98], [16, 10.98], [28, 10.98]]) {
    taoChauCay(x, z, 1.0);
    taoBoPhatSang(x + 2.2, 10.98); taoBoPhatSang(x - 2.2, 10.98);
  }
  for (const [x, z] of [[-22, -14.9], [-10, -14.9], [2, -14.9], [14, -14.9], [26, -14.9], [36, -14.9]]) taoChauCay(x, z, 1.1);

  // đom đèn bụi sáng bay nhẹ cho có chiều sâu
  const soDiem = 90, viTri = new Float32Array(soDiem * 3);
  for (let i = 0; i < soDiem; i++) { viTri[i * 3] = -26 + Math.random() * 66; viTri[i * 3 + 1] = 1.4 + Math.random() * 4.2; viTri[i * 3 + 2] = -15 + Math.random() * 29; }
  const hinhDiem = new THREE.BufferGeometry(); hinhDiem.setAttribute('position', new THREE.BufferAttribute(viTri, 3));
  const diemSang = new THREE.Points(hinhDiem, new THREE.PointsMaterial({ color: 0x9fc4ff, size: 0.085, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  scene.add(diemSang);

  // đổ bóng cho đồ vật đặc (bỏ qua kính/LED/mặt nền)
  g.traverse((o) => {
    if (!o.isMesh || o.userData.noShadow) return;
    const m = o.material;
    if (!m || (Array.isArray(m) ? false : (m.transparent || m.isMeshBasicMaterial || m.blending === THREE.AdditiveBlending))) return;
    if (o.geometry && o.geometry.type === 'PlaneGeometry') return;
    o.castShadow = true;
  });
  renderer.shadowMap.needsUpdate = true;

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
    const bong = new THREE.Mesh(new THREE.CircleGeometry(0.34, 20), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.34, depthWrite: false }));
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

  function capNhat(dt, t, now, hienThi = true) {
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
    if (!hienThi) return;
    for (const p of PHONG) {
      p.sang += ((p.bat ? 1 : 0) - p.sang) * Math.min(1, dt * 5);
      p.matSan.emissiveIntensity = p.sang * 0.75;
      p.matVien.opacity = 0.5 + p.sang * 0.5;
      if (p.matGlow) p.matGlow.opacity = p.sang * 0.5;
      if (p.manHinh) p.manHinh.emissiveIntensity = 0.55 + p.sang * 1.35;
    }
    for (const l of leds) l.m.color.copy(l.base).multiplyScalar(0.42 + 0.58 * (0.5 + 0.5 * Math.sin(t * l.nhip + l.ph)));
    diemSang.rotation.y = t * 0.003;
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
