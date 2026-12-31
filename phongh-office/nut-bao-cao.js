export function nutBaoCao() {
  const style=document.createElement('link');
  style.rel='stylesheet';style.href='../van-phong-ai/bao-cao-it.css';
  document.head.append(style);
  document.body.insertAdjacentHTML('beforeend',`<button id="ph-bc212">Báo cáo VP212</button>
  <dialog id="bc-popup" aria-label="Báo cáo VP212"><div class="bc-body"></div>
  <form method="dialog"><button type="button" id="bc-reload">Đọc lại</button><button autofocus>Đóng</button></form></dialog>`);
  const dlg=document.getElementById('bc-popup');
  dlg.onkeydown=e=>e.stopPropagation();
  document.getElementById('ph-bc212').onclick=document.getElementById('bc-reload').onclick=async()=>{
    const box=document.createElement('div');
    dlg.querySelector('.bc-body').replaceChildren(box);
    dlg.showModal();dlg.scrollTop=0;
    try {
      const {hienBaoCao}=await import('../van-phong-ai/bao-cao-it.js');
      await hienBaoCao('VP212',box);
    } catch {box.textContent='Không mở được báo cáo VP212.';}
  };
}
