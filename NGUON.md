# NGUON.md — nguồn và giấy phép

Ghi lại mọi tài nguyên dùng trong thị trấn. **Bước 2 của quy trình yêu cầu Claude Code tự cập nhật file này** mỗi khi thêm mô hình mới.

---

## 1. Mô hình 3D — Kenney (giấy phép CC0)

Nguồn: <https://kenney.nl> · Tải ngày 21/12/2026 · **CC0 1.0 Universal (public domain)**

> CC0 = công cộng. Dùng thương mại, sửa đổi, bán lại **không cần xin phép và không bắt buộc ghi nguồn**. Ghi vào đây chỉ để sau này không phải tra lại.

| Thư mục | Bộ gốc | Trang | Nội dung | Số model |
|---|---|---|---|---|
| `mo_hinh/CityKitSuburban/` | City Kit (Suburban) | <https://kenney.nl/assets/city-kit-suburban> | Nhà dân, nhà phố, cây, hàng rào, đường phố isometric | 40 GLB |
| `mo_hinh/CityKitCommercial/` | City Kit (Commercial) | <https://kenney.nl/assets/city-kit-commercial> | Cửa hàng, quán ăn, tòa nhà, biển hiệu, xe | 41 GLB |
| `mo_hinh/NatureKit/` | Nature Kit | <https://kenney.nl/assets/nature-kit> | Cây, ghế đá, đường, nước, đá, thú, 1316 ảnh isometric dựng sẵn | 329 GLB |
| `mo_hinh/MiniCharacters1/` | Mini Characters 1 | <https://kenney.nl/assets/mini-characters-1> | Nhân vật 3D low-poly (dự phòng, dùng khi không muốn dùng sprite 2D) | 43 GLB |

Mỗi bộ kèm sẵn `License.txt` bên trong thư mục — **không sửa file đó**.

### 1a. Mô hình thật đang dùng trong thị trấn (Bước 5 — 21/12/2026)

Tất cả đều là **Kenney, CC0**. Nạp bằng `GLTFLoader` trong `index.html` (khai báo ở `DS_MO_HINH`).

**Nhà cho 3 kiểu isometric** — bộ City Kit (Suburban), mỗi phòng một kiểu nhà, mái được tô lại màu của phòng:

| Phòng | File mô hình | Bộ |
|---|---|---|
| Nghiên cứu | `building-type-a.glb` | City Kit (Suburban) |
| Viết bài | `building-type-c.glb` | City Kit (Suburban) |
| Kiểm duyệt | `building-type-e.glb` | City Kit (Suburban) |
| Đăng Facebook | `building-type-g.glb` | City Kit (Suburban) |
| Đo số liệu | `building-type-q.glb` | City Kit (Suburban) |
| Trả lời comment | `building-type-s.glb` | City Kit (Suburban) |
| Chợ trái cây | `building-type-m.glb` | City Kit (Suburban) |

**Căn cứ mặt trăng** — bộ Nature Kit:

| Dùng để | File mô hình |
|---|---|
| Đá trên mặt trăng | `rock_largeA/B/E`, `rock_smallA/D`, `rock_tallA` |
| Núi ở chân trời | `cliff_large_rock` |
| Cây xanh trên sàn | `plant_bushLarge`, `tree_small`, `tree_default`, `tree_oak`, `tree_blocks` |
| Biển chỉ dẫn ở Chợ trái cây | `sign` |
| Hình chiếu hologram ở sàn giữa | `statue_obelisk` (tô xanh lục, làm hologram) |

**Chưa dùng tới** (vẫn nằm trong `mo_hinh/`, tải sẵn để dùng sau): toàn bộ City Kit (Commercial), Mini Characters 1, và phần còn lại của Nature Kit.

**Dựng thủ công bằng code** (Kenney không có): bàn, ghế, bàn họp, kệ sách, tủ server, màn hình, đèn, lan can, cầu nối, sàn lục giác, tàu đáp, đài ăng-ten, lâu đài Claude Code. Không dùng tài nguyên nào ngoài code.

---

## 2. Nhân vật 2D — sinh bằng AI (MiniMax Image-01)

| File | Nguồn | Giấy phép |
|---|---|---|
| `linh_vat_goc/*.jpg` | Sinh bằng **MiniMax Image-01** (`image-01`) qua API `api.minimax.io`, ngày 21/12/2026 | Sản phẩm của tài khoản đang dùng — dùng thương mại với tài khoản trả phí |
| `linh_vat_moi/*.png` | Xử lý từ ảnh gốc: xoá nền cyan + cân bằng màu + cắt/chuẩn hoá khung 1024×1024 | Như trên |

Prompt gốc (lấy từ `CAU-LENH.md` Bước 3) + phụ kiện riêng cho từng phòng:

| File | Phụ kiện thêm vào prompt |
|---|---|
| `nghien-cuu` | kính lúp + bảng ghi chép |
| `viet-bai` | cây bút chì |
| `kiem-duyet` | mắt kín một bên, khoanh tay |
| `dang-facebook` | tai nghe có micro |
| `do-so-lieu` | khăn đầu in biểu đồ + kính lúp nhỏ |
| `tra-loi-comment` | bong bóng thoại trắng |
| `cho-trai-cay` | mũ rổ hình giỏ + quả táo + giỏ mây |
| `giam-doc` | mũ miện vàng nhỏ + cặp da (sinh 25/12/2026, cho `van-phong-ai/`) |
| `dieu-phoi` | tai nghe có micro + đồng hồ tròn, tay chỉ về phía trước (sinh 25/12/2026, cho `van-phong-ai/`) |
| `chinh` | mũ lưỡi trai nhỏ + túi đeo chéo đựng thư (sinh 25/12/2026, cho `van-phong-ai/`) |
| `it` | kính tròn nhỏ + tai nghe, cầm cờ lê bạc và laptop (sinh 25/12/2026, cho phòng IT trong `van-phong-ai/`) |

**Lưu ý khi sinh lại:** nền phải là **cyan (#00FFFF)** — không dùng magenta hay xanh lá, MiniMax sẽ dịch màu và hắt màu lên thân nhân vật. Nền trắng cũng không dùng được vì MiniMax cho ra backdrop kem ấm, trùng màu lông.

---

## 3. Ảnh tham chiếu bố cục

| File | Nguồn | Giấy phép |
|---|---|---|
| `anh_mau/thi-tran-mau.png` | Sinh bằng **MiniMax Image-01**, ngày 21/12/2026 | Như trên |

Đây là ảnh **tham chiếu để bắt chước bố cục** (lâu đài ở giữa, đường cầu vông, ô màu riêng cho mỗi phòng) — không nhúng vào thị trấn.

---

## 4. Ảnh minh họa (Bước 6 — đã làm 24/12/2026)

Sinh bằng **MiniMax Image-01** (`image-01`) qua API `api.minimax.io`, ngày 24/12/2026 — cùng tài khoản và giấy phép như ảnh nhân vật ở mục 2.

| File | Nội dung |
|---|---|
| `anh_minh_hoa_goc/nghien-cuu.jpg` | Bàn có kính lúp, chồng sách, quả địa cầu |
| `anh_minh_hoa_goc/viet-bai.jpg` | Bàn viết, sổ mở, bút chì, tách trà |
| `anh_minh_hoa_goc/kiem-duyet.jpg` | Bàn có bảng kiểm + con dấu |
| `anh_minh_hoa_goc/dang-facebook.jpg` | Điện thoại có trái tim + máy bay giấy |
| `anh_minh_hoa_goc/do-so-lieu.jpg` | Biểu đồ cột 3D + mũi tên |
| `anh_minh_hoa_goc/tra-loi-comment.jpg` | Bong bóng chat + tai nghe |
| `anh_minh_hoa_goc/cho-trai-cay.jpg` | Sạp trái cây có mái kẻ sọc |
| `anh_minh_hoa_goc/vao-cua-thi-tran.jpg` | Cổng chào + đèn lồng |
| `anh_minh_hoa_goc/hop-qua.jpg` | Giỏ quà trái cây + nơ hồng |
| `anh_minh_hoa_goc/xe-giao-hang.jpg` | Xe giao hàng màu bạc hà |

`anh_minh_hoa/*.png` là bản đã xoá nền cyan + chuẩn hoá khung 1024×1024 (nội dung chiếm 80% khung).

**Không dùng ảnh từ Pexels** như câu lệnh gốc của video — máy này không có công cụ image-to-image nên sinh thẳng ảnh isometric cùng tông màu thị trấn.

---

## 5. Nội thất Văn phòng PhongH — Kenney Furniture Kit (CC0)

Nguồn: <https://kenney.nl/assets/furniture-kit> (Furniture Kit 2.0) · **CC0 1.0 Universal** · tải ngày 26/12/2026 · lưu ở `phongh-office/mo_hinh/FurnitureKit/` (25 file GLB + `License.txt`).

Dùng 23 mẫu: `desk`, `deskCorner`, `chairDesk`, `chairModernCushion`, `chairRounded`, `computerKeyboard`, `computerMouse`, `laptop`, `lampRoundTable`, `plantSmall1-3`, `pottedPlant`, `bookcaseOpen`, `bookcaseClosedWide`, `rugRounded`, `rugRectangle`, `loungeDesignSofa`, `loungeChair`, `sideTable`, `trashcan`, `speakerSmall`, `tableCoffeeGlass`. Màu được tô lại trong code (`phongh-office/canh.js`): gỗ óc chó, kim loại đồng brass, vải nỉ theo màu phòng ban.

Cảnh 3D cũng dùng thêm **RoomEnvironment** từ three.js examples (MIT, <https://github.com/mrdoob/three.js>) — chép ở `vendor/addons/environments/RoomEnvironment.js` — để tính phản chiếu môi trường cho kính/kim loại. Sàn gỗ, màn hình số liệu, logo sân PHONGH vẽ bằng canvas trong code, không dùng ảnh ngoài.

---

## 7. Không dùng gì

- Không dùng mô hình, ảnh hay nhạc không rõ giấy phép.
- Không dùng ảnh chụp người thật từ mạng.
- Không lấy asset từ Steam/itch.io bản trả phí.

---

## 6. Dữ liệu Văn phòng PhongH (`phongh-office/`) — agency-agents (MIT)

Nguồn: <https://github.com/msitarzewski/agency-agents> · giấy phép **MIT** · commit `20fd2f1` · lấy ngày 25/12/2026 (theo clip TikTok `@thaihuyai` 7703555135200365844).

| Dữ liệu | Lấy từ |
|---|---|
| 18 phòng ban (tên, màu, icon, thứ tự) | `divisions.json` của repo |
| 269 agent (tên, mô tả, vibe, emoji, đường dẫn file) | frontmatter YAML của từng file `.md` trong 18 thư mục phòng ban |
| Tên tiếng Việt + emoji + nhân vật của mỗi phòng ban | bảng `VI` trong `tools/tao-du-lieu-phongh.cjs` |
| Trưởng phòng (nhân vật 3D) | **18 ảnh sinh riêng** 26/12/2026 bằng MiniMax Image-01 (cùng tài khoản/giấy phép mục 2, nền cyan #00FFFF) → `phongh-office/linh_vat/<id>.png` (gốc `phongh-office/linh_vat_goc/*.jpg`, gitignored). Script `phongh-office/tools/gen-nhan-vat.mjs` (phong cách 26/12/2026 lần 2: **nữ doanh nhân thanh lịch** — suit navy kẻ sọc, sơ mi trắng cổ cao, khăn satin đồng, tóc bob; phụ kiện theo phòng ban: mũ tốt nghiệp, kính gọng vàng+kẹp tài liệu, laptop+cờ lê, máy tính vàng, headset+tay cầm game, bản đồ+kính la bàn, áo bác sĩ+ống nghe, loa đồng, bia ngắm, hộp quà, bảng kẹp+đồng hồ, kính lúp+sổ, cặp da+ghim cà vạt, huy hiệu khiên+chìa, kính VR+khối lập phương, đũa phép+hộp đồ nghề, headset+phao, kính bảo hộ+becher). Xoá nền bằng `tools/xoa-nen.cjs --src=phongh-office/linh_vat_goc --dest=phongh-office/linh_vat --names=... --no-balance` |
| Ba.js + OrbitControls | `vendor/` (xem README chính) |

File sinh ra: `phongh-office/du-lieu.js`. Nút "Đọc file .md" tải nguyên văn từ `raw.githubusercontent.com` (không chép nội dung repo vào dự án).

**Thuê phòng ban (26/12/2026):** nút "Thuê phòng ban" tải file `.md` thật của agent từ GitHub (commit `20fd2f1`, vẫn giấy phép MIT của repo gốc) vào `D:\MCP GOOGLE\.claude\agents\phongh\<slug>.md` để dùng làm subagent Claude Code; có cache ở `phongh-office/du-lieu/md-cache/` (gitignored). Chỉ đổi frontmatter còn `name` (slug) + `description`; giữ nguyên nội dung body của repo.
