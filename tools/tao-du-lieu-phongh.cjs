/**
 * Sinh du-lieu.js cho Văn phòng PhongH từ repo GitHub msitarzewski/agency-agents (MIT).
 *
 *   node tools/tao-du-lieu-phongh.cjs [thu-muc-repo]
 *
 * Không có tham số thì dùng bản đã tải sẵn ở %TEMP%\agency-agents-src\... (xem README mục 2).
 * Chỉ đọc file .md — KHÔNG chạy script nào trong repo đó.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'phongh-office', 'du-lieu.js');
const MAC_DINH = 'C:/Users/IT-S/AppData/Local/Temp/agency-agents-src/msitarzewski-agency-agents-20fd2f1';
const SRC = process.argv[2] || process.env.AGENCY_SRC || MAC_DINH;

/* tên tiếng Việt + emoji + nhân vật (ảnh trong ../linh_vat_moi) cho từng phòng ban */
const VI = {
  'academic':           ['Học thuật', '🎓', 'nghien-cuu'],
  'design':             ['Thiết kế', '🎨', 'viet-bai'],
  'engineering':        ['Kỹ thuật', '💻', 'it'],
  'finance':            ['Tài chính', '💰', 'do-so-lieu'],
  'game-development':   ['Phát triển game', '🎮', 'viet-bai'],
  'gis':                ['Bản đồ GIS', '🗺️', 'chinh'],
  'healthcare':         ['Y tế', '🩺', 'kiem-duyet'],
  'marketing':          ['Marketing', '📣', 'dang-facebook'],
  'paid-media':         ['Quảng cáo trả phí', '🎯', 'do-so-lieu'],
  'product':            ['Sản phẩm', '📦', 'chinh'],
  'project-management': ['Quản lý dự án', '📋', 'dieu-phoi'],
  'research':           ['Nghiên cứu', '🔎', 'nghien-cuu'],
  'sales':              ['Kinh doanh', '📈', 'giam-doc'],
  'security':           ['An ninh mạng', '🛡️', 'it'],
  'spatial-computing':  ['Điện toán không gian', '🧊', 'dang-facebook'],
  'specialized':        ['Chuyên biệt', '✨', 'cho-trai-cay'],
  'support':            ['Hỗ trợ', '🛟', 'tra-loi-comment'],
  'testing':            ['Kiểm thử', '🧪', 'kiem-duyet'],
};

if (!fs.existsSync(path.join(SRC, 'divisions.json'))) {
  console.error('Không thấy repo agency-agents ở: ' + SRC);
  console.error('Tải về: gh api repos/msitarzewski/agency-agents/tarball/main > repo.tar.gz rồi giải nén vào %TEMP%\\agency-agents-src');
  process.exit(2);
}

const divMeta = JSON.parse(fs.readFileSync(path.join(SRC, 'divisions.json'), 'utf8')).divisions;
const commit = (path.basename(SRC).match(/-([0-9a-f]{7,40})$/) || [])[1] || 'main';

const phongBan = [];
let tong = 0;
for (const [id, meta] of Object.entries(divMeta)) {
  const vi = VI[id] || [meta.label, '📁', 'nghien-cuu'];
  const dir = path.join(SRC, id);
  const agents = fs.readdirSync(dir).filter((f) => f.endsWith('.md')).sort().map((f) => {
    const txt = fs.readFileSync(path.join(dir, f), 'utf8');
    const m = txt.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (!m) return null;
    const fm = {};
    for (const line of m[1].split(/\r?\n/)) {
      const mm = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
      if (mm) fm[mm[1]] = mm[2].replace(/^["']|["']$/g, '').trim();
    }
    if (!fm.name) return null;
    return { slug: f.replace(/\.md$/, ''), ten: fm.name, moTa: fm.description || '', vibe: fm.vibe || '', emoji: fm.emoji || '', file: id + '/' + f };
  }).filter(Boolean);
  phongBan.push({ id, ten: meta.label, tenVi: vi[0], emoji: vi[1], nhanVat: vi[2], mau: meta.color, agents });
  tong += agents.length;
  console.log(`${id.padEnd(20)} ${String(agents.length).padStart(3)}  ${vi[0]}`);
}

const ngay = new Date().toISOString().slice(0, 10);
const dau = `/* TỰ ĐỘNG SINH bởi tools/tao-du-lieu-phongh.cjs — đừng sửa tay.\n   Nguồn: https://github.com/msitarzewski/agency-agents (MIT) · ${commit} · ${ngay} · ${tong} agent / ${phongBan.length} phòng ban */\n`;
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT,
  dau +
  `export const NGUON = ${JSON.stringify({ repo: 'msitarzewski/agency-agents', nhanh: 'main', commit, ngay, giayPhep: 'MIT', soAgent: tong, soPhongBan: phongBan.length }, null, 1)};\n` +
  `export const PHONG_BAN = ${JSON.stringify(phongBan, null, 1)};\n`, 'utf8');
console.log(`\nĐã ghi phongh-office/du-lieu.js — ${tong} agent, ${phongBan.length} phòng ban, commit ${commit}`);
