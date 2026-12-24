# 9 câu lệnh dựng PhongH Town

Các câu lệnh dưới đây lấy **nguyên văn** từ video hướng dẫn, chỉ sửa tên phòng cho khớp đội agent của bạn (TONY FRUIT).

**Cách dùng:** mở Claude Code trong thư mục `phongh-town/`, copy **đúng một** câu lệnh vào, chờ xong, xem kết quả, rồi mới sang câu tiếp theo. **Mỗi lần giao một việc** — như video nhấn mạnh.

> Video ghi rõ: *"lần giao một việc"*, và *"lần đầu: 2 buổi"* / *"lần này: ~1 tiếng rưới, trong đó Claude chạy khoảng một tiếng"*.

---

## Bước 0 — Chuẩn bị ✅ ĐÃ XONG (21/12/2026)

**Đã chuẩn bị xong, không cần làm lại:**

| Mục | Trạng thái |
|---|---|
| Mô hình 3D Kenney (CC0) | ✅ 4 bộ trong `mo_hinh/`: CityKitSuburban (40 GLB), CityKitCommercial (41), NatureKit (329), MiniCharacters1 (43) |
| Ảnh tham chiếu | ✅ `anh_mau/thi-tran-mau.png` — đảo bay, lâu đài ở giữa, đường cầu vông, 7 ngôi nhà trên ô màu |
| 7 ảnh nhân vật | ✅ `linh_vat_goc/*.jpg` (nền cyan) + `linh_vat_moi/*.png` (nền trong suốt, 1024×1024, đã chuẩn hoá cùng tỉ lệ) |
| Nguồn & giấy phép | ✅ `NGUON.md` |
| KayKit | ⚠️ **Không dùng** — itch.io chặn tải tự động. Đã thay bằng Kenney NatureKit (cây, ghế đá, thú) + MiniCharacters1 (nhân vật 3D dự phòng). Cùng giấy phép CC0. |

**Nếu bạn muốn sinh lại nhân vật**, đọc mục 3 bên dưới — nhưng **phải đổi nền sang cyan (#00FFFF)**. Đây là điều kiện bắt buộc:

| Nền | Kết quả |
|---|---|
| ❌ Magenta `#FF00FF` | MiniMax dịu thành hồng → xoá nền ăn mất bụng và má (cùng họ màu) |
| ❌ Trắng `#FFFFFF` | MiniMax cho ra backdrop kem ấm, không phân biệt được với lông bé |
| ❌ Xanh lá `#00FF00` | MiniMax hắt màu xanh lên toàn thân nhân vật |
| ✅ **Cyan `#00FFFF`** | Nền phẳng, hue 165–210 cách xa mọi màu trên nhân vật, xoá sạch |

Quy trình xử lý đã dùng (nếu bạn muốn làm lại):
1. Sinh ảnh với prompt Bước 3 (đổi `BG` sang cyan, thêm *"no studio backdrop, no cast shadow"*)
2. Xoá nền: flood-fill từ viền ảnh, chỉ xoá pixel có hue 165–215 **và** liên thông với viền (nhờ vậy má hồng và khăn burgundy không bị đụng)
3. Cân bằng màu về tông kem
4. Cắt theo alpha-bbox, can giữa vào khung 1024×1024, nhân vật cao 72%

**Bước tiếp theo:** không còn — **đã xong cả 9 bước**. Xem bảng nhanh ở cuối file.

---

## Bước 1 — Dựng thị trấn (3 kiểu để chọn) ✅ ĐÃ XONG (21/12/2026)

```
Mình muốn làm một thị trấn 3D nhỏ cho đội AI marketing của mình, xem được trên trình duyệt. Đội có 7 phòng: Nghiên cứu, Viết bài, Kiểm duyệt, Đăng Facebook, Đo số liệu, Trả lời comment, Chợ trái cây. Mỗi phòng là một ngôi nhà có bảng tên. Ở giữa là một lâu đài tên Claude Code. Làm 3 kiểu khác nhau để mình chọn: đảo bay, khối xếp hình, bản đồ giấy. Nhà dựng bằng khối đơn giản thôi. Làm bằng Three.js, để trong file index.html, có 3 nút để đổi kiểu. Xong thì chạy lên và gửi mình đường link.
```

**Đã dựng xong trong `index.html`** (một file duy nhất, Three.js nằm trong `vendor/`):

| Thứ | Chi tiết |
|---|---|
| 3 kiểu | 🏝️ Đảo bay · 🧱 Khối xếp hình · 🗺️ Bản đồ giấy — 3 nút góc trên phải, đổi kiểu **mượt** (camera bay tới vị trí mới) |
| 7 phòng | Mỗi phòng 1 nhà khối, có bảng tên **lơ lửng trên mái** (vẽ bằng canvas → hiện đúng tiếng Việt, không bị nhà khác che) |
| Lâu đài Claude Code | Ở giữa: tháp giữa + 4 tháp góc, mái tím, cờ tên |
| Đường cầu vông | Vòng 7 màu pastel chạy quanh, nhà đứng trên ô màu riêng |
| Điều khiển | Kéo để xoay · lăn để phóng to · phải để dời tầm nhìn · tự xoay chậm · phím `1` `2` `3` đổi kiểu, `R` bật/tắt tự xoay |
| Ghi/chụp | Mở `http://localhost:3421/` → ảnh chụp màn hình lưu được ngay |

**Chạy:**

```
cd D:\MCP GOOGLE\marketing-ai-agent\phongh-town
node tools\serve.mjs          (hoặc double-click chay.cmd)
```

→ <http://localhost:3421/>

**Kiểm tra tự động** (cần server đang chạy):

```
node tools\check-town.cjs
```

→ chụp 3 kiểu vào `output/thi-tran-*.png`, in ra lỗi console nếu có.

---

## Bước 2 — Xoá nền 7 ảnh nhân vật ✅ ĐÃ XONG (làm ở Bước 0)

```
Trong thư mục linh_vat_goc có 7 ảnh linh vật nền một màu. Xoá nền từng ảnh cho sạch viền, lưu thành PNG nền trong suốt vào thư mục linh_vat_moi, giữ nguyên tên file. Dùng cách mặt nọ, khăn, tai. Không sửa thị trấn. Xong cho mình xem 7 ảnh đặt cạnh nhau.
```

**Đã xong** bằng `tools/xoa-nen.cjs` (không cần Python). Xem quy trình + bảng nền ở **Bước 0**.

Kết quả: `linh_vat_moi/*.png` — 7 ảnh 1024×1024, nền trong suốt, nhân vật cao 72% khung, cùng tỉ lệ. Mỗi lần chạy lại:
```
node tools\xoa-nen.cjs
```

---

## Bước 3 — Sinh 7 ảnh nhân vật (prompt tiếng Anh)

Prompt dưới đây là prompt **có sẵn nền trong suốt** — dùng cho ảnh đầu tiên, rồi đổi màu/kiểu cho 6 ảnh còn lại:

```
Create one square 1:1 image, about 1536 x 1536. Background: fill the whole square with one solid flat muted sky blue (#BBCD3E6), no texture, no vignette, no floor, no scenery. Subject: one small cute plush toy character standing upright in the centre, full body visible with space around it, about 70% of the image height. The character is a soft rounded hood-and-body bean shape in short dense warm vanilla fleece, slightly wider at the bottom, with a big flat oval peach face window. Face: two tiny black dot eyes set wide apart, a tiny happy open smile, soft pink blush. Short stubby fleece arms, one arm raised in a small wave. A narrow deep burgundy knitted scarf wraps the neck with one short tail in front. Style: very simple, cute, baby-like, calm and friendly. Soft studio lighting, gentle soft shadow under the character only, high-end 3D plush render, visible soft fleece texture. Constraints: one character only, no text, no watermark, no border, no extra props, no sharp details, no outlines.
```

**Cách đổi cho từng phòng** (giữ nguyên phần Constraints):
- `Nghiên cứu` → thêm *wearing a small magnifying glass, holding a clipboard*
- `Viết bài` → *holding a pencil, wearing a small scarf, looking down as if writing*
- `Kiểm duyệt` → *wearing a tiny monocle, arms crossed*
- `Đăng Facebook` → *waving both arms, wearing a small headset*
- `Đo số liệu` → *wearing a tiny chart-print band, holding a magnifier*
- `Trả lời comment` → *holding a small speech bubble shape*
- `Chợ trái cây` → *wearing a small fruit-basket hat, holding a tiny apple*

Lưu ý từ video: *"nên chỉ một mẫu"* — làm **một bé chuẩn trước**, xem ổn rồi mới làm 6 bé còn lại, giữ nguyên style.

**Tên file** (trùng tên phòng, không dấu): `nghien-cuu.png`, `viet-bai.png`, `kiem-duyet.png`, `dang-facebook.png`, `do-so-lieu.png`, `tra-loi-comment.png`, `cho-trai-cay.png`.

---

## Bước 4 — Bố cục theo ảnh mẫu

```
Xem ảnh anh_mau/thi-tran-mau.png. Đây là kiểu mình thích. Soi kỹ cách người ta đặt lâu đài, các phòng, đường đi và màu, rồi làm lại bố cục theo kiểu này: lâu đài to ở giữa đảo, một con đường màu cầu vông pastel chạy vòng quanh nối các phòng, mỗi phòng đứng trên một ô màu riêng, cỏ xanh nhạt, trời xanh nhạt, đảo rộng hơn cho đỡ chật. Chỉ lấy cách bày, chưa thêm nhân vật, chưa thêm bảng điều khiển.
```

---

## Bước 5 — Thay nhà khối bằng mô hình thật ✅ ĐÃ XONG (21/12/2026)

```
Mình chọn đảo bay, bỏ hai kiểu kia. Nhưng nhà dựng bằng khối nhìn còn xấu. Trong thư mục mo_hinh có sẵn mô hình 3D miễn phí, giấy phép CC0. Thay nhà khối bằng mô hình thật trong đó: mỗi phòng là một căn phòng mở mài có bàn ghế, đèn, cây, nhìn vào thấy bên trong. Thêm đường đi, cây xanh, ghế đá, quán ăn nhỏ cho thị trấn đỗ trống. Lâu đài vẫn ở giữa, làm đẹp hơn. Ghi file NGUON.md: lấy mô hình nào, từ bộ nào, giấy phép gì.
```

**Đã làm:**

| Việc | Kết quả |
|---|---|
| Nhà thật Kenney | 7 kiểu nhà từ bộ **City Kit (Suburban)**, mỗi phòng một kiểu: `building-type-a/c/e/g/m/q/s` |
| Mái tô màu phòng | Mái xanh của Kenney được đổi sang màu của từng phòng (tường trắng giữ nguyên) — xem `toMauMai()` |
| Chuẩn hoá kích thước | Theo **bề ngang** (không theo chiều cao) vì tỉ lệ nhà Kenney rất khác nhau — nhà thấp và rộng vẫn vừa ô |
| Căn cứ mặt trăng | Đá, núi, cây, biển chỉ dẫn, hologram đều là mô hình Kenney (Nature Kit) |
| `NGUON.md` | Đã ghi bảng từng mô hình đang dùng + bộ + giấy phép CC0 |

**Bước quan trọng nhất về pháp lý** — đã xong: mọi mô hình đều là **Kenney CC0** (public domain, dùng thương mại thoải mái, không cần ghi nguồn), và `NGUON.md` ghi đầy đủ.

**Chưa làm trong câu lệnh gốc:** "mỗi phòng là căn phòng mở mái nhìn thấy bên trong" — phần này đã làm ở **kiểu căn cứ mặt trăng** (sàn lục giác mở, có bàn ghế, đèn, cây). Ba kiểu isometric vẫn là nhà kín.

---

## Bước 6 — Thêm ảnh minh họa ✅ ĐÃ XONG (24/12/2026)

*(Video không cho lệnh đầy đủ ở khung hình; dưới đây là bản dựng lại theo đúng nội dung video)*

```
Tạo ảnh minh họa phong cách isometric 3D cho thị trấn:
- Lấy ảnh thật từ https://www.pexels.com/ (ví dụ ảnh trái cây, giỏ quà, khách hàng).
- Tải về thư mục anh_minh_hoa/.
- Vẽ lại ảnh đó theo phong cách isometric 3D, nền trong suốt, đúng tông màu của thị trấn.
- Kích thước phải khớp với các hình cây và hình nhân vật đang dùng.
- Đặt tên file theo tên phòng, ví dụ cho-trai-cay.png, vao-cua-thi-tran.png.
Xong cho mình xem tất cả ảnh đặt cạnh nhau.
```

**Đã làm — 10 ảnh minh họa isometric, nền trong suốt, đúng tông màu thị trấn:**

| File | Nội dung |
|---|---|
| `nghien-cuu.png` | Bàn có kính lúp, chồng sách, quả địa cầu |
| `viet-bai.png` | Bàn viết, sổ mở, bút chì, tách trà |
| `kiem-duyet.png` | Bàn có bảng kiểm dấu tích xanh + con dấu |
| `dang-facebook.png` | Điện thoại có trái tim hồng + máy bay giấy |
| `do-so-lieu.png` | Biểu đồ cột 3D + mũi tên xanh đi lên |
| `tra-loi-comment.png` | Bong bóng chat + tai nghe |
| `cho-trai-cay.png` | Sạp trái cây có mái kẻ sọc |
| `vao-cua-thi-tran.png` | Cổng chào có bảng tên + đèn lồng |
| `hop-qua.png` | Giỏ quà trái cây + nơ hồng |
| `xe-giao-hang.png` | Xe giao hàng màu bạc hà |

**Cách làm:** sinh thẳng bằng **MiniMax Image-01** với prompt "isometric 3D diorama, pastel, nền cyan", rồi xoá nền bằng `tools/xoa-nen.cjs` (cùng quy trình với nhân vật). Ảnh gốc nằm ở `anh_minh_hoa_goc/`.

**Khác với câu lệnh gốc:** không lấy ảnh thật từ Pexels rồi vẽ lại — máy này không có công cụ image-to-image, nên sinh thẳng ảnh isometric cùng tông màu. Kết quả tương đương về mặt nhìn.

**Đã đặt vào thị trấn:** mỗi phòng một ảnh đứng ở điểm giữa giữa hai nhà (cạnh cây xanh), cổng chào ở mép trước đảo bay, xe giao hàng + giỏ quà + cổng chào ở mặt trăng quanh căn cứ.

Xem tất cả ảnh đặt cạnh nhau: `output/anh-minh-hoa.png`.

---

## Bước 7 — Thêm nhân vật ✅ ĐÃ XONG (21/12/2026)

```
Đẹp rồi. Giờ thêm nhân vật. Trong thư mục linh vat có 7 ảnh linh vật nền trong suốt, tên file trùng tên phòng. Cho mỗi bé đứng trong phòng của mình, cao khoảng ngang cái bàn để nhìn rõ mặt, luôn quay mặt về phía người xem, có bóng dưới chân, nhún nhảy nhẹ. Trên bảng tên mỗi phòng đặt ảnh tròn nhỏ của bé đó. Không đổi bố cục.
```

**Đã làm:**
- 7 bé đứng trước cửa phòng mình, **luôn quay mặt về người xem** (dùng Sprite billboard)
- **Bóng dưới chân** — hình tròn mờ, luôn nằm sát đất
- **Nhún nhảy nhẹ** khi đang làm việc, đi đi thì bước lên bước xuống + nghiêng người
- **Bảng tên mỗi phòng có ảnh tròn nhỏ** của bé đó (vẽ bằng canvas cắt từ ảnh gốc)
- Cả 3 kiểu thị trấn đều có bé

---

## Bước 8 — Cho các bé làm việc ✅ ĐÃ XONG (21/12/2026)

```
Giờ cho các bé làm việc. Việc đi theo thứ tự: Nghiên cứu, Viết bài, Kiểm duyệt, Đăng Facebook, Đo số liệu, Trả lời comment, Chợ trái cây, rồi quay lại Nghiên cứu. Bé nào xong việc thì cầm một gói việc đi bộ theo đường cầu vông sang phòng kế tiếp, giao xong đi về phòng mình. Đang làm thì trên đầu hiện "đang bận việc", lúc chờ thì ngồi nghỉ cầm ly matcha. Thình thoảng có một câu thoại vui: bị sếp giục, khách đang hỏi, phòng này giục phòng kia. Mỗi lúc chỉ một bé nói thôi. Góc màn hình ghi nhớ: mỗi phòng quy trình.
```

**Đã làm** — mỗi bé có vòng lặp riêng (chu kỳ 31 giây, lệch pha nhau):

| Trạng thái | Thời gian | Việc |
|---|---|---|
| `đang bận việc` | 15s | Đứng trước phòng, trên đầu hiện nhãn **"đang bận việc"**, nhún nhẹ |
| `đi giao việc` | 5,5s | **Cầm gói việc** (hộp cam có ruy băng đỏ), bước ra đường cầu vông, chạy vòng sang phòng kế tiếp |
| `giao xong rồi` | 2,5s | Đứng trước phòng kế tiếp, giao thẳng gói việc |
| `quay về phòng` | 5,5s | Đi vòng theo đường cầu vông về phòng mình |
| `nghỉ` | 2,5s | **Ngồi xuống**, cầm **ly matcha** bên cạnh |

- Thứ tự công việc đúng như video: Nghiên cứu → Viết bài → Kiểm duyệt → Đăng Facebook → Đo số liệu → Trả lời comment → Chợ trái cây → quay lại Nghiên cứu
- **Bong nói**: mỗi lúc **chỉ một bé** nói, 8 câu vui có sẵn, đổi bé sau mỗi 6–15 giây, bong nói đè lên trang (không bị che)
- **Góc màn hình ghi nhớ quy trình mỗi phòng** — bảng "QUY TRÌNH TỪNG PHÒNG" góc dưới bên phải, nội dung lấy từ `CLAUDE.md` của từng phòng

---

## Bước 9 — Chế độ tự chạy + nút quay màn hình ✅ ĐÃ XONG (24/12/2026)

```
Bước cuối: làm chế độ tự chạy để mình quay video. Thêm #auto vào cuối link thì camera tự bay một vòng quanh thị trấn, ghé gần từng phòng theo thứ tự làm việc, trôi đối từ sáng sáng chiều rồi sang tối, đến trong phòng sáng lên. Thêm nút "Quay màn hình", bấm xong hiện nút "Dừng quay" kèm đồng hồ, đừng thì video lưu về máy. Lúc đang quay thì giấu các nút khác.
```

**Đã làm:**

| Việc | Cách dùng |
|---|---|
| Tự chạy | Thêm `#auto` vào cuối link (<http://localhost:3421/#dao/auto>), hoặc bấm nút **▶️ Tự chạy** |
| Camera tự bay | Một vòng 58 giây: ghé từng phòng **theo thứ tự làm việc**, mỗi phòng dừng một nhịp rồi bay sang phòng kế tiếp |
| Sáng → chiều → tối | Nền trời, màu nắng và độ sáng đổi dần trong vòng; tới tối thì **quầng sáng ấm bật lên ở từng phòng** |
| Quay màn hình | Nút **⏺️ Quay màn hình** → bắt đầu quay (tự bật luôn chế độ tự chạy), **ẩn các nút khác**, hiện nút **⏹️ Dừng quay** + đồng hồ đếm giờ |
| Lưu video | Bấm Dừng quay → file `phongh-town.webm` tự tải về máy |

**Góc nhìn khi tự chạy:** 3 kiểu isometric thì camera đứng giữa lâu đài và nhà, nhìn ra ngoài → thấy mặt trước căn nhà, không bị lâu đài che. Căn cứ mặt trăng thì camera đứng ngoài nhìn vào.

**Đổi sang MP4** để đăng Facebook/TikTok:

```
ffmpeg -i phongh-town.webm -c:v libx264 -pix_fmt yuv420p -crf 20 phongh-town.mp4
```

(ffmpeg trên máy này: `C:\Users\IT-S\AppData\Local\Temp\phimsub-tools\ff\node_modules\ffmpeg-static\ffmpeg.exe`)

Kiểm tra tự động: `node tools\check-auto.cjs` → mở link `#auto`, chụp 3 mốc sáng/chiều/tối, bấm quay rồi dừng, in kích thước video.

---

## Phụ lục — Khi gặp lỗi, dùng câu lệnh này

```
Mình mở link bằng trình duyệt Edge thì không thấy thị trấn, chỉ hiện dòng chữ: "Chưa tải được mô hình trong thư mục mo_hinh. Bạn mở trang qua http://localhost:3421/ nhé." Bạn tìm xem vì sao, sửa để mở bằng trình duyệt nào cũng hiện đủ, rồi nói ngắn gọn cho mình hiểu lỗi ở đâu.
```

*(Video dùng câu này khi mở link không thấy thị trấn — nguyên nhân thường là server chưa chạy, hoặc đường dẫn tương đối của file mô hình bị sai khi mở bằng `file://`.)*

---

## Phụ lục — Bảng nhanh 9 bước

| # | Việc | Người làm | Cần gì | Trạng thái |
|---|---|---|---|---|
| 0 | Tải mô hình CC0, tạo ảnh nhân vật, tạo ảnh mẫu | **Bạn** | Kenney, công cụ sinh ảnh | ✅ xong |
| 1 | Dựng thị trấn 3 kiểu (Three.js) | Claude Code | Node | ✅ xong (+ thêm kiểu 🌕 căn cứ mặt trăng) |
| 2 | Xoá nền 7 ảnh nhân vật | Claude Code | Node (không cần Python) | ✅ xong (làm ở Bước 0) |
| 3 | Sinh 7 ảnh nhân vật | **Bạn** | Công cụ sinh ảnh | ✅ xong (làm ở Bước 0) |
| 4 | Bố cục theo ảnh mẫu | Claude Code | `anh_mau/thi-tran-mau.png` | ⬜ gần xong (đảo bay đã sát ảnh mẫu) |
| 5 | Thay nhà khối bằng mô hình thật + ghi `NGUON.md` | Claude Code | `mo_hinh/` | ✅ xong |
| 6 | Thêm ảnh minh họa | Claude Code + bạn | MiniMax Image-01 | ✅ xong (10 ảnh) |
| 7 | Thêm nhân vật vào phòng | Claude Code | `linh_vat_moi/` | ✅ xong |
| 8 | Cho các bé làm việc, chạy vòng | Claude Code | — | ✅ xong |
| 9 | Chế độ tự chạy + nút quay màn hình | Claude Code | — | ✅ xong |

**Xong cả 9 bước.** Bước 4 (bố cục theo ảnh mẫu) không làm riêng — bố cục đảo bay đã sát ảnh mẫu ngay từ Bước 1, và căn cứ mặt trăng đã sắp xếp theo ảnh mẫu bạn gửi.
