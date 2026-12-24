/**
 * Kiem tra Buoc 9: che do tu chay (#auto) + quay man hinh.
 *   node tools/check-auto.cjs        (can server dang chay)
 */
const path = require('path');
const PUPPETEER_PATH = process.env.PUPPETEER_PATH || 'D:/MCP GOOGLE/node_modules/puppeteer';
const puppeteer = require(PUPPETEER_PATH);
const ROOT = __dirname.replace(/[\\/]tools$/, '');
const OUT = path.join(ROOT, 'output');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--enable-webgl', '--ignore-gpu-blocklist',
      '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-gpu-sandbox',
      '--autoplay-policy=no-user-gesture-required'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  const loi = [];
  page.on('pageerror', (e) => loi.push('[pageerror] ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') loi.push('[error] ' + m.text()); });

  // 1) mo link co #auto
  await page.goto('http://localhost:3421/#dao/auto', { waitUntil: 'networkidle2', timeout: 60000 });
  await sleep(2500);
  const a1 = await page.evaluate(() => ({
    auto: window.__dbg.AUTO.bat,
    hash: location.hash,
    lopTuChay: document.body.classList.contains('tu-chay'),
  }));
  console.log('1) mo #dao/auto ->', JSON.stringify(a1));

  // 2) chu ky sang -> chieu -> toi
  for (const [ten, t] of [['sang', 4], ['chieu', 29], ['toi', 53]]) {
    await page.evaluate((v) => { window.__dbg.AUTO.t = v; }, t);
    await sleep(700);
    await page.screenshot({ path: path.join(OUT, `auto-${ten}.png`) });
    console.log(`2) chup auto-${ten}.png (t=${t}s)`);
  }

  // 3) quay man hinh
  await page.click('#nut-quay');
  await sleep(3500);
  const a2 = await page.evaluate(() => ({
    dangQuay: window.__quay.bat(),
    soDoan: window.__quay.soDoan(),
    lopDangQuay: document.body.classList.contains('dang-quay'),
    nutAn: getComputedStyle(document.getElementById('nut')).display === 'none',
    dongHo: document.getElementById('dong-ho').textContent,
    auto: window.__dbg.AUTO.bat,
  }));
  console.log('3) sau khi bam Quay man hinh ->', JSON.stringify(a2));
  await page.screenshot({ path: path.join(OUT, 'auto-dang-quay.png') });

  // 4) dung quay
  await page.click('#nut-dung');
  await sleep(1500);
  const a3 = await page.evaluate(() => ({
    dangQuay: window.__quay.bat(),
    lopDangQuay: document.body.classList.contains('dang-quay'),
    video: window.__videoCuoi || null,
    auto: window.__dbg.AUTO.bat,
  }));
  console.log('4) sau khi bam Dung quay ->', JSON.stringify(a3));

  // 5) tat tu chay bang nut
  await page.click('#nut-auto');
  await sleep(600);
  const a4 = await page.evaluate(() => ({
    auto: window.__dbg.AUTO.bat, hash: location.hash,
    nutAn: getComputedStyle(document.getElementById('nut')).display === 'none',
  }));
  console.log('5) bam nut Tu chay ->', JSON.stringify(a4));

  console.log('\n== loi console (' + loi.length + ') ==');
  loi.slice(0, 15).forEach((l) => console.log('  ' + l));
  await browser.close();
})().catch((e) => { console.error('LOI:', e.message); process.exit(1); });
