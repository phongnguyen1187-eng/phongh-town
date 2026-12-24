/**
 * Xoa nen cyan + can bang mau + chuan hoa khung cho 7 sprite.
 *   node tools/xoa-nen.cjs [ten ...]      (bo trong = lam tat ca)
 *
 * KHONG can Python, KHONG can rembg — dung Puppeteer + canvas (Puppeteer da
 * co san trong D:\MCP GOOGLE\node_modules).
 *
 * Cach xoa nen: flood-fill tu vien anh. Chi xoa pixel co hue 165-215 (xanh lam)
 * VA lien thong voi vien -> may hong tren mat, khan burgundy deu duoc giu nguyen.
 */
const fs = require('fs');
const path = require('path');

const PUPPETEER_PATH = process.env.PUPPETEER_PATH || 'D:/MCP GOOGLE/node_modules/puppeteer';
const puppeteer = require(PUPPETEER_PATH);

const ROOT = __dirname.replace(/[\\/]tools$/, '');
const NAMES = ['nghien-cuu', 'viet-bai', 'kiem-duyet', 'dang-facebook', 'do-so-lieu', 'tra-loi-comment', 'cho-trai-cay'];

/* Tham so tuy chon:
     --src=<thu muc nguon>   --dest=<thu muc dich>
     --names=a,b,c           --tile=0.72   --no-balance            */
const ARG = {};
process.argv.slice(2).forEach(a => {
  const m = a.match(/^--([^=]+)(?:=(.*))?$/);
  if (m) ARG[m[1]] = m[2] === undefined ? true : m[2];
});
const ten = process.argv.slice(2).filter(a => !a.startsWith('--'));
const SRC = path.join(ROOT, ARG.src || 'linh_vat_goc');
const DEST = path.join(ROOT, ARG.dest || 'linh_vat_moi');
const JOBS = ten.length ? ten : (ARG.names ? ARG.names.split(',') : NAMES);
const TILE = parseFloat(ARG.tile || '0.72');
const CAN_BANG = !ARG['no-balance'];

const WORK = `
window.__pipe = function (dataUrl) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const W = img.width, H = img.height;
      const c0 = document.createElement('canvas'); c0.width = W; c0.height = H;
      const x0 = c0.getContext('2d'); x0.drawImage(img, 0, 0);
      const id = x0.getImageData(0, 0, W, H);
      const d = id.data;

      const hsl = (r, g, b) => {
        r/=255; g/=255; b/=255;
        const mx = Math.max(r,g,b), mn = Math.min(r,g,b), dd = mx-mn;
        let h=0, s=0; const l=(mx+mn)/2;
        if (dd) { s = l>0.5 ? dd/(2-mx-mn) : dd/(mx+mn);
          if (mx===r) h=((g-b)/dd+(g<b?6:0)); else if (mx===g) h=(b-r)/dd+2; else h=(r-g)/dd+4;
          h*=60; }
        return [h,s,l];
      };
      const isCyan = (r,g,b) => { const [h,s,l]=hsl(r,g,b); return h>=165&&h<=215&&s>=0.10&&l>=0.20; };

      // 1) flood fill nen tu vien
      const cand = new Uint8Array(W*H), bg = new Uint8Array(W*H);
      for (let i=0,p=0;i<d.length;i+=4,p++) cand[p] = isCyan(d[i],d[i+1],d[i+2])?1:0;
      const q = new Int32Array(W*H); let head=0, tail=0;
      const push = p => { if(!bg[p]&&cand[p]){ bg[p]=1; q[tail++]=p; } };
      for(let x=0;x<W;x++){ push(x); push((H-1)*W+x); }
      for(let y=0;y<H;y++){ push(y*W); push(y*W+W-1); }
      while(head<tail){ const p=q[head++], x=p%W, y=(p-x)/W;
        if(x>0)push(p-1); if(x<W-1)push(p+1); if(y>0)push(p-W); if(y<H-1)push(p+W); }

      // 2) de-fringe: pixel sat nen -> tron ve mau nen trung binh
      for(let y=0;y<H;y++) for(let x=0;x<W;x++){
        const p=y*W+x; if(bg[p]) continue;
        let nb=0,sr=0,sg=0,sb=0;
        for(let dy=-1;dy<=1;dy++) for(let dx=-1;dx<=1;dx++){
          const nx=x+dx, ny=y+dy; if(nx<0||ny<0||nx>=W||ny>=H) continue;
          const q2=ny*W+nx; if(bg[q2]){ nb++; sr+=d[q2*4]; sg+=d[q2*4+1]; sb+=d[q2*4+2]; }
        }
        if(nb>0){ const i=p*4;
          d[i]=Math.round(d[i]*0.3+(sr/nb)*0.7);
          d[i+1]=Math.round(d[i+1]*0.3+(sg/nb)*0.7);
          d[i+2]=Math.round(d[i+2]*0.3+(sb/nb)*0.7); }
      }
      for(let p=0,i=3;i<d.length;i+=4,p++) if(bg[p]) d[i]=0;

      // 3) can bang mau: do lech tren pixel "kem" roi trung hoa
      const CAN_BANG = ${CAN_BANG};
      const gs=[], bs=[];
      for(let p=0,i=0;p<W*H;p++,i+=4){
        if(d[i+3]<200) continue;
        const r=d[i],g=d[i+1],b=d[i+2];
        const [h,s,l]=hsl(r,g,b);
        if(l>0.62 && s<0.34){ gs.push(g-r); bs.push(b-r); }
      }
      const med = a => { if(!a.length) return 0; a.sort((x,y)=>x-y); return a[a.length>>1]; };
      const dg = gs.length ? (-4 - med(gs)) : 0;
      const db = bs.length ? (-22 - med(bs)) : 0;
      if (CAN_BANG && gs.length) for(let p=0,i=0;p<W*H;p++,i+=4){
        if(d[i+3]===0) continue;
        d[i+1]=Math.max(0,Math.min(255,d[i+1]+dg));
        d[i+2]=Math.max(0,Math.min(255,d[i+2]+db));
      }

      // 4) PHAI ghi d ve canvas truoc khi tinh bbox
      x0.putImageData(id, 0, 0);
      const d2 = x0.getImageData(0,0,W,H).data;
      let minX=W,minY=H,maxX=-1,maxY=-1;
      for(let y=0;y<H;y++) for(let x=0;x<W;x++){
        if(d2[(y*W+x)*4+3]>8){ if(x<minX)minX=x; if(x>maxX)maxX=x; if(y<minY)minY=y; if(y>maxY)maxY=y; }
      }
      if(maxX<0){ resolve(null); return; }
      const bw=maxX-minX+1, bh=maxY-minY+1, OUT=1024, TARGET=${TILE}*OUT;
      const sc=Math.min(TARGET/bw,TARGET/bh), w=Math.round(bw*sc), h=Math.round(bh*sc);
      const c=document.createElement('canvas'); c.width=OUT; c.height=OUT;
      const ctx=c.getContext('2d'); ctx.imageSmoothingQuality='high';
      ctx.drawImage(c0, minX,minY,bw,bh, (OUT-w)/2,(OUT-h)/2, w,h);
      resolve(c.toDataURL('image/png'));
    };
    img.src = dataUrl;
  });
};
`;

(async () => {
  const jobs = JOBS;
  fs.mkdirSync(DEST, { recursive: true });
  const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const page = await browser.newPage();
  await page.setContent('<html><body></body></html>');
  await page.evaluate(WORK);
  for (const j of jobs) {
    const src = path.join(SRC, j + '.jpg');
    if (!fs.existsSync(src)) { console.log(`  ${j}: thieu ${path.relative(ROOT, src)}`); continue; }
    const dataUrl = 'data:image/jpeg;base64,' + fs.readFileSync(src).toString('base64');
    const out = await page.evaluate(async (u) => await window.__pipe(u), dataUrl);
    if (!out) { console.log(`  ${j}: that bai`); continue; }
    fs.writeFileSync(path.join(DEST, j + '.png'), Buffer.from(out.split(',')[1], 'base64'));
    console.log(`  ${j}.png  OK`);
  }
  await browser.close();
})();
