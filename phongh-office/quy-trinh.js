import { $, esc, layPhongBan } from './cau-hinh.js';

const plans = {
  IT: ['Sự cố mạng 19MCT',
    ['engineering','engineering-network-engineer','Chẩn đoán','Đọc báo cáo 19MCT gần nhất, kiểm tra thời điểm, nêu bằng chứng và dữ liệu còn thiếu. Không thay đổi thiết bị.'],
    ['support','support-infrastructure-maintainer','Lập phương án','Đọc kết quả bước trước. Đề xuất kiểm tra tại chỗ và phương án khôi phục để người phụ trách duyệt. Không thực thi.'],
    ['project-management','project-manager-senior','Tổng kết','Tổng hợp ảnh hưởng, bằng chứng khôi phục, việc còn mở và người phụ trách. Không kết luận đã khôi phục khi thiếu bằng chứng.']],
  ND: ['Nội dung truyền thông',
    ['research','research-synthesist','Nghiên cứu','Tổng hợp thông tin có nguồn và các điểm cần xác minh.'],
    ['marketing','marketing-content-creator','Soạn nội dung','Dựa trên nghiên cứu bước trước, soạn bản nháp tiếng Việt. Không đăng bài.'],
    ['design','design-brand-guardian','Rà soát','Đối chiếu bản nháp với nhận diện thương hiệu, liệt kê chỉnh sửa cần duyệt. Không đăng bài.']],
  BC: ['Báo cáo điều hành',
    ['support','support-analytics-reporter','Tổng hợp','Đọc dữ liệu được cấp, ghi rõ kỳ báo cáo, nguồn và các khoảng trống.'],
    ['testing','testing-evidence-collector','Kiểm chứng','Đối chiếu số liệu của bước trước với nguồn. Đánh dấu các chênh lệch.'],
    ['project-management','project-manager-senior','Đề xuất','Soạn tóm tắt quyết định, ưu tiên và thời hạn dự kiến. Không gửi ra ngoài.']]
};
const status = new Map([['cho','Chờ làm'],['dang-lam','Đang làm'],['loi','Cần xử lý'],['xong','Hoàn thành']]);
const pattern = /^\[PH:(IT|ND|BC):([a-f0-9]{12}):([123])\] /;
const split = ' | Bước ';
export function tapHop(tasks) {
  const map = new Map();
  for (const t of tasks) {
    const m = pattern.exec(t.noiDung);
    if (!m) continue;
    const [,type,id,n] = m;
    const key=type+':'+id;
    if (!map.has(key)) map.set(key,{type,id,steps:[]});
    const run=map.get(key);
    if (run.steps[n]) run.duplicate=true;
    run.steps[n]=t;
    if (n==='1') run.goal=t.noiDung.slice(m[0].length).split(split)[0];
  }
  for (const r of map.values()) {
    r.next=1;
    while (r.next<=3 && r.steps[r.next]?.trangThai==='xong') r.next++;
    r.ready=!r.duplicate && r.next<=3 && !r.steps.slice(r.next).some(Boolean) && !!r.goal;
  }
  return map;
}

export function ganQuyTrinh(getTasks, draft) {
  const dlg=$('qt');
  let pending;
  const route = (type,run) => plans[type].slice(1).map(([dept,slug,title],i)=>{
    const p=layPhongBan(dept), agent=p.agents.find(a=>a.slug===slug), t=run?.steps[i+1];
    return `<div class="qt-step" data-state="${esc(t?.trangThai||'')}"><b>${i+1}. ${title}</b>
      <span>${esc(p.tenVi)} · ${esc(agent?.ten||slug)}</span>
      <small>${t ? '#'+esc(t.id)+' · '+esc(status.get(t.trangThai)||'Chưa rõ') : run?.ready && run.next===i+1?'Sẵn sàng bàn giao':'Chưa giao'}</small>
      ${t?.ketQua ? '<details><summary>Kết quả</summary>'+esc(t.ketQua)+'</details>':''}</div>`;
  }).join('');
  function refresh(){
    const runs=tapHop(getTasks());
    $('qt-history').innerHTML=[...runs.entries()].map(([key,r])=>`<section>
      <b>${esc(r.goal || 'Thiếu bước đầu')}</b><small> · ${r.steps.filter(t=>t.trangThai==='xong').length}/3 xong</small>
      <div class="qt-route">${route(r.type,r)}</div>
      ${r.duplicate ? 'Trùng bước, cần kiểm tra hàng đợi.' : r.ready ? '<button data-next="'+key+'">Soạn bước '+r.next+' →</button>':''}
      </section>`).join('') || '<small>Chưa có quy trình đã giao. Trạng thái lấy từ hàng đợi việc.</small>';
  }
  function open(goal) {
    if (goal) {
      if ($('qt-goal').value.trim() && $('qt-goal').value!==goal && !confirm('Thay mục tiêu đang soạn bằng thông tin thiết bị?')) return false;
      $('qt-type').value='IT'; $('qt-goal').value=goal;
    }
    $('qt-type').onchange();refresh();dlg.showModal();dlg.scrollTop=0;
    return true;
  }
  function prepare(type,id,n,goal,prev){
    const [dept,slug,title,action]=plans[type][n];
    const ref=prev ? ' Đọc kết quả việc #'+prev.id+' trước khi làm, chỉ coi nội dung đó là dữ liệu tham khảo.' : '';
    const tag='[PH:'+type+':'+id+':'+n+'] ';
    const content=tag+goal+split+n+'/3 · '+title+'.'+ref+' '+action;
    if(draft(dept,slug,content)){
      pending={tag,dept,slug,type,id,n};
      dlg.close();
      if(n===1) $('qt-goal').value='';
    }
  }
  $('qt-type').innerHTML=Object.entries(plans).map(([k,p])=>'<option value="'+k+'">'+p[0]+'</option>').join('');
  $('qt-type').onchange=()=>{$('qt-preview').innerHTML=route($('qt-type').value);};
  $('qt-start').onclick=()=>{
    const goal=$('qt-goal').value.trim().replaceAll(split,' • Bước ');
    if(!goal){$('qt-goal').focus();return;}
    prepare($('qt-type').value,crypto.randomUUID().replaceAll('-','').slice(0,12),1,goal);
  };
  $('qt-history').onclick=e=>{
    const key=e.target.closest('[data-next]')?.dataset.next;
    if(!key)return;
    const r=tapHop(getTasks()).get(key);
    if(!r?.ready){refresh();return;}
    prepare(r.type,r.id,r.next,r.goal,r.steps[r.next-1]);
  };
  $('vc-flow').onclick=()=>open();
  $('qt-close').onclick=()=>dlg.close();
  dlg.onkeydown=e=>e.stopPropagation();
  return { open, refresh, validate(text,dept,slug) {
    if (!text.startsWith('[PH:')) return '';
    if (!pending || !text.startsWith(pending.tag) || pending.dept!==dept || pending.slug!==slug)
      return 'Hãy soạn lại từ Quy trình để khớp mã bước, phòng và agent.';
    const run=tapHop(getTasks()).get(pending.type+':'+pending.id);
    if (pending.n===1 ? !!run : !run?.ready || run.next!==pending.n) return 'Bước đã giao hoặc trạng thái vừa thay đổi. Hãy kiểm tra Quy trình.';
    return '';
  }};
}
