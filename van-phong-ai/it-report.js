/* Phân tích bản ghi đã thu thập, không kết nối thiết bị. */
export function nhanYeuCau(text) {
  const ma = text.match(/\b(VP212|VP19MCT)\b/gi);
  if (!ma || ma.length !== 1) return;
  if (/^Lịch sử IT (VP212|VP19MCT)$/i.test(text)) return {ma:ma[0].toUpperCase(), skill:'Lịch sử mạng và website'};
  const skill = text.match(/\b(network-interface-health|network-config-validation|network-security|personal-security-audit|network-troubleshoot|startup-it-troubleshooting|it-kiem-soat)\b/i)?.[0].toLowerCase();
  if (!skill && !/kiểm tra hệ thống IT/i.test(text)) return;
  return { ma: ma[0].toUpperCase(), skill: skill || 'it-kiem-soat' };
}

export function phanTich(data, ma, skill, now = Date.now()) {
  const m = data?.mang?.find(x => x.ma === ma);
  if (!m) return ['Không có bản ghi cho ' + ma + '.'];
  const time = Date.parse(m.luc);
  const lines = [Number.isFinite(time) ? 'Thu thập lúc ' + new Date(time).toLocaleString('vi-VN', {timeZone:'Asia/Ho_Chi_Minh'}) + ' (giờ Việt Nam)' : 'Không rõ thời điểm thu thập.'];
  if (now - time > 86400000) lines.push('⚠ Bản ghi đã quá 24 giờ. Cần lấy số liệu mới trước khi kết luận.');
  if (time > now + 300000) lines.push('⚠ Kiểm tra lại đồng hồ nguồn dữ liệu.');
  if (m.trangThai !== 'ok') return [...lines, 'Không thu thập được trạng thái. Chưa thể kết luận mất mạng.'];
  const r = m.ruijie?.ok ? m.ruijie : null;
  const d = m.modem?.ok ? m.modem : null;
  if (!r && !d) return [...lines, 'Thiếu dữ liệu thiết bị.'];
  const so = n => Number.isFinite(n) ? n : '—';
  const tb = r?.thietBi;
  if (r) lines.push('Thiết bị trực tuyến ' + so(tb?.online) + '/' + so(tb?.tong) + ' · Ngoại tuyến ' + so(tb?.offline) + ' · Cảnh báo ' + so(r.canhBao?.tong));
  if (d) lines.push('CPU ' + so(d.cpu5s) + '% · RAM ' + so(d.ramPhanTram) + '% · Máy khách ' + so(d.client));
  switch (skill) {
    case 'network-interface-health':
      lines.push(d ? 'Cổng hoạt động ' + so(d.congUp) + '/' + so(d.congTong) : 'Switch trực tuyến ' + so(tb?.switch?.online) + '/' + so(tb?.switch?.tong));
      lines.push('Cần nhật ký từng cổng để xác nhận mất kết nối lặp lại.');
      break;
    case 'network-config-validation': {
      const c = d?.cauHinh;
      lines.push(c?.ok ? (c.ngayTruoc ? 'So với bản trước, thêm ' + so(c.them) + ' dòng, bỏ ' + so(c.bot) + ' dòng.' : 'Đã sao lưu, chưa có bản đối chiếu.') : c?.ok === false ? 'Sao lưu cấu hình thất bại.' : 'Chưa có bản sao cấu hình để đối chiếu.');
      break;
    }
    case 'personal-security-audit':
      lines.push('Thiết bị mới ghi nhận ' + so(d?.thietBi?.thietBiMoi?.length) + ' · Trùng IP ' + so(d?.thietBi?.ipTrung?.length), 'Đối chiếu danh sách thiết bị được phép. Chưa đánh giá được chính sách Wi-Fi.');
      break;
    case 'network-security':
      lines.push('Cổng dịch vụ cần rà soát theo bản ghi ' + so(d?.congNguyHiem?.tongCong), 'Cần đối chiếu chính sách tường lửa trước khi kết luận.');
      break;
    default:
      lines.push('Máy khách ' + so(r?.client?.tong ?? d?.client) + ' · Đường WAN báo lỗi ' + so(r?.wan?.loi?.length));
      if (tb?.offline > 0) lines.push('Ưu tiên kiểm tra nguồn và đường kết nối của thiết bị ngoại tuyến.');
      if (skill === 'startup-it-troubleshooting') lines.push('Xác định sự cố ở một máy hay toàn văn phòng trước khi xử lý.');
      if (skill === 'network-troubleshoot') lines.push('Đối chiếu thời điểm lỗi WAN với phản ánh mất Internet.');
  }
  return lines;
}

// Tham khảo chức năng của github.com/netalertx/NetAlertX và github.com/louislam/uptime-kuma.
// Chỉ so sánh các mẫu đã lưu, không suy ra uptime liên tục.
export function lichSu(mau, ma, now = Date.now()) {
  const ds = mau.filter(m => m?.ma === ma && Number.isFinite(Date.parse(m.luc)))
    .sort((a,b) => Date.parse(b.luc) - Date.parse(a.luc));
  if (!ds.length) return ['Chưa có lịch sử hợp lệ cho ' + ma + '.'];
  const [a,b] = ds;
  const lines = [ds.length + ' bản ghi gần nhất · Không đo liên tục'];
  const clients = m => m?.trangThai !== 'ok' ? null : m.ruijie?.ok ? m.ruijie.client?.tong : m.modem?.ok ? m.modem.client : null;
  const num = n => Number.isFinite(n) ? n : '—';
  const ngay = m => new Date(m.luc).toLocaleDateString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'});
  const luc = m => ngay(m) + ' ' + new Date(m.luc).toLocaleTimeString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',hour:'2-digit',minute:'2-digit'});
  const web = a.dichVuChung?.website;
  const expiry = Date.parse(web?.certHetHan);
  if (Number.isFinite(expiry)) {
    const days = Math.ceil((expiry-now)/86400000);
    lines.push((days <= 30 ? '⚠ ' : '') + 'Chứng chỉ website theo bản ghi ' + ngay(a) +
      (days <= 0 ? ' đã hết hạn' : ' còn ' + days + ' ngày') + ' (' + ngay({luc:expiry}) + ').');
  } else lines.push('Thiếu ngày hết hạn chứng chỉ website.');
  if (Number.isFinite(clients(a)) && Number.isFinite(clients(b))) {
    const n = clients(a)-clients(b);
    lines.push('Máy khách so với ' + luc(b) + ': ' + (n>0?'+':'') + n + ' (' + clients(b) + ' → ' + clients(a) + ').');
  }
  if (a.modem?.ok && a.trangThai === 'ok') {
    const t = a.modem.thietBi;
    if (t && !t.lanDau) lines.push('Thiết bị mới theo modem: ' + num(t.thietBiMoi?.length) + ' · Trùng IP: ' + num(t.ipTrung?.length));
  }
  const devices = m => {
    const map = new Map();
    if (m?.trangThai === 'ok' && m.ruijie?.ok) for (const x of m.ruijie.dsThietBi || []) {
      if (!x.ten || !x.model) continue;
      const key = JSON.stringify([x.ten,x.model]);
      map.set(key,map.has(key) ? null : x.trangThai);
    }
    return map;
  };
  const prev = devices(b), current = devices(a);
  if (prev.size && current.size) {
    let down=0, up=0, still=0, matched=0;
    for (const [k,v] of current) {
      const old = prev.get(k);
      if (![v,old].every(x=>['online','offline'].includes(x))) continue;
      matched++;
      if (v==='offline') old==='online' ? down++ : still++;
      else if (old==='offline') up++;
    }
    if (matched) lines.push('Ruijie · Ghép ' + matched + ' thiết bị theo tên và model duy nhất giữa hai mẫu. Mới ngoại tuyến: ' + down + ' · Kết nối lại: ' + up + ' · Ngoại tuyến ở cả hai mẫu: ' + still + '.');
    else lines.push('Không đủ dữ liệu để ghép thiết bị.');
  }
  lines.push('Giờ Việt Nam · Máy khách · HTTP · Phản hồi website chung');
  for (const m of ds) {
    const w = m.dichVuChung?.website;
    lines.push(luc(m) + ' · ' + num(clients(m)) + ' · ' + num(w?.http) + ' · ' + num(w?.ms) + ' ms');
  }
  return lines;
}

export async function docLichSu(ma) {
  if (location.port !== '4317') return ['Lịch sử chỉ có trên bản máy cổng 4317.'];
  const get = async url => {
    const r = await fetch(url,{cache:'no-store'});
    if (!r.ok) throw Error();
    return r.json();
  };
  const files = (await get('./api/du-an')).taiLieu.map(x=>x.ten)
    .filter(f=>/^it-mang-(VP212|VP19MCT)-\d{4}-\d{2}-\d{2}\.json$/.test(f) && f.split('-')[2]===ma)
    .sort().reverse().slice(0,7);
  const results = await Promise.allSettled(files.map(async f=>{
    const m = JSON.parse((await get('./api/tai-lieu?file='+encodeURIComponent('reports/'+f))).noiDung);
    if (m.ma !== ma || !Number.isFinite(Date.parse(m.luc))) throw Error();
    return m;
  }));
  const valid = results.filter(x=>x.status==='fulfilled').map(x=>x.value);
  const lines = lichSu(valid,ma);
  if (valid.length !== files.length) lines.unshift('⚠ Bỏ qua ' + (files.length-valid.length) + ' bản ghi không đọc được. Lịch sử có thể thiếu mẫu.');
  return lines;
}
