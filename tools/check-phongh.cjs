/**
 * Kiem tra Van phong PhongH (18 phong ban, 269 agent tu repo agency-agents).
 *   node tools/check-phongh.cjs        (can server dang chay: node tools/serve.mjs)
 */
const path = require('path');
const PUPPETEER_PATH = process.env.PUPPETEER_PATH || 'D:/MCP GOOGLE/node_modules/puppeteer';
const puppeteer = require(PUPPETEER_PATH);
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'output');
const PORT = process.env.PHONGH_PORT || 3421;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--enable-webgl', '--ignore-gpu-blocklist',
      '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-gpu-sandbox'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  const loi = [];
  page.on('pageerror', (e) => loi.push('[pageerror] ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') loi.push('[error] ' + m.text()); });

  await page.goto(`http://localhost:${PORT}/phongh-office/`, { waitUntil: 'networkidle2', timeout: 60000 });
  await sleep(3000);

  // 1) toan canh
  const a1 = await page.evaluate(() => ({
    phong: window.__phongh.PHONG.length,
    agent: window.__phongh.PHONG_BAN.reduce((s, p) => s + p.agents.length, 0),
    nhanVat: Object.keys(window.__phongh.C.nhan).length,
    thePhongBan: document.querySelectorAll('#ds-phong-ban .the-pb').length,
    tsAgent: document.getElementById('ts-agent').textContent,
  }));
  console.log('1) toan canh ->', JSON.stringify(a1));
  await page.screenshot({ path: path.join(OUT, 'phongh-toancanh.png') });

  // 2) bam phong ban dau tien (Academic, 6 agent) -> danh sach agent
  await page.click('#ds-phong-ban .the-pb');
  await sleep(900);
  const a2 = await page.evaluate(() => ({
    mo: document.getElementById('ho-so').classList.contains('hien'),
    ten: document.getElementById('hs-ten').textContent,
    the: document.querySelectorAll('#hs-than .agent-the').length,
  }));
  console.log('2) mo phong ban ->', JSON.stringify(a2));
  await page.screenshot({ path: path.join(OUT, 'phongh-phongban.png') });

  // 3) bam mot agent -> chi tiet + tai file .md that tu GitHub
  await page.click('#hs-than .agent-the');
  await sleep(600);
  const a3 = await page.evaluate(() => ({
    ten: document.getElementById('hs-ten').textContent,
    coNutDoc: !!document.querySelector('[data-doc]'),
  }));
  console.log('3) mo agent ->', JSON.stringify(a3));
  await page.click('[data-doc]');
  await page.waitForSelector('#hs-file .da-noi-dung', { timeout: 15000 });
  const a4 = await page.evaluate(() => ({
    dai: document.querySelector('#hs-file .da-noi-dung').textContent.length,
    dau: document.querySelector('#hs-file .da-noi-dung').textContent.slice(0, 40).replace(/\n/g, ' '),
  }));
  console.log('4) doc file .md ->', JSON.stringify(a4));
  await page.screenshot({ path: path.join(OUT, 'phongh-agent.png') });
  await page.click('#hs-dong');

  // 5) tim kiem
  await page.click('#o-tim');
  await page.type('#o-tim', 'tiktok');
  await sleep(400);
  const a5 = await page.evaluate(() => ({
    ketQua: document.querySelectorAll('#ds-phong-ban .the-pb').length,
    dem: document.getElementById('pb-dem').textContent,
  }));
  console.log('5) tim "tiktok" ->', JSON.stringify(a5));

  console.log('\n== loi console (' + loi.length + ') ==');
  loi.slice(0, 15).forEach((l) => console.log('  ' + l));
  await browser.close();
})().catch((e) => { console.error('LOI:', e.message); process.exit(1); });
