# Nội quy thị trấn 3D — PhongH Town

Dự án này dựng **một thị trấn isometric 3D chạy trong trình duyệt**, mỗi công trình là **một phòng trong đội AI marketing** của `marketing-ai-agent/`.

## 1. Nguyên tắc làm việc

- **Mỗi lần tôi giao đúng một việc.** Làm xong việc đó rồi dừng, báo tôi xem. Đừng tự nhảy sang việc kế tiếp.
- **Đừng đổi bố cục** (vị trí lâu đài, đường cầu vông, ô màu của từng phòng) nếu tôi chưa yêu cầu. Các câu lệnh trong `CAU-LENH.md` có câu nào nói rõ "không sửa bố cục" thì giữ nguyên.
- **Mọi mô hình 3D phải có giấy phép rõ ràng.** Tải mô hình từ đâu, thuộc bộ nào, giấy phép gì → ghi vào `NGUON.md`. Không dùng mô hình không rõ nguồn gốc.
- **Ưu tiên nguồn CC0** (Kenney, KayKit). Không cần sửa pháp lý, không cần ghi nguồn — nhưng vẫn ghi vào `NGUON.md` cho dễ tra.

## 2. Cấu trúc thư mục

| Thư mục / file | Chứa gì |
|---|---|
| `index.html` | Toàn bộ thị trấn (Three.js). **Claude Code tạo file này ở Bước 1.** |
| `mo_hinh/` | Mô hình 3D (GLB/GLTF) của Kenney / KayKit. Bạn tải vào, Claude Code chỉ đọc. |
| `linh_vat_goc/` | Ảnh nhân vật nền một màu (do bạn tạo hoặc tải). |
| `linh_vat_moi/` | Ảnh PNG nền trong suốt sau khi xoá nền. Claude Code tạo ra. |
| `anh_minh_hoa/` | Ảnh minh họa phong cách isometric. |
| `anh_mau/` | Ảnh tham chiếu bố cục bạn muốn (`thi-tran-mau.png`). Claude Code **đọc** để bắt chước bố cục. |
| `output/` | Video/ảnh xuất ra. |
| `NGUON.md` | Nguồn + giấy phép của từng mô hình/ảnh. Bắt buộc có. |
| `CAU-LENH.md` | 9 câu lệnh dùng để dựng, theo đúng thứ tự. |

## 3. Bảy công trình trong thị trấn

Mỗi phòng của đội agent là một ngôi nhà có bảng tên, và tên file nhân vật phải **trùng tên phòng**:

| Công trình | Phòng trong `marketing-ai-agent/` |
|---|---|
| Nghiên cứu | `agents/nghien-cuu/` |
| Viết bài | `agents/viet-bai/` |
| Kiểm duyệt | `agents/kiem-duyet/` |
| Đăng Facebook | `agents/dang-facebook/` |
| Đo số liệu | (chưa tạo — sẽ là `agents/do-so-lieu/`) |
| Trả lời comment | (chưa tạo) |
| Chợ trái cây | (cửa hàng của TONY FRUIT — chỉ để trang trí) |

Ở giữa đảo: **lâu đài tên Claude Code**.

Tên file nhân vật (không dấu, không space), ví dụ `nghien-cuu.png`, `viet-bai.png`, `kiem-duyet.png`, `dang-facebook.png`, `do-so-lieu.png`, `tra-loi-comment.png`, `cho-trai-cay.png`.

## 4. Chạy thị trấn

Máy này **không có Python**. Dùng server tĩnh đi kèm:

```
node tools/serve.mjs
```

→ mở <http://localhost:3421/>

Các lệnh trong `CAU-LENH.md` yêu cầu "chạy lên và gửi mình đường link" — hãy chạy `node tools/serve.mjs` ở chế độ nền rồi báo link.

## 5. Khi gặp lỗi

Nếu thị trấn không hiện trong trình duyệt, báo lỗi thật (dán nguyên văn thông báo trên màn hình), tìm nguyên nhân, sửa, rồi tóm tắt lại **ngắn gọn một câu** lỗi nằm ở đâu. Không sửa mò.

## 6. Giữ gìn

- Không ghi đè `mo_hinh/` (tài nguyên tải về, tải lại mất thời gian).
- Không xoá `linh_vat_moi/`.
- Mọi thay đổi bố cục phải báo tôi trước.
