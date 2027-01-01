/**
 * Kiem tra Van phong PhongH: 18 phong ban, 269 agent, giao viec, thue phong ban, hoat dong hook.
 *   node tools/check-phongh.cjs        (can server dang chay: node tools/serve.mjs)
 *   PHONGH_PORT=3422 node tools/check-phongh.cjs
 */
const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');
const PUPPETEER_PATH = process.env.PUPPETEER_PATH || 'D:/MCP GOOGLE/node_modules/puppeteer';
const puppeteer = require(PUPPETEER_PATH);
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'output');
const PORT = process.env.PHONGH_PORT || 3421;
const HOOK = path.join(ROOT, 'phongh-office', 'tools', 'hook-claude-code.mjs');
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

  // 1) toan canh + server cuc bo
  await page.waitForFunction(() => window.__phongh && window.__phongh.coServer, { timeout: 8000 }).catch(() => {});
  const a1 = await page.evaluate(() => ({
    phong: window.__phongh.PHONG.length,
    agent: window.__phongh.PHONG_BAN.reduce((s, p) => s + p.agents.length, 0),
    nhanVat: Object.keys(window.__phongh.C.nhan).length,
    thePhongBan: document.querySelectorAll('#ds-phong-ban .the-pb').length,
    tsAgent: document.getElementById('ts-agent').textContent,
    coServer: window.__phongh.coServer,
    chonPhong: document.getElementById('gv-phong').options.length,
  }));
  const linhVatDir = path.join(ROOT, 'phongh-office', 'linh_vat');
  a1.linhVat = fs.existsSync(linhVatDir) ? fs.readdirSync(linhVatDir).filter((x) => x.endsWith('.png')).length : 0;
  console.log('1) toan canh ->', JSON.stringify(a1));
  await page.screenshot({ path: path.join(OUT, 'phongh-toancanh.png') });

  // 2) bam phong ban dau tien (Academic, 6 agent) -> danh sach agent
  await page.click('#ds-phong-ban .the-pb');
  await sleep(900);
  const a2 = await page.evaluate(() => ({
    mo: document.getElementById('ho-so').classList.contains('hien'),
    ten: document.getElementById('hs-ten').textContent,
    the: document.querySelectorAll('#hs-than .agent-the').length,
    nutThue: !!document.querySelector('[data-thue-pb]'),
  }));
  console.log('2) mo phong ban ->', JSON.stringify(a2));
  await page.screenshot({ path: path.join(OUT, 'phongh-phongban.png') });

  // 3) bam mot agent -> chi tiet + tai file .md that tu GitHub
  await page.click('#hs-than .agent-the');
  await sleep(600);
  const a3 = await page.evaluate(() => ({
    ten: document.getElementById('hs-ten').textContent,
    coNutDoc: !!document.querySelector('[data-doc]'),
    coNutThue: !!document.querySelector('[data-thue-agent]'),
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
  await page.click('#o-tim', { clickCount: 3 });
  await page.keyboard.press('Backspace');

  // 6) GIAO VIEC: chon phong + agent, go viec, bam ➤ -> viec luu + toast co nut copy
  await page.evaluate(() => window.__phongh.chonPhong('design'));
  await sleep(300);
  await page.select('#gv-agent', 'design-ui-designer');
  await page.type('#gv-noi-dung', 'Thiết kế landing page bán khóa học');
  await page.click('#gv-gui');
  await sleep(1200);
  const a6 = await page.evaluate(() => ({
    viec: window.__phongh.viec.length,
    dau: window.__phongh.viec[0] && { id: window.__phongh.viec[0].id, pb: window.__phongh.viec[0].phongBan, agent: window.__phongh.viec[0].agent, noiDung: window.__phongh.viec[0].noiDung, tt: window.__phongh.viec[0].trangThai },
    coNutCopy: !!document.getElementById('tb-copy'),
    badge: document.getElementById('nv-dem').textContent,
    badgeAn: document.getElementById('nv-dem').classList.contains('an'),
  }));
  console.log('6) giao viec ->', JSON.stringify(a6));
  const nutCopy = await page.$('#tb-copy');
  if (nutCopy) await nutCopy.click();
  await sleep(500);

  // 7) bang VIEC DA GIAO
  await page.click('#nut-viec');
  await sleep(800);
  const a7 = await page.evaluate(() => ({
    hien: document.getElementById('viec').classList.contains('hien'),
    the: document.querySelectorAll('#vc-than .vc-the').length,
    phu: document.getElementById('vc-phu').textContent,
  }));
  console.log('7) hang doi viec ->', JSON.stringify(a7));
  await page.screenshot({ path: path.join(OUT, 'phongh-viec.png') });
  await page.click('#vc-dong');

  // 8) THUE PHONG BAN: chon Healthcare (3 agent) -> bam nut thue -> co agent trong daThue
  await page.evaluate(() => window.__phongh.moPhong('healthcare'));
  await sleep(500);
  await page.click('[data-thue-pb]');
  await page.waitForFunction(() => window.__phongh.daThue.includes('healthcare-clinical-trial-specialist') || window.__phongh.daThue.length > 0, { timeout: 30000 });
  await sleep(500);
  const a8 = await page.evaluate(() => ({
    daThue: window.__phongh.daThue,
    nutSau: (document.querySelector('[data-thue-pb]') || {}).textContent,
  }));
  console.log('8) thue phong ban ->', JSON.stringify(a8));
  await page.screenshot({ path: path.join(OUT, 'phongh-thue.png') });

  // 9) HOAT DONG THAT: hook Claude Code ghi 1 su kien -> trang hien trong HOAT DONG TRUC TIEP
  const ev = JSON.stringify({ hook_event_name: 'PreToolUse', tool_name: 'Write', tool_input: { file_path: 'D:/MCP GOOGLE/design/landing.html' }, agent_type: 'design-ui-designer' });
  execFileSync(process.execPath, [HOOK], { input: ev });
  await sleep(4500);
  const a9 = await page.evaluate(() => ({
    hien: document.getElementById('hd-nho').classList.contains('hien'),
    dong: document.querySelectorAll('#hd-ds .hd').length,
    dau: (document.querySelector('#hd-ds .hd') || {}).textContent,
  }));
  console.log('9) hoat dong hook ->', JSON.stringify(a9));

  // 10) DICH VU & DON HANG: mo bang, giao goi, ghi don, chuyen trang thai, tong doanh thu
  const viecTruoc = await page.evaluate(() => window.__phongh.viec.length);
  await page.click('#nut-dichvu');
  await sleep(700);
  const a10 = await page.evaluate(() => ({
    hien: document.getElementById('dich-vu').classList.contains('hien'),
    goi: document.querySelectorAll('#dv-than .goi-the').length,
    tips: !!document.querySelector('#dv-than .goi-tips'),
  }));
  console.log('10) mo dich vu ->', JSON.stringify(a10));
  await page.click('[data-gui-goi="landing-page"]');
  await sleep(1200);
  const a11 = await page.evaluate(() => ({
    viec: window.__phongh.viec.length,
    dau: window.__phongh.viec[0] && window.__phongh.viec[0].noiDung.slice(0, 70),
    nutCopy: !!document.getElementById('tb-copy'),
  }));
  console.log('11) giao goi landing-page ->', JSON.stringify(a11), 'truoc:', viecTruoc);
  await page.evaluate(() => document.querySelector('.da-hop.rong').scrollTo(0, 99999));
  await page.type('#don-khach', 'Khách thử nghiệm');
  await page.type('#don-gia', '5000000');
  await page.select('#don-tt', 'bao-gia');
  await page.click('[data-luu-don]');
  await sleep(900);
  let a12 = await page.evaluate(() => ({
    don: window.__phongh.don.length,
    dau: window.__phongh.don[0] && { khach: window.__phongh.don[0].khach, gia: window.__phongh.don[0].gia, tt: window.__phongh.don[0].trangThai },
    tong: window.__phongh.tongDon,
  }));
  console.log('12) luu don ->', JSON.stringify(a12));
  for (let i = 0; i < 2; i++) {
    const nut = await page.$('[data-don-tiep]');
    if (nut) { await nut.click(); await sleep(800); }
  }
  const a13 = await page.evaluate(() => ({ tong: window.__phongh.tongDon, tt: window.__phongh.don[0] && window.__phongh.don[0].trangThai }));
  console.log('13) don -> da thu ->', JSON.stringify(a13));
  await page.evaluate(() => document.querySelector('.da-hop.rong').scrollTo(0, 0));
  await page.screenshot({ path: path.join(OUT, 'phongh-dichvu.png') });
  await page.click('#dv-dong');

  // 14) copy tat ca viec cho + so lieu header
  await page.click('#nut-viec'); await sleep(700);
  const a14 = await page.evaluate(() => ({
    nutTatCa: !!document.querySelector('[data-copy-het]'),
    phu: document.getElementById('vc-phu').textContent,
    tsViec: document.getElementById('ts-viec').textContent,
    tsThu: document.getElementById('ts-thu').textContent,
  }));
  console.log('14) copy tat ca + header ->', JSON.stringify(a14));
  const nutHet = await page.$('[data-copy-het]'); if (nutHet) { await nutHet.click(); await sleep(400); }
  await page.click('#vc-dong');

  // 15) giao nhanh tu ho so agent
  await page.click('#ds-phong-ban .the-pb'); await sleep(600);
  await page.click('#hs-than .agent-the'); await sleep(500);
  const slug = await page.evaluate(() => (document.querySelector('[data-giao-agent]') || {}).dataset && document.querySelector('[data-giao-agent]').dataset.giaoAgent);
  await page.click('[data-giao-agent]'); await sleep(500);
  const a15 = await page.evaluate(() => ({
    hoSoDong: !document.getElementById('ho-so').classList.contains('hien'),
    gvAgent: document.getElementById('gv-agent').value,
    gvPhong: document.getElementById('gv-phong').value,
  }));
  console.log('15) giao nhanh tu agent ->', JSON.stringify({ slug, ...a15 }));

  // 16) dong bo GitHub: nut trang thai o ban local + gia lap GitHub Pages (chan /api/ -> chi doc du-lieu-trang-thai.json)
  const a16 = await page.evaluate(() => ({
    nut: document.getElementById('nut-dongbo').textContent,
    dongBo: window.__phongh.dongBo && window.__phongh.dongBo.ok,
  }));
  const p2 = await browser.newPage();
  await p2.setViewport({ width: 1440, height: 900 });
  await p2.setRequestInterception(true);
  p2.on('request', (r) => { if (r.url().includes('/phongh-office/api/')) r.abort(); else r.continue(); });
  const loi2 = [];
  p2.on('pageerror', (e) => loi2.push('[pageerror] ' + e.message));
  await p2.goto(`http://localhost:${PORT}/phongh-office/`, { waitUntil: 'networkidle2', timeout: 60000 });
  await sleep(2500);
  const stPath = path.join(ROOT, 'phongh-office', 'du-lieu-trang-thai.json');
  const st = fs.existsSync(stPath) ? JSON.parse(fs.readFileSync(stPath, 'utf8')) : { viec: [], don: [], tong: {} };
  const a16b = await p2.evaluate(() => ({
    coServer: window.__phongh.coServer,
    viec: window.__phongh.viec.length,
    don: window.__phongh.don.length,
    daThu: window.__phongh.tongDon.daThu,
    nut: document.getElementById('nut-dongbo').textContent,
    nutTat: document.getElementById('nut-dongbo').disabled,
    tsThu: document.getElementById('ts-thu').textContent,
  }));
  await p2.click('#nut-viec'); await sleep(400);
  const a16c = await p2.evaluate(() => ({
    the: document.querySelectorAll('#vc-than .vc-the').length,
    nutCopy: document.querySelectorAll('[data-copy-viec],[data-copy-het]').length,
  }));
  await p2.click('#vc-dong');
  await p2.click('#nut-dichvu'); await sleep(400);
  const a16d = await p2.evaluate(() => ({
    donDong: document.querySelectorAll('#dv-than .don-dong').length,
    coForm: !!document.getElementById('don-khach'),
    coNutTiep: document.querySelectorAll('[data-don-tiep]').length,
  }));
  await p2.close();
  console.log('16) dong bo + Pages chi xem ->', JSON.stringify({ ...a16, pages: { ...a16b, ...a16c, ...a16d }, stateViec: (st.viec || []).length, stateDon: (st.don || []).length, loi2: loi2.length }));

  // 17) phien Claude Code + token hom nay: gia lap hook Notification + token tu transcript
  const fTmp = path.join(OUT, 'tmp-kiemtra-transcript.jsonl');
  const ts = new Date().toISOString();
  const ms1 = { type: 'assistant', timestamp: ts, message: { id: 'kt_msg_1', model: 'Test-Model', usage: { input_tokens: 100, output_tokens: 50, cache_read_input_tokens: 200, cache_creation_input_tokens: 10 } } };
  const ms2 = { type: 'assistant', timestamp: ts, message: { id: 'kt_msg_2', model: 'Test-Model', usage: { input_tokens: 30, output_tokens: 20, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 } } };
  fs.writeFileSync(fTmp, [JSON.stringify(ms1), JSON.stringify(ms1), JSON.stringify(ms2)].join('\n') + '\n');
  const nen = { session_id: 'kiemtra-phien-1', cwd: 'D:/MCP GOOGLE/demo-kiemtra', model: 'Test-Model', transcript_path: fTmp };
  execFileSync(process.execPath, [HOOK], { input: JSON.stringify({ ...nen, hook_event_name: 'PreToolUse', tool_name: 'Bash', tool_input: { command: 'ls' }, context_window: { context_window_size: 200000 } }) });
  execFileSync(process.execPath, [HOOK], { input: JSON.stringify({ ...nen, hook_event_name: 'Notification', message: 'Claude needs your permission to use Bash' }) });
  await sleep(3200);
  let a17 = await page.evaluate(() => {
    const p = (window.__phongh.phien || []).find((x) => x.cwd === 'demo-kiemtra');
    return { phien: p && { trangThai: p.trangThai, model: p.model, context: p.context, contextMax: p.contextMax }, chip: document.getElementById('cb-duyet').className, chipText: document.getElementById('cb-duyet').textContent, dungLuong: window.__phongh.dungLuong && window.__phongh.dungLuong.tong };
  });
  await page.click('#cb-duyet'); await sleep(500);
  const a17b = await page.evaluate(() => ({
    hop: !!document.querySelector('#vc-than .phien-hop'),
    dong: document.querySelectorAll('#vc-than .phien-dong').length,
    dl: (document.querySelector('#vc-than .dl-tong') || {}).textContent || '',
  }));
  await page.click('#vc-dong');
  const stDl = JSON.parse(fs.readFileSync(path.join(ROOT, 'phongh-office', 'du-lieu', 'dung-luong.json'), 'utf8'));
  const tp = stDl.phien['kiemtra-phien-1'] || {};
  console.log('17) phien + token ->', JSON.stringify({ ...a17, ...a17b, tokenPhien: { luot: tp.luot, vao: tp.vao, ra: tp.ra, cacheDoc: tp.cacheDoc, cacheTao: tp.cacheTao } }));
  try { fs.unlinkSync(fTmp); } catch {}

  // 18) kho ma (git) + chat voi agent (mock API) + am thanh
  await page.click('#nut-viec'); await sleep(1000);
  const a18 = await page.evaluate(() => {
    const g = document.querySelector('#vc-than .git-hop');
    const dl = (document.querySelector('#vc-than .dl-tong') || {}).textContent || '';
    const truoc = window.__phongh.amThanh;
    document.getElementById('nut-amthanh').click();
    const sau = window.__phongh.amThanh;
    document.getElementById('nut-amthanh').click();
    return { gitHop: !!g, gitDong: g ? g.querySelector('.dong').textContent.slice(0, 80) : '', coGia: /\$/.test(dl), amTruoc: truoc, amSau: sau };
  });
  await page.click('#vc-dong');
  const mockChat = (req) => {
    if (req.url().includes('/phongh-office/api/chat')) return req.respond({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, traLoi: 'Xin chào! (mock thử)', model: 'Test-Model' }) });
    req.continue();
  };
  await page.setRequestInterception(true);
  page.on('request', mockChat);
  await page.evaluate(() => window.__phongh.moAgent('design', 'design-ui-designer'));
  await sleep(400);
  const a18b = await page.evaluate(() => ({ coChat: !!document.getElementById('chat-o'), coNut: !!document.querySelector('[data-chat-gui]') }));
  await page.type('#chat-o', 'Xin chao');
  await page.click('[data-chat-gui]');
  await sleep(900);
  const a18c = await page.evaluate(() => ({
    tin: [...document.querySelectorAll('#hs-chat .chat-tin')].map((x) => x.className.replace('chat-tin ', '') + ':' + x.textContent.slice(0, 30)),
    ghi: (document.querySelector('#hs-chat .chat-ghi') || {}).textContent || '',
  }));
  page.off('request', mockChat);
  await page.setRequestInterception(false);
  console.log('18) git + chat + am thanh ->', JSON.stringify({ ...a18, ...a18b, ...a18c }));

  // 19) toi uu: loc viec, mau viec nhanh, xuat bao cao, chup anh, phim tat
  await page.click('#hs-dong'); await sleep(400);
  await page.click('#nut-viec'); await sleep(700);
  const a19 = await page.evaluate(() => ({ loc: document.querySelectorAll('#vc-than [data-loc-viec]').length, tongThe: document.querySelectorAll('#vc-than .vc-the').length }));
  await page.click('[data-loc-viec="xong"]'); await sleep(350);
  const a19b = await page.evaluate(() => ({ theXong: document.querySelectorAll('#vc-than .vc-the').length }));
  await page.click('[data-loc-viec="cho"]'); await sleep(300);
  const a19c = await page.evaluate(() => ({ theCho: document.querySelectorAll('#vc-than .vc-the').length }));
  await page.evaluate(() => {
    window.__blobText = null;
    const g = URL.createObjectURL;
    URL.createObjectURL = (b) => { b.text().then((t) => { window.__blobText = t; }); return g.call(URL, b); };
    document.getElementById('vc-xuat').click();
  });
  await sleep(700);
  const a19d = await page.evaluate(() => ({ baoCao: (window.__blobText || '').slice(0, 40), coBang: (window.__blobText || '').includes('| Trạng thái |') }));
  await page.keyboard.press('Escape'); await sleep(300);
  const a19e = await page.evaluate(() => ({ dongEsc: !document.getElementById('viec').classList.contains('hien') }));
  await page.click('#gv-mau'); await sleep(300);
  const a19f0 = await page.evaluate(() => document.getElementById('mau-viec').classList.contains('hien'));
  await page.click('#mau-viec [data-mau="0"]'); await sleep(300);
  const a19f = await page.evaluate(() => ({ an: !document.getElementById('mau-viec').classList.contains('hien'), phong: document.getElementById('gv-phong').value, noi: document.getElementById('gv-noi-dung').value.slice(0, 26), agentOpts: document.getElementById('gv-agent').options.length }));
  await page.click('#nut-anh'); await sleep(700);
  const a19g = await page.evaluate(() => { try { window.__phongh.C.renderer.render(window.__phongh.C.scene, window.__phongh.C.cam); return { anhDai: window.__phongh.C.renderer.domElement.toDataURL('image/png').length }; } catch (e) { return { anhLoi: e.message }; } });
  await page.evaluate(() => { document.activeElement && document.activeElement.blur(); });
  await page.keyboard.press('/'); await sleep(300);
  const a19h = await page.evaluate(() => ({ focus: document.activeElement && document.activeElement.id }));
  console.log('19) toi uu ->', JSON.stringify({ ...a19, ...a19b, ...a19c, ...a19d, ...a19e, mauMo: a19f0, ...a19f, ...a19g, ...a19h }));

  // 20) chuyen doi mo hinh 3D <-> bang so lieu
  await page.click('#nut-cd-bang'); await sleep(800);
  const a20 = await page.evaluate(() => {
    const b = document.getElementById('bang-so-lieu');
    const bang = [...b.querySelectorAll('table.bsl-bang')];
    const dong = (i) => bang[i].querySelectorAll('tbody tr').length;
    return {
      cheDo: window.__phongh.cheDo, body: document.body.classList.contains('che-do-bang'), hien: b.classList.contains('hien'),
      canvasAn: getComputedStyle(document.getElementById('canh-3d')).display === 'none',
      nut: document.getElementById('nut-cd-bang').textContent,
      kpi: b.querySelectorAll('.bsl-kpi .bsl-the').length, bang: bang.length,
      pb: dong(0), viec: dong(1), don: dong(2),
      luu: localStorage.getItem('phongh-che-do'),
    };
  });
  await page.click('#nut-cd-bang'); await sleep(500);
  const a20b = await page.evaluate(() => ({ cheDo: window.__phongh.cheDo, body: document.body.classList.contains('che-do-bang'), hien: document.getElementById('bang-so-lieu').classList.contains('hien'), nut: document.getElementById('nut-cd-bang').textContent, canvasHien: getComputedStyle(document.getElementById('canh-3d')).display !== 'none' }));
  console.log('20) 3D <-> bang so lieu ->', JSON.stringify({ ...a20, ...a20b }));

  // 21) bang so lieu toi uu: canh bao, tim kiem, sap xep, tong chan bang, CSV
  await page.click('#nut-cd-bang'); await sleep(700);
  const a21 = await page.evaluate(() => ({
    cb: document.querySelectorAll('#bsl-canhbao .bsl-cb').length,
    oTim: !!document.getElementById('bsl-tim'), tai: !!document.getElementById('bsl-tai'),
    csv: document.querySelectorAll('#bsl-than [data-csv]').length,
    foot: document.querySelectorAll('#bsl-than tfoot tr').length,
    soCot: document.querySelectorAll('#bsl-than th[data-sx]').length,
  }));
  await page.click('#bsl-tim'); await page.type('#bsl-tim', 'Khách thử nghiệm'); await sleep(500);
  const a21b = await page.evaluate(() => ({
    donLoc: document.querySelectorAll('#bsl-than table[data-bang="don"] tbody tr').length,
    donDau: (document.querySelector('#bsl-than table[data-bang="don"] tbody tr td.ten') || {}).textContent || '',
    pbLoc: document.querySelector('#bsl-than table[data-bang="pb"] tbody').textContent.trim().slice(0, 20),
  }));
  await page.evaluate(() => { const i = document.getElementById('bsl-tim'); i.value = ''; i.dispatchEvent(new Event('input', { bubbles: true })); });
  await sleep(400);
  await page.click('#bsl-than th[data-sx="pb:agent"]'); await sleep(400);
  const a21c = await page.evaluate(() => ({
    dau1: document.querySelector('#bsl-than table[data-bang="pb"] tbody tr td .ten').textContent,
    mui1: document.querySelector('#bsl-than th[data-sx="pb:agent"]').textContent,
  }));
  await page.click('#bsl-than th[data-sx="pb:agent"]'); await sleep(400);
  const a21d = await page.evaluate(() => ({
    dau2: document.querySelector('#bsl-than table[data-bang="pb"] tbody tr td .ten').textContent,
    mui2: document.querySelector('#bsl-than th[data-sx="pb:agent"]').textContent,
  }));
  await page.evaluate(() => {
    window.__csvText = null;
    const g = URL.createObjectURL;
    URL.createObjectURL = (b) => { b.text().then((t) => { window.__csvText = t; }); return g.call(URL, b); };
    document.querySelector('#bsl-than [data-csv="don"]').click();
  });
  await sleep(600);
  const a21e = await page.evaluate(() => ({ csvDau: (window.__csvText || '').slice(0, 60).replace(/\uFEFF/g, 'BOM:') }));
  await page.click('#nut-cd-bang'); await sleep(400);
  console.log('21) bang so lieu toi uu ->', JSON.stringify({ ...a21, ...a21b, ...a21c, ...a21d, ...a21e }));

  // 22) xem tep agent dang lam + han muc MiniMax + goi y git
  const fTep = path.join(OUT, 'tmp-tep-kiemtra.txt');
  fs.writeFileSync(fTep, 'noi dung tep kiem tra PhongH\n', 'utf8');
  execFileSync(process.execPath, [HOOK], { input: JSON.stringify({ hook_event_name: 'PreToolUse', tool_name: 'Write', tool_input: { file_path: fTep }, agent_type: 'design-ui-designer' }) });
  await page.click('#nut-viec'); await sleep(4500);
  const a22 = await page.evaluate(() => ({
    coLinkTep: [...document.querySelectorAll('#vc-than [data-tep], #hd-ds [data-tep]')].some((x) => x.dataset.tep.includes('tmp-tep-kiemtra.txt')),
    hanMuc: window.__phongh.hanMuc && window.__phongh.hanMuc.ok ? window.__phongh.hanMuc.phanTram5h : null,
    goiY: !!document.querySelector('#vc-than .git-hop') && document.querySelector('#vc-than .git-hop').textContent.includes('Gợi ý:'),
    hud: document.getElementById('hud-hanmuc').classList.contains('hien'),
    hudText: document.getElementById('hud-hanmuc').textContent.replace(/\s+/g, ' ').trim().slice(0, 50),
    hudTitle: document.getElementById('hud-hanmuc').title.slice(0, 50),
    hudKhongBiChe: (() => {
      const a = document.getElementById('hud-hanmuc').getBoundingClientRect();
      return ['kho-mo', 'ph-bc212'].every((id) => {
        const e = document.getElementById(id); if (!e) return true;
        const r = e.getBoundingClientRect(); if (!r.width || !r.height) return true;
        return a.right <= r.left || a.left >= r.right || a.bottom <= r.top || a.top >= r.bottom;
      });
    })(),
  }));
  await page.evaluate(() => { const b = [...document.querySelectorAll('[data-tep]')].find((x) => x.dataset.tep.includes('tmp-tep-kiemtra.txt')); if (b) b.click(); });
  await sleep(900);
  const a22b = await page.evaluate(() => ({
    mo: document.getElementById('xem-tep').classList.contains('hien'),
    ten: document.getElementById('xt-ten').textContent,
    noiDung: (document.getElementById('xt-than').textContent || '').slice(0, 40),
  }));
  await page.click('#xt-dong'); await sleep(300);
  const a22c = await page.evaluate(() => ({ dong: !document.getElementById('xem-tep').classList.contains('hien') }));
  await page.click('#vc-dong'); await sleep(200);
  await page.click('#nut-cd-bang'); await sleep(500);
  const a22hud = await page.evaluate(() => ({ hudAnBang: getComputedStyle(document.getElementById('hud-hanmuc')).display === 'none' }));
  await page.click('#nut-cd-bang'); await sleep(300);
  const rNgoai = await fetch('http://localhost:' + PORT + '/phongh-office/api/tep?duong=' + encodeURIComponent('C:\\Windows\\win.ini'));
  const rHm = await fetch('http://localhost:' + PORT + '/phongh-office/api/han-muc').then((r) => r.json());
  const a22d = { ngoaiGoc: rNgoai.status, hanMucApi: rHm.ok && rHm.hanMuc && rHm.hanMuc.ok ? rHm.hanMuc.phanTram5h : null };
  try { fs.unlinkSync(fTep); } catch {}
  console.log('22) xem tep + han muc + goi y git ->', JSON.stringify({ ...a22, ...a22b, ...a22c, ...a22d, ...a22hud }));

  console.log('\n== loi console (' + loi.length + ') ==');
  loi.slice(0, 15).forEach((l) => console.log('  ' + l));
  await browser.close();
})().catch((e) => { console.error('LOI:', e.message, '\n', e.stack || ''); process.exit(1); });
