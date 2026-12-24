/**
 * Xem nhieu anh PNG dat canh nhau (de kiem tra anh minh hoa / nhan vat).
 *   node tools/xem-anh.cjs <thu muc> <anh xuat> [ten ...]
 */
const fs = require('fs');
const path = require('path');
const PUPPETEER_PATH = process.env.PUPPETEER_PATH || 'D:/MCP GOOGLE/node_modules/puppeteer';
const puppeteer = require(PUPPETEER_PATH);
const ROOT = __dirname.replace(/[\\/]tools$/, '');

const [dir, out, ...names] = process.argv.slice(2);
if (!dir || !out) { console.error('Thieu tham so'); process.exit(1); }
const D = path.join(ROOT, dir);
const files = names.length ? names.map(n => n + '.png') : fs.readdirSync(D).filter(f => f.endsWith('.png'));

const cells = files.map(f => {
  const b64 = fs.readFileSync(path.join(D, f)).toString('base64');
  return `<figure><img src="data:image/png;base64,${b64}"><figcaption>${f}</figcaption></figure>`;
}).join('');

(async () => {
  const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1500, height: 900 });
  await page.setContent(`<html><body style="margin:0;background:#bbd7ee;font-family:Segoe UI,sans-serif">
    <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px;padding:10px">${cells}</div>
    <style>figure{margin:0;background:repeating-conic-gradient(#dde7f0 0% 25%,#fff 0% 50%) 50%/24px 24px;
      border-radius:8px;text-align:center;padding:6px}
      img{width:100%;height:250px;object-fit:contain}
      figcaption{font-size:12px;background:#fff;border-radius:4px;padding:2px 4px;display:inline-block}</style>
    </body></html>`);
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: path.join(ROOT, out), fullPage: true });
  console.log('OK -> ' + path.join(ROOT, out));
  await browser.close();
})().catch(e => { console.error('LOI:', e.message); process.exit(1); });
