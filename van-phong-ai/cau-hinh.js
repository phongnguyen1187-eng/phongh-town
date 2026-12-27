/* Cấu hình Văn phòng AI agent: mặt bằng phòng, đội ngũ, kịch bản việc */

export const $ = (id) => document.getElementById(id);
export const cho = (ms) => new Promise((r) => setTimeout(r, ms));
export const rand = (a, b) => a + Math.random() * (b - a);
export const ngan = (s, n = 30) => (s.length > n ? s.slice(0, n - 1) + '…' : s);
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const cssMau = (hex) => '#' + hex.toString(16).padStart(6, '0');

/* ---------- mặt bằng ---------- */
export const RONG = 11, SAU = 6.2, COT = [-18, -6, 6, 18, 30], HANG = [-11.1, -2.5, 6.1];
export const DUONG_A = -6.8, DUONG_B = 1.8;

// hang 0: cửa phía NAM (ra đường A) · hang 1: cửa phía BẮC (ra đường A) · hang 2: cửa phía BẮC (ra đường B)
export const PHONG = [
  { id: 'giam-doc',        ten: 'PHÒNG GIÁM ĐỐC',        cot: 0, hang: 0, mau: 0x3d2a4d, agent: 'giam-doc',        kieu: 'giam-doc' },
  { id: 'dieu-phoi',       ten: 'PHÒNG ĐIỀU PHỐI',       cot: 1, hang: 0, mau: 0x352a6e, agent: 'dieu-phoi',       kieu: 'dieu-phoi' },
  { id: 'hop',             ten: 'PHÒNG HỌP',             cot: 2, hang: 0, mau: 0x1d3452, agent: null,              kieu: 'hop' },
  { id: 'sanh',            ten: 'SẢNH LỄ TÂN',           cot: 3, hang: 0, mau: 0x222d3e, agent: null,              kieu: 'sanh' },
  { id: 'nghien-cuu',      ten: 'PHÒNG NGHIÊN CỨU',      cot: 0, hang: 1, mau: 0x27324e, agent: 'nghien-cuu',      kieu: 'ban' },
  { id: 'viet-bai',        ten: 'PHÒNG VIẾT BÀI',        cot: 1, hang: 1, mau: 0x3a2d63, agent: 'viet-bai',        kieu: 'ban' },
  { id: 'kiem-duyet',      ten: 'PHÒNG KIỂM DUYỆT',      cot: 2, hang: 1, mau: 0x28493d, agent: 'kiem-duyet',      kieu: 'ban' },
  { id: 'dang-facebook',   ten: 'PHÒNG ĐĂNG FACEBOOK',   cot: 3, hang: 1, mau: 0x243f58, agent: 'dang-facebook',   kieu: 'ban' },
  { id: 'it',              ten: 'PHÒNG IT',              cot: 4, hang: 1, mau: 0x163a4a, agent: 'it',              kieu: 'it' },
  { id: 'do-so-lieu',      ten: 'PHÒNG ĐO SỐ LIỆU',      cot: 0, hang: 2, mau: 0x47392a, agent: 'do-so-lieu',      kieu: 'ban' },
  { id: 'tra-loi-comment', ten: 'PHÒNG TRẢ LỜI COMMENT', cot: 1, hang: 2, mau: 0x372c50, agent: 'tra-loi-comment', kieu: 'ban' },
  { id: 'cho-trai-cay',    ten: 'CHỢ TRÁI CÂY',          cot: 2, hang: 2, mau: 0x3d4426, agent: 'cho-trai-cay',    kieu: 'cho' },
  { id: 'khu-mo',          ten: 'KHU LÀM VIỆC MỞ',       cot: 3, hang: 2, mau: 0x2c3240, agent: null,              kieu: 'mo' },
];
for (const p of PHONG) {
  p.x = COT[p.cot];
  p.z = HANG[p.hang];
  p.mauCss = cssMau(p.mau);
  p.cua = p.hang === 0 ? 'nam' : 'bac';
}
export const PHONG_MAP = Object.fromEntries(PHONG.map((p) => [p.id, p]));
export const layPhong = (id) => PHONG_MAP[id];
export const cuaPhong = (p) => ({ x: p.x, z: p.cua === 'nam' ? p.z + SAU / 2 : p.z - SAU / 2 });
export const duongPhong = (p) => (p.hang === 2 ? DUONG_B : DUONG_A);
export const viTriBan = (p) => ({ x: p.x, z: p.z - 0.05 });

/* ---------- đội ngũ ---------- */
export const DOI = [
  { id: 'giam-doc',         ten: 'Giám đốc',        mau: 0xffc857, phong: 'giam-doc' },
  { id: 'chinh',            ten: 'Chính',           mau: 0xcbd5e1, phong: 'sanh' },
  { id: 'dieu-phoi',        ten: 'Điều phối',       mau: 0xff5fa2, phong: 'dieu-phoi' },
  { id: 'nghien-cuu',       ten: 'Nghiên cứu',      mau: 0x35c4ff, phong: 'nghien-cuu' },
  { id: 'viet-bai',         ten: 'Viết bài',        mau: 0xc084fc, phong: 'viet-bai' },
  { id: 'kiem-duyet',       ten: 'Kiểm duyệt',      mau: 0x4ade80, phong: 'kiem-duyet' },
  { id: 'dang-facebook',    ten: 'Đăng Facebook',   mau: 0x38bdf8, phong: 'dang-facebook' },
  { id: 'do-so-lieu',       ten: 'Đo số liệu',      mau: 0xffb454, phong: 'do-so-lieu' },
  { id: 'tra-loi-comment',  ten: 'Trả lời comment', mau: 0xf472b6, phong: 'tra-loi-comment' },
  { id: 'it',               ten: 'IT',              mau: 0x22d3ee, phong: 'it' },
  { id: 'cho-trai-cay',     ten: 'Chợ trái cây',    mau: 0xa3e635, phong: 'cho-trai-cay' },
];
export const DOI_MAP = Object.fromEntries(DOI.map((d) => [d.id, d]));

/* Nơi Chính đứng khi mang việc tới một phòng (trước bàn làm việc) */
export const diemDung = (p) => ({ x: p.x, z: p.z + 1.95 });

/* ---------- kịch bản việc (chữ khớp → kế hoạch của Điều phối) ---------- */
export const KICH_BAN = [
  {
    tuKhoa: /báo cáo|tổng kết|hiệu quả|thống kê|số liệu|bán hàng/i,
    dauRa: 'bao-cao-tuan.docx',
    viec: [
      { phong: 'do-so-lieu',      ten: 'Đo số liệu tuần',   buoc: [['Read', 'reports/BAO_CAO.md'], ['Bash', 'tính tỉ lệ tương tác'], ['Write', 'BAO_CAO.md']] },
      { phong: 'tra-loi-comment', ten: 'Tổng hợp comment',  buoc: [['Read', 'content/bình-luận'], ['Grep', 'khách hỏi giá'], ['Write', 'TRA_LOI.md']] },
      { phong: 'viet-bai',        ten: 'Viết bản tổng hợp', buoc: [['Read', 'reports/'], ['Write', 'bao-cao-tuan.md']] },
      { phong: 'kiem-duyet',      ten: 'Kiểm bản tổng hợp', buoc: [['Read', 'bao-cao-tuan.md'], ['Check', '7 điểm'], ['KẾT_QUẢ', 'PASS']] },
    ],
  },
  {
    tuKhoa: /comment|trả lời|bình luận|khách hỏi/i,
    dauRa: 'TRA_LOI.md',
    viec: [
      { phong: 'tra-loi-comment', ten: 'Trả lời comment',   buoc: [['Read', 'content/bình-luận'], ['Phân loại', '5 nhóm'], ['Write', 'TRA_LOI.md']] },
      { phong: 'kiem-duyet',      ten: 'Kiểm câu trả lời',  buoc: [['Read', 'TRA_LOI.md'], ['Check', '7 điểm'], ['KẾT_QUẢ', 'PASS']] },
      { phong: 'dang-facebook',   ten: 'Xếp lịch trả lời',  buoc: [['Read', 'TRA_LOI.md'], ['Edit', 'lịch trả lời']] },
    ],
  },
  {
    tuKhoa: /viết|đăng|fanpage|tiktok|nội dung|chủ đề|ý tưởng|bài/i,
    dauRa: 'bai-dang.md',
    viec: [
      { phong: 'nghien-cuu',      ten: 'Nghiên cứu chủ đề', buoc: [['WebSearch', 'chủ đề'], ['Read', 'research/'], ['Write', 'ghi-chu.md']] },
      { phong: 'viet-bai',        ten: 'Viết bài fanpage',  buoc: [['Read', 'research/'], ['Write', 'content/bai-dang.md']] },
      { phong: 'kiem-duyet',      ten: 'Kiểm bài nháp',     buoc: [['Read', 'bai-dang.md'], ['Check', '7 điểm'], ['KẾT_QUẢ', 'PASS']] },
      { phong: 'dang-facebook',   ten: 'Đóng gói & đăng',   buoc: [['Read', 'KIEM.md'], ['Bash', 'post.mjs preview'], ['Bash', 'post.mjs publish']] },
    ],
  },
  {
    tuKhoa: /mạng|wifi|wi-fi|modem|router|thiết bị|máy tính|máy in|camera|server|sql|sao lưu|backup|website|web|domain|ssl|tài khoản|khoá|khóa|hệ thống|internet|switch|nas|mật khẩu|lỗi|it\b/i,
    dauRa: 'bao-cao-it.md',
    viec: [
      { phong: 'it', ten: 'Kiểm tra hệ thống IT', buoc: [['Read', 'shared/database.json'], ['Bash', 'kiểm tra modem & mạng'], ['Bash', 'kiểm tra website & Facebook'], ['Write', 'bao-cao-it.md']] },
    ],
  },
  {
    tuKhoa: /$^/, // không khớp → cả đội cùng làm
    dauRa: 'bao-cao.md',
    viec: [
      { phong: 'nghien-cuu',      ten: 'Nghiên cứu yêu cầu',  buoc: [['WebSearch', 'yêu cầu'], ['Read', 'research/'], ['Write', 'ghi-chu.md']] },
      { phong: 'viet-bai',        ten: 'Soạn nội dung',       buoc: [['Read', 'ghi-chu.md'], ['Write', 'bai-dang.md']] },
      { phong: 'kiem-duyet',      ten: 'Kiểm duyệt',          buoc: [['Read', 'bai-dang.md'], ['Check', '7 điểm'], ['KẾT_QUẢ', 'PASS']] },
      { phong: 'dang-facebook',   ten: 'Lên lịch đăng',       buoc: [['Read', 'KIEM.md'], ['Bash', 'post.mjs preview']] },
      { phong: 'do-so-lieu',      ten: 'Đo hiệu quả',         buoc: [['Read', 'reports/'], ['Bash', 'tính tỉ lệ tương tác'], ['Write', 'BAO_CAO.md']] },
      { phong: 'tra-loi-comment', ten: 'Trả lời comment',     buoc: [['Read', 'content/bình-luận'], ['Phân loại', '5 nhóm'], ['Write', 'TRA_LOI.md']] },
    ],
  },
];
export function chonKichBan(text) {
  const t = String(text).toLowerCase();
  const kb = KICH_BAN.find((k) => k.tuKhoa.test(t)) || KICH_BAN[KICH_BAN.length - 1];
  // IT kiểm tra theo từng điểm mạng (VP212, VP19MCT) — báo cáo riêng từng nơi
  const ma = (t.match(/vp212|vp19mct/) || [])[0];
  const skill = (t.match(/network-troubleshoot|personal-security-audit|startup-it-troubleshooting|network-security|network-config-validation|network-interface-health/) || [])[0];
  if (kb.dauRa === 'bao-cao-it.md' && skill && ma) {
    const ten = ma.toUpperCase();
    return {
      ...kb,
      dauRa: `IT_KIEM_TRA_${ten}_${skill}.md`,
      viec: [{ phong: 'it', ten: `${ten} · ${skill}`, buoc: [['Read', `.claude/skills/${skill}/SKILL.md`], ['Read', `reports/it-mang-${ten}-*.json`], ['Skill', skill], ['Write', `IT_KIEM_TRA_${ten}.md`]] }],
    };
  }
  if (kb.dauRa === 'bao-cao-it.md' && skill) {
    return {
      ...kb,
      dauRa: `bao-cao-${skill}.md`,
      viec: [{ phong: 'it', ten: `Chạy skill ${skill}`, buoc: [['Read', `.claude/skills/${skill}/SKILL.md`], ['Skill', skill], ['Write', 'bao-cao-it.md']] }],
    };
  }
  if (kb.dauRa === 'bao-cao-it.md' && ma) {
    const ten = ma.toUpperCase();
    return {
      ...kb,
      dauRa: `IT_KIEM_TRA_${ten}.md`,
      viec: [{ phong: 'it', ten: `Kiểm tra hệ thống IT — ${ten}`, buoc: [['Read', `reports/it-mang-${ten}-*.json`], ['Bash', `kiểm tra mạng ${ten}`], ['Write', `IT_KIEM_TRA_${ten}.md`]] }],
    };
  }
  return kb;
}
export const DS_AUTO = [
  'Soạn báo cáo tuần về bán hàng',
  'Viết bài đăng fanpage về trái cây theo mùa',
  'Trả lời comment hôm nay',
  'Kiểm tra hệ thống IT VP212',
];
