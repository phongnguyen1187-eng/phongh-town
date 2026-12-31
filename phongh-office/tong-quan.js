import { PHONG_BAN, esc } from './cau-hinh.js';

const tenTT = new Map([['cho','Chờ làm'],['dang-lam','Đang làm'],['xong','Xong'],['loi','Lỗi']]);
const ngay = v => Date.parse(v.luc) || 0;

export function tongHop(viec) {
  const phong = new Map(PHONG_BAN.map(p => [p.id, {p, cho:0, dang:0, loi:0}]));
  const agent = new Map();
  for (const v of viec) {
    const d = phong.get(v.phongBan);
    if (d) {
      if (v.trangThai === 'cho') d.cho++;
      if (v.trangThai === 'dang-lam') d.dang++;
      if (v.trangThai === 'loi') d.loi++;
    }
    if (!v.agent) continue;
    const key = JSON.stringify([v.phongBan,v.agent]);
    if (!agent.has(key)) agent.set(key, {
      ten:v.agentTen || d?.p.agents.find(a=>a.slug===v.agent)?.ten || v.agent,
      pb:d?.p.tenVi || v.phongBanTen || v.phongBan, xong:0, tong:0, loi:0
    });
    const a = agent.get(key);
    a.tong++;
    if (v.trangThai === 'xong') a.xong++;
    if (v.trangThai === 'loi') a.loi++;
  }
  return {phong:[...phong.values()], agent:[...agent.values()].sort((a,b)=>b.xong-a.xong || a.loi-b.loi),
    loi:viec.filter(v=>v.trangThai==='loi'),
    cho:viec.filter(v=>v.trangThai==='cho').sort((a,b)=>(ngay(a)||Infinity)-(ngay(b)||Infinity)),
    moi:viec.slice().sort((a,b)=>ngay(b)-ngay(a)).slice(0,10)};
}

export function bangDieuHanh(viec) {
  const {phong,agent,loi,cho,moi} = tongHop(viec);
  const max = Math.max(1,...phong.map(d=>d.cho+d.dang));
  const dong = v => `<button class="dh-row" data-task="${esc(v.id)}">
    <span><strong>#${esc(v.id)} · ${esc(tenTT.get(v.trangThai)||v.trangThai)}</strong>
    ${esc(String(v.noiDung||'').slice(0,110))}</span>
    <small>${ngay(v)?new Date(ngay(v)).toLocaleString('vi-VN'):'Chưa rõ ngày'}</small></button>`;
  return `<div class="dh-pair">
    <article><h3>Cần xử lý · ${loi.length} lỗi · ${cho.length} chờ</h3>
    <p>Việc lỗi trước, sau đó là việc chờ lâu nhất. Chọn một việc để xem chi tiết.</p>
    <div class="dh-scroll">${[...loi,...cho].map(dong).join('') || 'Không có việc tồn đọng.'}</div></article>
    <article><h3>Agent hoàn thành nhiều việc nhất</h3>
    <p>Top 10 theo số việc xong / tổng được giao đích danh. Không tính việc giao chung.</p>
    <div class="dh-scroll">${agent.slice(0,10).map((a,i)=>`<div class="dh-row"><span>${i+1}. ${esc(a.ten)} · ${esc(a.pb)}</span><b>${a.xong}/${a.tong} · ${a.loi} lỗi</b></div>`).join('')||'Chưa có việc giao đích danh.'}</div></article>
    </div>
    <article><h3>Khối lượng công việc theo phòng</h3>
    <p>Thanh màu thể hiện tổng việc chờ và đang làm so với phòng bận nhất. Chọn tên phòng để mở Kanban.</p>
    <div class="dh-grid">${phong.map(({p,cho,dang,loi})=>`<div class="dh-room">
      <button data-room="${esc(p.id)}">${esc(p.emoji)} ${esc(p.tenVi)}</button>
      <div class="dh-bar"><i style="width:${100*(cho+dang)/max}%"></i></div>
      <small>${cho} chờ · ${dang} đang làm · <span style="color:${loi?'var(--hong)':'inherit'}">${loi} lỗi</span></small>
      <div><button data-team="${esc(p.id)}">${p.agents.length} agent</button> · <button data-focus="${esc(p.id)}">Đến phòng 3D ↗</button></div>
    </div>`).join('')}</div></article>
    <article><h3>10 việc được giao gần nhất</h3>${moi.map(dong).join('')||'Chưa có việc.'}</article>`;
}

