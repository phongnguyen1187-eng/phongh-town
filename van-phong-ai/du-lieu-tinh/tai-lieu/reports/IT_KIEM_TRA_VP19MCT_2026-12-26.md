# Kiểm tra hệ thống IT — VP19MCT · Chi nhánh 2 — 2026-12-26

**Kết quả:** ⚠️ CẦN CHÚ Ý (có thiết bị offline) · **Kiểm lúc:** 2026-12-26 09:21 UTC

## 1. Kết quả nhanh

| Hạng mục | Kết quả | Trạng thái |
|---|---|---|
| Thiết bị mạng | 18/19 online · 1 offline | ⚠️ Cần chú ý |
| Cảnh báo | 0 cảnh báo đang mở | ✅ OK |
| Máy khách đang nối | 115 thiết bị (wi-fi 61 · có dây 45) | ✅ OK |
| WAN | 2 cổng bình thường | ✅ OK |

## 2. Chi tiết

### 🖧 VP19MCT · Chi nhánh 2 — thiết bị mạng (Ruijie Cloud · dự án Tonyq2kho)

- Tổng **19** thiết bị: **18 online · 1 offline**.
- Gateway: 1/1 · Switch: 7/8 · AP: 10/10.
- Theo model: AP720-L 1/1 · EG710XS 1/1 · ES208GC 2/2 · ES209GC-P 2/2 · ES216GC2MS 1/1 · ES220GS-P 0/1 · ES224GC2MS 2/2 · RAP2200(E) 1/1 · RAP2260(G) 4/4 · RAP6262(G) 4/4.

**Thiết bị offline:**

- ⚠️ **SwitchcameraTT** (ES220GS-P · IP 172.21.84.171) — online lần cuối 2026-08-18 13:58 (giờ VN)

### 📱 Máy khách đang nối

- **115 thiết bị**: Smartphone 61 · PC 35 · Office devices 12 · IoT devices 3 · Network Devices 1 · Smartwatch 1 · Other 2.
- Kiểu kết nối: Wi-Fi 61 (2.4GHz 4 · 5GHz 57) · có dây 45 · không rõ 9.
- Cao điểm 24h qua: **109 thiết bị** lúc 2026-12-26 11:00 (giờ VN, đang hoạt động 91).

### 🌐 WAN & lưu lượng

- Cổng WAN bình thường: WAN, WAN1.
- Lúc kiểm (2026-12-26 17:00:00 giờ VN): tải xuống **13.2 Mbps** · tải lên 1.3 Mbps · cao điểm 24h: 51.7 Mbps.

### 🔔 Cảnh báo

- Đang mở: **0** cảnh báo.

## 3. Đề xuất

*(đề xuất, không phải kết luận)*

- **Cần người có quyền làm:** kiểm tra nguồn điện / dây mạng / thiết bị của **SwitchcameraTT** (ES220GS-P) tại chi nhánh — đang offline từ 2026-08-18 13:58.

### Nguồn

- Ruijie Cloud (giao diện macc5) — dự án **Tonyq2kho**, chia sẻ từ hieu@minhnguyen.com.vn · chỉ đọc.

## Nguồn kiểm tra & thời điểm

- Thời điểm kiểm: 2026-12-26 09:21 UTC · ngày 2026-12-26.
- Lệnh: `node tools\it-kiem-soat-mang.mjs --mang=VP19MCT` — cấu hình `tools/it-mang.json`.
- Số liệu JSON: `reports/it-mang-VP19MCT-2026-12-26.json`.
- Chỉ đọc — không đổi cấu hình thiết bị.
