// Tham khảo giao diện điều hành của GreenSheep01201/claw-empire và wickedapp/openclaw-office.
import { PHONG_BAN, esc } from './cau-hinh.js';

const norm = x => String(x).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replaceAll('đ','d');
const state = {cho:'Chờ làm','dang-lam':'Đang làm',loi:'Cần xử lý',xong:'Hoàn thành'};
const date = new Intl.DateTimeFormat('vi-VN',{dateStyle:'short',timeStyle:'short',timeZone:'Asia/Ho_Chi_Minh'});
const time = v => Date.parse(v.luc) || 0;

export function bangDieuHanh(tasks, dept='', query='', events=[], main=false) {
  const q = norm(query.trim());
  const groups = new Map(PHONG_BAN.map(p=>[p.id,{...p, jobs:[]}]));
  const ranks = new Map();
  let unassigned = 0;
  for (const v of tasks) {
    if (!groups.has(v.phongBan)) groups.set(v.phongBan,{id:v.phongBan,tenVi:v.phongBanTen || v.phongBan || 'Chưa rõ phòng',agents:[],jobs:[]});
    const g = groups.get(v.phongBan);
    g.jobs.push(v);
    if (!v.agent) { unassigned++; continue; }
    const key = JSON.stringify([v.phongBan,v.agent]);
    if (!ranks.has(key)) ranks.set(key,{name:v.agentTen || g.agents.find(a=>a.slug===v.agent)?.ten || v.agent,dept:g.tenVi,total:0,done:0,active:0,error:0});
    const r = ranks.get(key);
    r.total++;
    if (v.trangThai==='xong') r.done++;
    if (v.trangThai==='dang-lam') r.active++;
    if (v.trangThai==='loi') r.error++;
  }
  const sorted = [...ranks.values()].sort((a,b)=>b.done-a.done || a.name.localeCompare(b.name,'vi'));
  const count = (list,key) => list.filter(v=>v.trangThai===key).length;
  const cards = [...groups.values()].filter(p=>!dept || p.id===dept).map(p=>{
    const all = norm(p.tenVi+' '+p.id).includes(q);
    const agents = p.agents.filter(a=>all || norm(a.ten+' '+a.slug).includes(q));
    return {...p,agents,busy:count(p.jobs,'dang-lam'),errors:count(p.jobs,'loi')};
  }).filter(p=>!q || p.agents.length || p.jobs.length || norm(p.tenVi).includes(q)).sort((a,b)=>b.busy-a.busy || b.errors-a.errors);
  const peak = Math.max(1,...cards.map(p=>p.busy));
  const empty = '<p class="dh-note">Chưa có dữ liệu phù hợp.</p>';
  const timeline = [...tasks].sort((a,b)=>time(b)-time(a)).slice(0,50);
  return `<div class="dh">
    <div class="dh-metrics">${Object.entries(state).map(([k,n])=>`<button data-status="${k}"><strong>${count(tasks,k)}</strong>${n}</button>`).join('')}</div>
    <h3>Xếp hạng agent <small>theo số việc hoàn thành</small></h3>
    ${sorted.length ? `<div class="dh-list"><table><thead><tr><th>Agent / phòng</th><th>Xong</th><th>Đang làm</th><th>Lỗi</th><th>Tổng</th></tr></thead><tbody>${sorted.map(r=>`<tr><td>${esc(r.name)}<small>${esc(r.dept)}</small></td><td>${r.done}</td><td>${r.active}</td><td>${r.error}</td><td>${r.total}</td></tr>`).join('')}</tbody></table></div>` : empty}
    <p class="dh-note">${unassigned} việc chưa chỉ định agent được tính cho phòng và không tính vào xếp hạng.</p>
    <h3>PhongH → Phòng ban → Agent <small>${cards.length} phòng · ${cards.reduce((s,p)=>s+p.agents.length,0)} agent trong danh mục</small></h3>
    <p class="dh-note">Màu đậm hơn khi có nhiều việc đang làm. Mở từng phòng để xem thành viên.</p>
    <div class="dh-grid">${cards.map(p=>`<details data-room="${esc(p.id)}" style="--heat:${p.busy/peak*.32}"><summary>${esc(p.emoji||'')} ${esc(p.tenVi)} · ${p.agents.length}<small>${p.busy} đang làm · ${p.jobs.length} việc ${p.errors?'<b> · '+p.errors+' lỗi</b>':''}</small></summary>
      ${p.id?'<button data-'+(main?'room':'dept')+'="'+esc(p.id)+'">Xem việc của phòng →</button>':''}
      ${main && PHONG_BAN.some(x=>x.id===p.id) ? '<button data-focus="'+esc(p.id)+'">Xem 3D</button> <button data-team="'+esc(p.id)+'">Hồ sơ phòng</button>' : ''}
      ${p.agents.map(a=>'<div class="dh-member">'+esc(a.ten)+'</div>').join('')}</details>`).join('') || empty}</div>
    <h3>Dòng thời gian giao việc <small>50 việc gần nhất · giờ Việt Nam · trạng thái hiện tại</small></h3>
    ${timeline.map(v=>`<article><small>${time(v)?date.format(time(v)):'Chưa rõ giờ'} · #${esc(v.id)} · ${esc(v.agentTen||v.agent||v.phongBanTen||'Cả phòng')} · ${esc(Object.hasOwn(state,v.trangThai)?state[v.trangThai]:v.trangThai)}</small>${esc(v.noiDung||'')}</article>`).join('') || empty}
    <h3>Nhật ký Claude Code <small>Toàn văn phòng · 24 sự kiện gần nhất</small></h3>
    ${events.slice(-24).reverse().map(e=>`<article><small>${time(e)?date.format(time(e)):'Chưa rõ giờ'} · ${esc(e.ten||'Claude')}</small>${esc(e.congCu||'')} ${esc(e.chiTiet||'')}</article>`).join('') || empty}
  </div>`;
}
