# Kiểm tra hệ thống IT — VP19MCT · Chi nhánh 2 — 2026-12-27

**Kết quả:** ⚠️ CẦN CHÚ Ý (có thiết bị offline) · **Kiểm lúc:** 2026-12-27 12:55 UTC

## 1. Kết quả nhanh

| Hạng mục | Kết quả | Trạng thái |
|---|---|---|
| Thiết bị mạng | 17/19 online · 2 offline | ⚠️ Cần chú ý |
| Cảnh báo | 1 cảnh báo đang mở | ⚠️ Cần chú ý |
| Máy khách đang nối | 55 thiết bị (wi-fi 28 · có dây 26) | ✅ OK |
| WAN | 2 cổng bình thường | ✅ OK |

## 2. Chi tiết

### 🖧 VP19MCT · Chi nhánh 2 — thiết bị mạng (Ruijie Cloud · dự án Tonyq2kho)

- Tổng **19** thiết bị: **17 online · 2 offline**.
- Gateway: 1/1 · Switch: 6/8 · AP: 10/10.
- Theo model: AP720-L 1/1 · EG710XS 1/1 · ES208GC 1/2 · ES209GC-P 2/2 · ES216GC2MS 1/1 · ES220GS-P 0/1 · ES224GC2MS 2/2 · RAP2200(E) 1/1 · RAP2260(G) 4/4 · RAP6262(G) 4/4.

**Thiết bị offline:**

- ⚠️ **SwitchcameraTT** (ES220GS-P · IP 172.21.84.171) — online lần cuối 2026-08-18 13:58 (giờ VN)
- ⚠️ **SwL2_1** (ES208GC · IP 172.21.19.47) — online lần cuối 2026-12-27 18:54 (giờ VN)

### 📱 Máy khách đang nối

- **55 thiết bị**: Smartphone 24 · PC 18 · Office devices 9 · Network Devices 1 · IoT devices 1 · Other 2.
- Kiểu kết nối: Wi-Fi 28 (2.4GHz 2 · 5GHz 26) · có dây 26 · không rõ 1.
- Cao điểm 24h qua: **81 thiết bị** lúc 2026-12-27 15:50 (giờ VN, đang hoạt động 62).

### 🌐 WAN & lưu lượng

- Cổng WAN bình thường: WAN, WAN1.
- Lúc kiểm (2026-12-27 20:30:00 giờ VN): tải xuống **7.5 Mbps** · tải lên 0.8 Mbps · cao điểm 24h: 123.2 Mbps.

### 🔔 Cảnh báo

- Đang mở: **1** cảnh báo.

## 3. Đề xuất

*(đề xuất, không phải kết luận)*

- **Cần người có quyền làm:** kiểm tra nguồn điện / dây mạng / thiết bị của **SwitchcameraTT** (ES220GS-P) tại chi nhánh — đang offline từ 2026-08-18 13:58.
- **Cần người có quyền làm:** kiểm tra nguồn điện / dây mạng / thiết bị của **SwL2_1** (ES208GC) tại chi nhánh — đang offline từ 2026-12-27 18:54.

### Nguồn

- Ruijie Cloud (giao diện macc5) — dự án **Tonyq2kho**, chia sẻ từ hieu@minhnguyen.com.vn · chỉ đọc.

## Nguồn kiểm tra & thời điểm

- Thời điểm kiểm: 2026-12-27 12:55 UTC · ngày 2026-12-27.
- Lệnh: `node tools\it-kiem-soat-mang.mjs --mang=VP19MCT` — cấu hình `tools/it-mang.json`.
- Số liệu JSON: `reports/it-mang-VP19MCT-2026-12-27.json`.
- Chỉ đọc — không đổi cấu hình thiết bị.
