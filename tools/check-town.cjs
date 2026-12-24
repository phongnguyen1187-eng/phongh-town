/**
 * Kiem tra thị trấn 3D: bat trinh duyet that, chup anh 3 kieu, bat loi console.
 *   node tools/check-town.cjs
 *
 * Can server chay: node tools/serve.mjs  (cong 3421)
 */
const fs = require('fs');
const path = require('path');

const PUPPETEER_PATH = process.env.PUPPETEER_PATH || 'D:/MCP GOOGLE/node_modules/puppeteer';
const puppeteer = require(PUPPETEER_PATH);

const ROOT = __dirname.replace(/[\\/]tools$/, '');
const OUT = path.join(ROOT, 'output');
fs.mkdirSync(OUT, { recursive: true });

(async () => {
  const browser = await puppeteer.launch({
    headless: 'new',
    args: [
      '--no-sandbox', '--enable-webgl', '--ignore-gpu-blocklist',
      '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
      '--disable-gpu-sandbox', '--window-size=1440,900',
    ],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });

  const loi = [];
  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') loi.push(`[${m.type()}] ${m.text()}`);
  });
  page.on('pageerror', (e) => loi.push(`[pageerror] ${e.message}`));
  page.on('requestfailed', (r) => loi.push(`[fail] ${r.url()} :: ${r.failure()?.errorText}`));
  page.on('response', (r) => {
    if (r.status() >= 400) loi.push(`[HTTP ${r.status()}] ${r.url()}`);
  });

  await page.goto('http://localhost:3421/', { waitUntil: 'networkidle2', timeout: 60000 });
  await new Promise((r) => setTimeout(r, 3500));

  const thongTin = await page.evaluate(() => {
    const c = document.querySelector('canvas');
    return {
      coCanvas: !!c,
      kichThuoc: c ? `${c.width}x${c.height}` : null,
      loiHienThi: document.getElementById('loi').textContent.trim(),
      soNut: document.querySelectorAll('#nut button').length,
      soPhong: document.querySelectorAll('#dsPhong li').length,
      loadingAn: document.getElementById('loading').classList.contains('hide'),
    };
  });
  console.log('== thong tin trang ==');
  console.log(JSON.stringify(thongTin, null, 2));

  for (const mode of ['dao', 'xep', 'giay', 'cangcu']) {
    await page.click(`#nut button[data-mode="${mode}"]`);
    await new Promise((r) => setTimeout(r, 2500));
    const f = path.join(OUT, `thi-tran-${mode}.png`);
    await page.screenshot({ path: f });
    console.log(`OK chup ${mode} -> ${f}`);
  }

  // chuỗi ảnh của kiểu đảo bay để xác nhận bé đang di chuyển
  await page.click('#nut button[data-mode="dao"]');
  await new Promise((r) => setTimeout(r, 1500));
  for (let i = 0; i < 4; i++) {
    await new Promise((r) => setTimeout(r, 4000));
    const f = path.join(OUT, `nhan-vat-${i + 1}.png`);
    await page.screenshot({ path: f });
    console.log(`OK chuoi nhan vat ${i + 1} -> ${f}`);
  }

  // chuỗi ảnh của căn cứ mặt trăng để xác nhận bé đi trên cầu
  await page.click('#nut button[data-mode="cangcu"]');
  await new Promise((r) => setTimeout(r, 1500));
  for (let i = 0; i < 3; i++) {
    await new Promise((r) => setTimeout(r, 4000));
    await page.screenshot({ path: path.join(OUT, `can-cu-${i + 1}.png`) });
    console.log(`OK chuoi can cu ${i + 1}`);
  }
  const ttCanCu = await page.evaluate(() =>
    (window.__nhanVat || []).filter((n) => n.mode === 'cangcu').map((n) => ({
      phong: n.i,
      x: +n.g.position.x.toFixed(1), y: +n.g.position.y.toFixed(1), z: +n.g.position.z.toFixed(1),
      diemDau: n.duongDi ? n.duongDi.length : 0,
    })));
  console.log('== vi tri 7 be (can cu) ==');
  console.log(JSON.stringify(ttCanCu));

  // chờ bong nói xuất hiện (quay về kiểu đảo bay)
  await page.click('#nut button[data-mode="dao"]');
  await new Promise((r) => setTimeout(r, 1200));
  const coNoi = await page
    .waitForFunction(
      () => (window.__nhanVat || []).some((n) => n.mode === 'dao' && n.bongNoi && n.bongNoi.visible),
      { timeout: 45000, polling: 250 }
    )
    .then(() => true)
    .catch(() => false);
  await page.screenshot({ path: path.join(OUT, 'nhan-vat-noi.png') });
  console.log('Bong noi xuat hien: ' + coNoi);

  // trạng thái nhân vật trong bộ nhớ của trang
  const trangThai = await page.evaluate(() => {
    const nv = window.__nhanVat || [];
    return nv.filter((n) => n.mode === 'dao').map((n) => ({
      phong: n.i, trangThai: (() => {
        const t = n.t;
        if (t < 15) return 'lam';
        if (t < 20.5) return 'di';
        if (t < 23) return 'giao';
        if (t < 28.5) return 've';
        return 'nghi';
      })(),
      x: +n.g.position.x.toFixed(2), z: +n.g.position.z.toFixed(2),
    }));
  });
  console.log('\n== trang thai 7 be (kieu dao) ==');
  console.log(JSON.stringify(trangThai));

  console.log('\n== loi console (' + loi.length + ') ==');
  loi.slice(0, 25).forEach((l) => console.log('  ' + l));

  await browser.close();
})().catch((e) => { console.error('LOI:', e.message); process.exit(1); });
