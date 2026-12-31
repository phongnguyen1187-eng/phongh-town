import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { $, esc, layPhong } from './cau-hinh.js';

const group = d => /^(RG-)?EG/i.test(d.model) ? 'Gateway' : /^(RG-)?ES/i.test(d.model) ? 'Switch' : /^(RG-)?R?AP/i.test(d.model) ? 'AP' : 'Khác';
const label = d => d.trangThai === 'offline' ? 'Ngoại tuyến' : d.trangThai === 'online' ? 'Trực tuyến' : 'Chưa rõ';
const color = d => d.trangThai === 'offline' ? '#ff7181' : d.trangThai === 'online' ? '#51e5ad' : '#b2bed1';
const fmt = n => Number.isFinite(n) ? n : '—';
const clock = t => Number.isFinite(Date.parse(t)) ? new Date(t).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'}) : 'Không rõ thời gian';

function sign(text, width, height, ink='#65ebff') {
  const c=document.createElement('canvas'); c.width=384; c.height=96;
  const x=c.getContext('2d');
  x.fillStyle='#0b2033'; x.strokeStyle=ink; x.lineWidth=5;
  x.beginPath(); x.roundRect(4,4,376,88,20); x.fill(); x.stroke();
  x.fillStyle=ink; x.textAlign='center'; x.font='bold 51px system-ui'; x.fillText(text,192,66,350);
  const map=new T.CanvasTexture(c); map.colorSpace=T.SRGBColorSpace;
  const s=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthTest:false,depthWrite:false}));
  s.scale.set(width,height,1); s.renderOrder=30;
  return s;
}

export function ganKho(C, moQuyTrinh) {
  if (!['localhost','127.0.0.1','[::1]'].includes(location.hostname)) return;
  document.body.insertAdjacentHTML('beforeend',`
    <button id="kho-mo" aria-haspopup="dialog">◈ Kho 19MCT</button>
    <dialog id="kho" aria-labelledby="kho-title">
      <header><div><strong id="kho-title">Kho 19MCT · Chi nhánh 2</strong><div id="kho-luc" role="status"></div></div>
      <button id="kho-doc">Đọc lại</button><button id="kho-dong" aria-label="Đóng">✕</button></header>
      <div id="kho-body">
        <section><div id="kho-kpi"></div>
          <div id="kho-map" aria-label="Mô hình thiết bị mạng 3D"></div>
          <div class="kho-hint"><button id="kho-reset">Đặt lại góc</button> Kéo để xoay · Cuộn để phóng to · Chọn thiết bị</div>
          <small>Sơ đồ theo nhóm thiết bị, không biểu diễn vị trí lắp đặt hoặc dây nối thực tế.</small>
        </section>
        <section><div id="kho-info" aria-live="polite"></div>
          <button id="kho-task">Soạn việc cho kỹ sư mạng →</button>
          <div class="kho-filter"><input type="search" id="kho-tim" placeholder="Tên, model, IP…" aria-label="Tìm thiết bị">
          <select id="kho-loc" aria-label="Lọc thiết bị"><option value="">Tất cả</option><option value="offline">Ngoại tuyến</option><option>Switch</option><option>AP</option><option>Gateway</option></select></div>
          <div id="kho-list"></div>
        </section>
      </div>
    </dialog>`);
  const dlg=$('kho'), host=$('kho-map'), room=layPhong('engineering');
  import('./nut-bao-cao.js').then(m=>m.nutBaoCao());
  const badge=sign('◈ 19MCT',4.8,1.2);
  badge.position.set(room.x,3.15,room.z-1.4); C.scene.add(badge);
  const hit=new T.Raycaster();
  let down, view, rows=[], current, request=0;
  C.renderer.domElement.addEventListener('pointerdown',e=>{down=e;});
  C.renderer.domElement.addEventListener('pointerup',e=>{
    if (!down || Math.hypot(e.clientX-down.clientX,e.clientY-down.clientY)>6) return;
    const b=C.renderer.domElement.getBoundingClientRect();
    hit.setFromCamera({x:2*(e.clientX-b.left)/b.width-1,y:1-2*(e.clientY-b.top)/b.height},C.cam);
    if (hit.intersectObject(badge).length) {e.stopImmediatePropagation(); open();}
  },true);
  function open() {
    dlg.showModal();
    if (!view) view=taoBanDo(host,select);
    view.reset(); read();
  }
  $('kho-mo').onclick=open;
  $('kho-dong').onclick=()=>dlg.close();
  $('kho-reset').onclick=()=>view.reset();
  $('kho-doc').onclick=read;
  dlg.onclose=()=>{request++;};
  dlg.addEventListener('keydown',e=>e.stopPropagation());
  $('kho-loc').onchange=$('kho-tim').oninput=filter;
  $('kho-list').onclick=e=>{
    const b=e.target.closest('[data-device]');
    if (b) select(rows[Number(b.dataset.device)]);
  };
  $('kho-task').onclick=()=>{
    if (!current) return;
    const goal='Kho 19MCT · '+group(current)+' '+current.model+' (mục '+(rows.indexOf(current)+1)+' trong dsThietBi, tính từ 1)'+' · '+label(current)+' · '+$('kho-luc').textContent+'. Đối chiếu đúng thời điểm, thứ tự và model trong báo cáo nội bộ. Nếu thiếu bản ghi tương ứng, yêu cầu xác nhận thiết bị. Chỉ đọc, không thay đổi cấu hình.';
    if (moQuyTrinh(goal)) dlg.close();
  };
  function select(d) {
    $('kho-task').disabled=!d;
    current=d;
    view.highlight(d);
    for (const b of $('kho-list').children) b.setAttribute('aria-pressed',String(rows[Number(b.dataset.device)]===d));
    $('kho-info').innerHTML=d ? `<strong>${esc(d.code)} · ${esc(d.ten || d.model)}</strong>
      <div style="color:${color(d)}">${label(d)} · ${esc(d.model)} · ${esc(d.ip || 'Chưa rõ IP')}</div>
      <div>Máy khách: ${fmt(d.client)} · Lần cuối online: ${esc(d.lastOnline || '—')}</div>
      <small>Chưa có CPU, RAM, nhật ký kết nối${group(d)==='Switch'?', trạng thái từng cổng và PoE':''} trong bản ghi.</small>` : 'Không có thiết bị phù hợp.';
  }
  function filter() {
    const q=$('kho-tim').value.toLowerCase().trim(), f=$('kho-loc').value;
    const list=rows.filter(d=>(!f || group(d)===f || d.trangThai===f) && [d.ten,d.model,d.ip,d.code].join(' ').toLowerCase().includes(q));
    $('kho-list').innerHTML=list.map(d=>`<button data-device="${rows.indexOf(d)}"><b style="color:${color(d)}">${esc(d.code)}</b><span>${esc(d.ten || d.model)}</span><small>${label(d)}</small></button>`).join('');
    view.draw(list);
    select(list.includes(current)?current:list.find(d=>d.trangThai==='offline') || list[0]);
  }
  async function read() {
    $('kho-task').disabled=true;
    const id=++request;
    $('kho-luc').textContent='Đang đọc bản ghi Ruijie…';
    try {
      const res=await fetch('../van-phong-ai/du-lieu-tinh/it-mang.json',{cache:'no-store'});
      if (!res.ok) throw Error();
      const m=(await res.json()).mang.find(x=>x.ma==='VP19MCT'), r=m?.ruijie;
      if (id!==request) return;
      if (m?.trangThai!=='ok' || !r?.ok || !Array.isArray(r.dsThietBi)) throw Error();
      const count={}, old=current;
      rows=r.dsThietBi.map(d=>{
        const k=group(d); count[k]=(count[k]||0)+1;
        return {...d,code:({Switch:'SW',Gateway:'GW',AP:'AP','Khác':'TB'})[k]+String(count[k]).padStart(2,'0')};
      });
      current=old && rows.find(x=>x.ten===old.ten && x.model===old.model && x.ip===old.ip);
      const w=r.wan, l=r.luuLuong, n=rows.filter(d=>d.trangThai==='offline').length;
      $('kho-luc').textContent='Bản ghi Ruijie · '+clock(m.luc)+' (giờ VN)'+(Date.now()-Date.parse(m.luc)>86400000?' · Quá 24 giờ':'');
      $('kho-kpi').textContent=rows.length+' thiết bị · '+n+' ngoại tuyến · '+fmt(r.client?.tong)+' máy khách · WAN lỗi: '+fmt(w?.loi?.length)+' · ↓ '+fmt(l?.xuongMbps)+' ↑ '+fmt(l?.lenMbps)+' Mbps';
      filter();
    } catch {
      if (id!==request) return;
      rows=[]; filter(); $('kho-kpi').textContent='';
      $('kho-luc').textContent='Không đọc được bản ghi VP19MCT. Chưa xác định trạng thái mạng.';
    }
  }
}

function taoBanDo(host,select) {
  const renderer=new T.WebGLRenderer({antialias:true});
  renderer.setPixelRatio(Math.min(2,devicePixelRatio)); host.append(renderer.domElement);
  const scene=new T.Scene(), camera=new T.OrthographicCamera(-10,10,10,-10,.1,100);
  scene.background=new T.Color(0x0a1526);
  const controls=new OrbitControls(camera,renderer.domElement);
  controls.enablePan=false; controls.minZoom=.65; controls.maxZoom=4; controls.maxPolarAngle=1.26;
  const sun=new T.DirectionalLight(0xffffff,2.1); sun.position.set(6,12,5);
  scene.add(sun,new T.HemisphereLight(0xe5f5ff,0x526483,1.9),new T.GridHelper(30,30,0x28405b,0x142943));
  const rack=new T.Group(); scene.add(rack);
  let depth=12;
  const render=()=>renderer.render(scene,camera);
  function resize() {
    const w=host.clientWidth,h=host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w,h);
    const half=Math.max(8.3,depth*w/h/2);
    Object.assign(camera,{left:-half,right:half,top:half*h/w,bottom:-half*h/w});
    camera.updateProjectionMatrix(); render();
  }
  new ResizeObserver(resize).observe(host);
  controls.addEventListener('change',render);
  function reset() {camera.position.set(0,19,12);camera.zoom=1;controls.update();resize();}
  const ray=new T.Raycaster();
  let start;
  renderer.domElement.onpointerdown=e=>{start=e;};
  renderer.domElement.onpointerup=e=>{
    if (!start || Math.hypot(e.clientX-start.clientX,e.clientY-start.clientY)>5) return;
    const b=host.getBoundingClientRect();
    ray.setFromCamera({x:2*(e.clientX-b.left)/b.width-1,y:1-2*(e.clientY-b.top)/b.height},camera);
    const obj=ray.intersectObjects(rack.children,true)[0]?.object;
    if (obj) select(obj.parent.userData.device);
  };
  function draw(list) {
    rack.traverse(o=>{if(o.material){if(!o.isSprite)o.geometry.dispose();o.material.map?.dispose();o.material.dispose();}});
    rack.clear();
    const lines=[];
    for(const k of ['Gateway','Switch','AP','Khác']){
      const devices=list.filter(d=>group(d)===k);
      while(devices.length) lines.push(devices.splice(0,k==='Switch'?4:5));
    }
    depth=Math.max(8,lines.length*2.5+2);
    lines.forEach((line,i)=>line.forEach((d,j)=>{
      const unit=new T.Group(); rack.add(unit);unit.userData.device=d;
      unit.position.set((j-(line.length-1)/2)*3.15,0,(i-(lines.length-1)/2)*2.7);
      const ap=group(d)==='AP';
      const mesh=new T.Mesh(ap?new T.CylinderGeometry(.93,1,.36,32):new T.BoxGeometry(2.55,.58,1.46),new T.MeshStandardMaterial({color:ap?0xc1d7ed:0x476487}));
      mesh.position.y=.36; unit.add(mesh);
      const led=new T.Mesh(new T.BoxGeometry(ap?.78:2.22,.12,.1),new T.MeshBasicMaterial({color:color(d)}));
      led.position.set(0,.38,ap?.94:.74);unit.add(led);
      const tag=sign(d.code,1.86,.5,color(d)); tag.position.set(0,1.05,-.12);unit.add(tag);
    }));
    resize();
  }
  function highlight(d) {
    for (const u of rack.children) {
      const active=u.userData.device===d;
      u.children[0].material.emissive.setHex(active?0x1268a4:0);
      u.scale.setScalar(active?1.12:1);
    }
    render();
  }
  return {draw,highlight,reset};
}
