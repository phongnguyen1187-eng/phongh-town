/* Cấu hình Văn phòng PhongH: mặt bằng 18 phòng ban, nhân vật, màu — dữ liệu thật từ du-lieu.js */
import { PHONG_BAN } from './du-lieu.js';

export { PHONG_BAN, NGUON } from './du-lieu.js';
export const $ = (id) => document.getElementById(id);
export const cho = (ms) => new Promise((r) => setTimeout(r, ms));
export const rand = (a, b) => a + Math.random() * (b - a);
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- mặt bằng: 6 cột x 3 hàng = 18 phòng ---------- */
export const RONG = 11, SAU = 6.2, COT = [-30, -18, -6, 6, 18, 30], HANG = [-11.1, -2.5, 6.1];
export const DUONG_A = -6.8, DUONG_B = 1.8;

/* màu phòng ban (màu tươi) tối lại một chút cho sàn nhà đỡ chói */
const damSan = (hex, k = 0.34) => {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * k), g = Math.round(((n >> 8) & 255) * k), b = Math.round((n & 255) * k);
  return (r << 16) | (g << 8) | b;
};

// hang 0: cửa phía NAM (ra đường A) · hang 1: cửa phía BẮC (ra đường A) · hang 2: cửa phía BẮC (ra đường B)
export const PHONG = PHONG_BAN.map((pb, i) => ({
  id: pb.id, ten: pb.tenVi, tenEn: pb.ten, emoji: pb.emoji,
  cot: i % COT.length, hang: Math.floor(i / COT.length),
  mau: damSan(pb.mau), mauCss: pb.mau,
  agent: pb.nhanVat, nhanVat: pb.nhanVat, soAgent: pb.agents.length,
}));
for (const p of PHONG) {
  p.x = COT[p.cot];
  p.z = HANG[p.hang];
  p.cua = p.hang === 0 ? 'nam' : 'bac';
}
export const PHONG_MAP = Object.fromEntries(PHONG.map((p) => [p.id, p]));
export const PHONG_BAN_MAP = Object.fromEntries(PHONG_BAN.map((pb) => [pb.id, pb]));
export const layPhong = (id) => PHONG_MAP[id];
export const layPhongBan = (id) => PHONG_BAN_MAP[id];
export const cuaPhong = (p) => ({ x: p.x, z: p.cua === 'nam' ? p.z + SAU / 2 : p.z - SAU / 2 });
export const viTriBan = (p) => ({ x: p.x, z: p.z - 0.05 });

/* ---------- nhân vật: mỗi phòng ban một trưởng phòng (ảnh sinh riêng trong ./linh_vat/<id>.png) ---------- */
export const DOI = PHONG.map((p) => ({
  id: p.id, ten: p.ten, phong: p.id, sprite: p.id,
  mau: parseInt(p.mauCss.slice(1), 16), mauCss: p.mauCss,
}));
export const DOI_MAP = Object.fromEntries(DOI.map((d) => [d.id, d]));
export const TONG_AGENT = PHONG_BAN.reduce((s, pb) => s + pb.agents.length, 0);
