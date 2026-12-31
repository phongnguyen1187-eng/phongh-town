# PhongH Town 3D — Hướng dẫn chi tiết

Xây **một thị trấn isometric 3D chạy trong trình duyệt**, mỗi công trình là **một phòng trong đội AI marketing** của `marketing-ai-agent/`. Xong xong thì bấm một nút là quay được video quay cảnh thị trấn — dùng làm hình minh họa cho bài đăng fanpage.

Tài liệu này bám theo video hướng dẫn (9 bước, có câu lệnh sẵn). Toàn bộ câu lệnh nằm ở **[`CAU-LENH.md`](CAU-LENH.md)** — copy-paste, không phải gõ lại.

**Xem trực tiếp trên mạng (không cần chạy server):** <https://phongnguyen1187-eng.github.io/phongh-town/> — căn cứ mặt trăng: <https://phongnguyen1187-eng.github.io/phongh-town/#cangcu> · tự chạy: <https://phongnguyen1187-eng.github.io/phongh-town/#cangcu/auto>

Thư mục này là một repo Git nối với <https://github.com/phongnguyen1187-eng/phongh-town>. Repo chỉ chứa thị trấn; các định dạng mô hình không dùng (FBX/OBJ/DAE/STL), ảnh xem trước, ảnh gốc và `output/` được loại bằng `.gitignore` (xem mục 5g).

**Mới (25/12/2026): [`van-phong-ai/`](van-phong-ai/README.md) — AGENT HQ, Văn phòng AI agent 3D.** Bản dựng theo series "Văn phòng AI agent 3D" của `@vhtk_nguoivanhanh`: sàn văn phòng 12 phòng nhìn từ trên xuống, 9 agent + Chợ trái cây, bảng TRUNG TÂM GIÁM SÁT, ô giao việc, chế độ Tự động / Duyệt tay, Chạy thử + quay màn hình. Xem online: <https://phongnguyen1187-eng.github.io/phongh-town/van-phong-ai/> · tự chạy: `#auto`. Chạy trên máy có server (cổng 4317): `node van-phong-ai\server.mjs`.

**Mới (25/12/2026): [`phongh-office/`](phongh-office/README.md) — PhongH, Văn phòng AI 3D 18 phòng ban · 269 agent.** Dựng theo repo GitHub `msitarzewski/agency-agents` (clip `@thaihuyai`): 18 phòng ban trong `divisions.json` thành 18 phòng 3D (6 cột × 3 hàng), mỗi phòng treo số agent thật; bảng phòng ban bên trái + ô tìm agent; bấm phòng ban để xem danh sách agent thật (tên, mô tả, vibe) và đọc nguyên văn file `.md` từ GitHub. Xem online: <https://phongnguyen1187-eng.github.io/phongh-town/phongh-office/> · chạy máy: `node tools\serve.mjs` → <http://localhost:3421/phongh-office/>.

**Cập nhật (26/12/2026): PhongH — Giao việc thật + Thuê phòng ban.** Thanh **Giao việc** dưới cùng (chọn phòng ban / agent / nội dung → lưu vào `phongh-office/du-lieu/viec/` + nút copy lệnh cho Claude Code); nút **📋 Việc** (hàng đợi: chờ làm / đang làm / xong / lỗi + HOẠT ĐỘNG THẬT); nút **🧑‍💼 Thuê phòng ban / agent** cài file `.md` thật từ GitHub vào `D:\MCP GOOGLE\.claude\agents\phongh\<slug>.md`; hook `PreToolUse` (`phongh-office/tools/gan-hook.cjs`, đã gắn vào `.claude/settings.json`, có sao lưu) báo hoạt động thật lên văn phòng (sáng phòng ban, bong bóng agent, dòng vàng). Chỉ chạy đủ khi có server máy (`node tools\serve.mjs`, cổng 3421).

**Cập nhật (26/12/2026): PhongH — tab 💼 Dịch vụ & Đơn hàng.** Từ nghiên cứu web/TikTok/Facebook/GitHub (`phongh-office/NGHIEN-CUU.md`): 6 gói dịch vụ bán được (landing page, content 30 ngày, chiến dịch đa kênh, tìm khách & chào hàng, MVP, tự động hoá) kèm agent thật + tiêu chí nghiệm thu → nút **Giao gói vào hàng đợi** / **Thuê đội của gói**; mục **Đơn hàng & doanh thu** (báo giá → cọc → đã thu, tổng đã thu/chờ thu; API `/phongh-office/api/don`).

**Cập nhật (26/12/2026): PhongH — 18 ảnh trưởng phòng riêng + bảng điều khiển việc thật.** Sinh 18 ảnh nhân vật nữ doanh nhân thanh lịch (MiniMax Image-01, `phongh-office/linh_vat/`); thanh trên thêm ô **VIỆC CHỜ** và **ĐÃ THU**; phòng trong 3D treo số *việc chờ / đang làm*; nút **📝 Giao việc cho agent này** trong hồ sơ agent; nút **📋 Copy lệnh làm tất cả việc đang chờ**; lệnh copy dùng `phongh-office/tools/cap-nhat-viec.cjs` để Claude Code cập nhật trạng thái chắc chắn.

**Cập nhật (26/12/2026): PhongH — giao diện 3D "văn phòng kính hiện đại".** Thay cảnh 3D cũ bằng văn phòng kính: sàn gỗ óc chó, vách kính + khung kim loại, thảm + đèn LED màu phòng ban, tường nhấn, nội thất 3D thật **Kenney Furniture Kit (CC0)** (`phongh-office/mo_hinh/FurnitureKit/`, 25 mẫu), màn hình phát sáng, đèn LED hành lang, logo PHONGH trên sân, bóng đổ mềm + RoomEnvironment (`vendor/addons/environments/`). Ghi nguồn ở NGUON.md mục 7.

**Cập nhật (26/12/2026): PhongH — đồng bộ local ↔ GitHub Pages.** Sau mỗi thay đổi việc / đơn hàng / thuê agent, server local chờ 8 giây rồi tự ghi `phongh-office/du-lieu-trang-thai.json` và commit + push **chỉ file đó** lên `main` (trước đó `git pull --rebase --autostash` để không đụng file đang sửa của phiên khác). Nút **☁ Đồng bộ** trên thanh trên hiện trạng thái / bấm để đồng bộ ngay (`POST /phongh-office/api/dong-bo`). Bản GitHub Pages tự đọc file này để hiện việc, đơn hàng, doanh thu ở chế độ **chỉ xem**. ⚠️ Repo là **PUBLIC**: nội dung việc, tên khách, giá trị đơn sẽ công khai trên GitHub.

**Cập nhật (27/12/2026): PhongH — Command Center: phiên Claude Code, chờ bạn duyệt, token hôm nay.** Theo ý tưởng các repo GitHub cùng chủ đề (`paulrobello/claude-office`, `ilfpns/SaturnLoft`, `eliautobot/my-virtual-office`): gắn thêm hook `Notification` (→ "chờ bạn duyệt"), `Stop`/`SubagentStop` (→ "xong lượt" + cộng token). Mở **📋 Việc** thấy khối **PHIÊN CLAUDE CODE** (mọi phiên đang chạy trên máy: dự án, model, hoạt động gần nhất, % ngữ cảnh, trạng thái ⚙️/⏳/✓/💤) và **token hôm nay** (lượt · vào · ra · cache đọc, đọc từ transcript JSONL, chỉ tính dòng hôm nay, mỗi message 1 lần). Phiên đang chờ duyệt → nút đỏ **⏳ Chờ bạn duyệt** trên thanh trên + thông báo nổi. Đồng bộ GitHub chuyển sang git async để không treo server khi pull/push. Không phát hiện agent mới trong `agency-agents` kể từ commit `20fd2f1` (chỉ đổi script/tài liệu).

**Cập nhật (27/12/2026): PhongH — tối ưu toàn bộ chức năng.** Thêm **⚡ Mẫu việc nhanh** (7 mẫu điền sẵn phòng ban + nội dung), **lọc hàng đợi** theo trạng thái, **📥 Xuất báo cáo** Markdown (việc + đơn + doanh thu + token, chạy cả trên Pages), **📸 Chụp ảnh** toàn cảnh 3D PNG, **phím tắt** `/` `V` `D` `Esc`, và tối ưu hiệu năng: bảng Việc tách 4 khối tự vẽ riêng (phiên/git/việc/hook) nên dữ liệu cập nhật liên tục không xóa DOM đang bấm, `taiViec` chỉ vẽ lại khi có thay đổi, `events.jsonl` tự cắt khi quá 2MB. Kiểm tra lại `agency-agents`: không có agent mới kể từ `20fd2f1`.

**Cập nhật (27/12/2026): PhongH — nút chuyển 🧮 Bảng số liệu / 🧊 Mô hình 3D.** Nút trên thanh trên (hoặc phím `B`) đổi giữa mô hình 3D và bảng số liệu thuần: 12 ô KPI + 6 bảng (Phòng ban 18 dòng · Việc · Đơn hàng & doanh thu · Phiên Claude Code · Hoạt động gần đây · Kho mã git), tự cập nhật, chạy cả trên GitHub Pages, nhớ lựa chọn (`localStorage` `phongh-che-do`). `check-phongh.cjs` thêm bước 20.

**Cập nhật (27/12/2026): PhongH — tối ưu bảng số liệu.** Theo dashboard của `ilfpns/SaturnLoft` (needs-attention strip, sortable table) và `paulrobello/claude-office`: dải **Cần chú ý**, ô **tìm kiếm** lọc mọi bảng, **sắp xếp** bằng cách bấm tiêu đề cột (▲▼), **dòng tổng** (tfoot) cho Phòng ban & Đơn hàng, tiêu đề cột dính khi cuộn, nút **CSV ⤓** từng bảng (UTF-8 BOM cho Excel), nút **↻ Tải lại**, chỉ vẽ lại khi nội dung đổi và giữ vị trí cuộn. `check-phongh.cjs` thêm bước 21.

**Cập nhật (31/12/2026): PhongH — hạn mức MiniMax, xem tệp agent đang làm, gợi ý git + gom các tính năng Điều hành/Kanban/Quy trình/Kho 19.** Theo dõi GitHub 27–31/12: `agency-agents` không thêm agent mới (chỉ docs/sponsor/integration mcode, trae); học từ `my-virtual-office` 0.24 (bấm đường dẫn tệp trong hoạt động để xem nội dung — API `/phongh-office/api/tep`, chỉ localhost, trong `D:\MCP GOOGLE`, ≤300KB), `onWatch`/`AIUsage`/`claude-swap` (hạn mức MiniMax 5h/tuần — API `/phongh-office/api/han-muc`), `SaturnLoft` (dòng "Gợi ý" trong kho mã git). Commit lần này gồm cả các module có sẵn trong cây làm việc từ 28/12 (Điều hành, Kanban, Quy trình, Kho 19, Tổng quan, giao diện mobile). `check-phongh.cjs` thêm bước 22. Chip hạn mức gọn `⚡ AI còn X% (5h) / Y% (tuần)` hiện cố định góc phải trên màn hình 3D (tự cập nhật mỗi 1 phút, ẩn ở bảng số liệu/Pages); vàng khi 5h ≤ 30%, đỏ khi ≤ 15%.

**Cập nhật (27/12/2026): PhongH — chat với agent, ước tính $, kho mã git, âm thanh.** Thêm phần **💬 Hỏi agent này** trong hồ sơ agent (gọi API thật qua `POST /phongh-office/api/chat`, chỉ localhost, `max_tokens 700`); **≈ $** chi phí hôm nay cạnh token (bảng giá ước tính `phongh-office/bang-gia.json`); khối **KHO MÃ (GIT)** trong 📋 Việc (nhánh, file thay đổi, commit chưa đẩy, 3 commit gần nhất, link GitHub — `GET /phongh-office/api/git`); nút **🔊/🔇** bíp khi phiên Claude Code chờ duyệt / xong lượt (WebAudio, lưu `localStorage`). `check-phongh.cjs` thêm bước 18.

---

## 1. Bạn sẽ có gì

```
phongh-town/
├── index.html          thị trấn (Three.js) — ✅ đã dựng ở Bước 1
├── vendor/             Three.js + OrbitControls + GLTFLoader (nội bộ, không cần mạng)
├── NGUON.md            nguồn + giấy phép của từng mô hình (bắt buộc)
├── mo_hinh/            mô hình 3D Kenney (CC0) — ✅ đã tải, 453 file GLB
├── linh_vat_goc/       7 ảnh nhân vật nền cyan — ✅ đã sinh
├── linh_vat_moi/       7 ảnh PNG nền trong suốt — ✅ đã xoá nền
├── anh_minh_hoa_goc/   10 ảnh minh họa nền cyan — ✅ đã sinh
├── anh_minh_hoa/       10 ảnh minh họa PNG nền trong suốt — ✅ đã xoá nền
├── anh_mau/            ảnh tham chiếu bố cục (thi-tran-mau.png) — ✅ đã có
├── output/             ảnh xuất ra (thi-tran-*.png, auto-*.png, can-cu-*.png)
├── chay.cmd            double-click để chạy server
└── tools/
    ├── serve.mjs       server tĩnh (thay cho python -m http.server)
    ├── check-town.cjs  tự kiểm tra: chụp 4 kiểu + bắt lỗi console
    ├── check-auto.cjs  tự kiểm tra Bước 9: tự chạy + quay màn hình
    ├── gen-nhan-vat.mjs     sinh 7 ảnh nhân vật (MiniMax Image-01)
    ├── gen-anh-minh-hoa.mjs sinh 10 ảnh minh họa (MiniMax Image-01)
    ├── xoa-nen.cjs     xoá nền cyan + chuẩn hoá tỉ lệ (không cần Python)
    ├── xem-anh.cjs     xem nhiều ảnh PNG đặt cạnh nhau
    ├── xem-mo-hinh.cjs render mô hình Kenney ra ảnh để chọn
    └── thay-khoi.cjs   thay một khối code giữa 2 mốc trong index.html
```

Trong thị trấn có **7 công trình** — mỗi phòng một ngôi nhà có bảng tên — và **một lâu đài Claude Code ở giữa**:

| Công trình | Phòng trong `marketing-ai-agent/` | Trạng thái |
|---|---|---|
| Nghiên cứu | `agents/nghien-cuu/` | ✅ đã có — **đã dựng trong thị trấn** |
| Viết bài | `agents/viet-bai/` | ✅ đã có — **đã dựng** |
| Kiểm duyệt | `agents/kiem-duyet/` | ✅ đã có — **đã dựng** |
| Đăng Facebook | `agents/dang-facebook/` | ✅ đã có — **đã dựng** |
| Đo số liệu | `agents/do-so-lieu/` | ✅ đã có — **đã dựng nhà** (chỉ đọc số liệu) |
| Trả lời comment | `agents/tra-loi-comment/` | ✅ đã có — **đã dựng nhà** (chỉ soạn nháp) |
| Chợ trái cây | (cửa hàng TONY FRUIT — trang trí) | ⬜ — **đã dựng nhà** |

---

## 2. Cần cài gì trước

| Cần | Trạng thái máy này | Ghi chú |
|---|---|---|
| **Claude Code** | ✅ có | Mở trong thư mục `phongh-town/` |
| **Node.js** | ✅ có (`C:\Program Files\nodejs\node.exe`) | Dùng để chạy `tools/serve.mjs` |
| **Three.js** | ✅ **đã nằm trong `vendor/`** | Không cần mạng, không cần npm install |
| **Mô hình 3D CC0** | ✅ **đã tải** | 4 bộ Kenney trong `mo_hinh/` (453 model GLB) |
| **Ảnh tham chiếu** | ✅ **đã có** | `anh_mau/thi-tran-mau.png` |
| **7 ảnh nhân vật** | ✅ **đã có** | `linh_vat_moi/*.png`, nền trong suốt 1024×1024 |
| **Sinh ảnh minh họa (Bước 6)** | ✅ có | MiniMax Image-01 qua `api.minimax.io` (key có sẵn trong biến môi trường) |
| **Xoá nền** | ✅ đã xử lý xong | Không cần Python — xem mục 4 |
| **ffmpeg** | ✅ có | Dùng nếu cần ghép video |

---

## 3. Mô hình 3D miễn phí (giấy phép CC0) — ✅ đã tải

| Thư mục | Bộ gốc | Số model |
|---|---|---|
| `mo_hinh/CityKitSuburban/` | Kenney — City Kit (Suburban) | 40 GLB |
| `mo_hinh/CityKitCommercial/` | Kenney — City Kit (Commercial) | 41 GLB |
| `mo_hinh/NatureKit/` | Kenney — Nature Kit (kèm 1316 ảnh isometric dựng sẵn) | 329 GLB |
| `mo_hinh/MiniCharacters1/` | Kenney — Mini Characters 1 (nhân vật 3D dự phòng) | 43 GLB |

**CC0 nghĩa là gì:** public domain — dùng thương mại, sửa đổi, không cần xin phép, **không bắt buộc ghi nguồn**. Chi tiết trong `NGUON.md`.

**KayKit không dùng được:** itch.io chặn tải tự động (cần CSRF token + POST). Đã thay bằng Kenney — cùng giấy phép CC0, còn nhiều hơn.

⚠️ **Đừng để Claude Code xoá hay ghi đè thư mục `mo_hinh/`** — tải lại mất thời gian. Nội quy của `phongh-town/CLAUDE.md` đã ghi rõ điều này.

---

## 4. Ảnh nhân vật — ✅ đã tạo xong (không cần Python)

7 ảnh đã có sẵn trong `linh_vat_moi/*.png`: nền trong suốt, 1024×1024, nhân vật cao 72% khung, đã cân bằng màu và chuẩn hoá cùng tỉ lệ.

**Nếu bạn muốn sinh lại**, đọc bảng nền trong `CAU-LENH.md` mục Bước 0 — nền **cyan (#00FFFF)** là bắt buộc. Lý do đã thử và bị loại:

| Nền | Kết quả |
|---|---|
| ❌ Magenta | MiniMax dịu thành hồng → xoá nền ăn mất bụng và má nhân vật (cùng họ màu hồng) |
| ❌ Trắng | MiniMax cho ra backdrop kem ấm, không phân biệt được với lông bé |
| ❌ Xanh lá | MiniMax hắt màu xanh lên toàn thân |
| ✅ **Cyan** | Nền phẳng, hue 165–210 cách xa mọi màu trên nhân vật, xoá sạch |

Cách xoá nền đã dùng (không cần Python, không cần `rembg`): **flood-fill từ viền ảnh** — chỉ xoá pixel có hue 165–215 **và** liên thông với viền. Nhờ điều kiện liên thông, má hồng trên mặt và khăn burgundy không bị đụng.

Script dùng để sinh & xử lý: xem `CAU-LENH.md` mục Bước 0.

---

## 5. Thị trấn 4 kiểu (Bước 1) — ✅ đã dựng

`index.html` là **một file duy nhất** chứa cả 4 kiểu. Three.js nằm trong `vendor/` nên **không cần mạng** khi mở.

| Nút | Kiểu | Mô tả |
|---|---|---|
| 🏝️ | **Đảo bay** | Đảo nổi có vành hồng pastel, đường cầu vông 7 màu chạy vòng quanh, cây + đá + mây. **Giống ảnh mẫu nhất.** |
| 🧱 | **Khối xếp hình** | Nền vườn xếp thành khối, mỗi phòng đứng trên bệ 3×3 khối màu, đường cầu vông xếp bằng khối, xung quanh là đường chân trời khối màu |
| 🗺️ | **Bản đồ giấy** | Tờ giấy nằm trên bàn gỗ, có lưới + đường đồng mức vẽ tay, đường cầu vông vẽ thẳng trên giấy, dấu X ở góc |
| 🌕 | **Căn cứ mặt trăng** ⭐ | **Bản "chuyên nghiệp"** — mặt trăng, **Trái Đất trên bầu trời**, các phòng ban **mở ra nhìn thấy bên trong** (bàn ghế, phòng họp, phòng sếp). Camera **phối cảnh** thay vì isometric. |

**Chi tiết đã có:**

- 7 ngôi nhà — Nghiên cứu, Viết bài, Kiểm duyệt, Đăng Facebook, Đo số liệu, Trả lời comment, Chợ trái cây
- Bảng tên **lơ lửng trên mái**, vẽ bằng canvas nên hiện đúng tiếng Việt có dấu, và **không bị nhà khác che** (`depthTest: false`)
- Lâu đài **Claude Code** ở giữa: tháp giữa + 4 tháp góc, mái tím, cờ tên
- Đổi kiểu **mượt** — camera bay tới vị trí mới, không bị cắt
- Điều khiển: kéo = xoay · lăn = phóng to · chuột phải = dời · tự xoay chậm
- Phím tắt: `1` `2` `3` đổi kiểu, `R` bật/tắt tự xoay
- Trang có **hộp báo lỗi** ở đáy nếu WebGL/model lỗi — không trắng trơn

Ảnh chụp 3 kiểu nằm ở `output/thi-tran-dao.png`, `thi-tran-xep.png`, `thi-tran-giay.png`.

---

## 5c. Căn cứ mặt trăng — bản "chuyên nghiệp" ⭐

Kiểu thứ 4, dựng theo yêu cầu: **căn cứ trên mặt trăng, nhìn về Trái Đất, các phòng ban mở ra nhìn thấy bên trong** — sắp xếp theo mẫu "văn phòng AI": **sàn lục giác nối cầu, mỗi sàn một phòng ban**.

**Bố cục:**

| Thứ | Chi tiết |
|---|---|
| Mặt trăng | Bụi xám, 5 hố tròn, 30 cục đá Kenney (tô xám lại), 10 ngọn núi thấp ở chân trời, tàu đáp, đài ăng-ten |
| Bầu trời | **Trái Đất** vẽ bằng canvas (đại dương xanh, châu lục xanh/nâu, mây trắng, băng cực) + **1.400 ngôi sao** |
| Sàn giữa | **Phòng sếp** (R=13) — bàn sếp, ghế cao, quả cầu Trái Đất trên bàn, **hình chiếu hologram xanh lục** xoay tròn |
| 8 sàn vệ tinh | 7 phòng ban + **phòng họp**, xếp vòng quanh ở **độ cao khác nhau** (7,8 → 10,4), mỗi sàn có lan can, 3 đèn cột, bàn ghế, cây Kenney |
| Cầu nối | **8 cầu** nối các sàn vệ tinh với nhau (dốc theo độ cao) + **3 cầu** vào sàn giữa |
| Vòm kính | Phòng họp có vòm kính trong suốt |

**Sàn lục giác:** mặt sàn gỗ, viền thép, thân dưới tối có **dải phát sáng xanh**, lan can 6 cạnh (cạnh nào có cầu nối thì chừa cửa ở giữa), 3 đèn cột có quầng sáng ấm, bảng tên lơ lửng phía trên.

**Nội thất từng phòng** (dựng thủ công vì Kenney không có bàn ghế):

| Phòng | Có gì |
|---|---|
| Nghiên cứu | Bàn dài + 2 ghế, **kính viễn thông**, giá sách, bảng biểu đồ |
| Viết bài | Bàn + ghế, màn hình, đèn bàn, cây xanh, chồng giấy |
| Kiểm duyệt | Bàn 6 người, 2 đèn, bảng theo dõi, màn hình |
| Đăng Facebook | Bàn + ghế, màn hình, **đèn vòng**, tủ, cây |
| Đo số liệu | Bàn + ghế, **màn hình lớn treo tường**, **tủ server** có đèn nhấp nháy, giá sách |
| Trả lời comment | 2 bàn + 2 ghế, 2 màn hình, 2 đèn, bảng hộp thư |
| Chợ trái cây | Quầy gỗ, 3 thùng trái cây, kệ, cây, **biển chỉ dẫn Kenney** |
| **Phòng họp** | Bàn họp bầu dục + **6 ghế**, màn hình lớn, bảng trắng, cây |
| **Phòng sếp** | Bàn sếp + ghế cao, **quả cầu Trái Đất**, màn hình, giá sách, cây, đèn |

**Kỹ thuật đáng ghi nhớ:**

- Camera **phối cảnh** riêng cho kiểu này (`camPers`), 3 kiểu cũ giữ camera isometric (`camIso`). Đổi qua `controls.object = camera` — OrbitControls tự tính lại theo loại camera.
- Bầu trời vẽ bằng **2 lượt render**: `sceneBG` (sao + Trái Đất) trước, `clearDepth()`, rồi mới vẽ thị trấn. Nhóm bầu trời được **đặt lại theo camera mỗi khung hình** (`skyGroup.quaternion.copy(camera.quaternion)`) nên Trái Đất luôn nằm đúng góc trên bầu trời.
- Với camera **orthographic**, mặt đất phẳng **luôn phủ kín khung hình** — không thấy trời. Muốn thấy chân trời thì phải dùng camera phối cảnh.
- Mô hình Kenney tải về bằng `GLTFLoader` (`vendor/addons/loaders/`), chuẩn hoá chiều cao bằng `canCao()`, đổi màu bằng `layMau()`.
- **Bảng tên tự chỉnh cỡ theo khoảng cách camera** mỗi khung hình (`BANG_CAN_CU`) → sàn ở xa vẫn đọc được tên.
- Bé đi theo **đường gấp khúc** (`diemPolyline`) qua cầu nối, không còn đi theo đường tròn. Chợ trái cây giao việc về Nghiên cứu thì **đi ngang qua sàn Phòng họp**.

---

## 5d. Nhà thật Kenney (Bước 5) — ✅ đã dựng

3 kiểu isometric không còn nhà dựng bằng khối nữa — mỗi phòng dùng **một kiểu nhà thật** trong bộ City Kit (Suburban), CC0:

| Phòng | Mô hình |
|---|---|
| Nghiên cứu | `building-type-a` |
| Viết bài | `building-type-c` |
| Kiểm duyệt | `building-type-e` |
| Đăng Facebook | `building-type-g` |
| Đo số liệu | `building-type-q` |
| Trả lời comment | `building-type-s` |
| Chợ trái cây | `building-type-m` |

- **Mái tô màu phòng:** mái xanh của Kenney được đổi sang màu của từng phòng bằng `toMauMai()` (đọc texture → tìm pixel xanh lá → thay bằng màu phòng, giữ nguyên tường trắng và cửa sổ).
- **Chuẩn hoá theo bề ngang**, không theo chiều cao: nhà Kenney có tỉ lệ rất khác nhau (có cái thấp và rất rộng) — chuẩn hoá theo chiều cao sẽ làm nhà rộng đè lên nhà bên cạnh.
- Không tải được mô hình nào thì tự động quay về nhà khối (không để trống).
- Bảng đầy đủ mô hình đang dùng + giấy phép: [`NGUON.md`](NGUON.md).

---

## 5b. Nhân vật đi làm việc (Bước 7 + 8) — ✅ đã dựng

7 bé trong `linh_vat_moi/` đã vào thị trấn, mỗi bé **một vòng lặp riêng** (chu kỳ 31 giây, lệch pha nhau nên không đồng loạt):

| Trạng thái | Thời gian | Biểu hiện |
|---|---|---|
| `đang bận việc` | 15s | Đứng trước cửa phòng, **nhãn "đang bận việc" trên đầu**, nhún nhẹ |
| `đi giao việc` | 5,5s | **Cầm gói việc** (hộp cam, ruy băng đỏ), bước ra đường cầu vông, chạy vòng sang phòng kế tiếp |
| `giao xong` | 2,5s | Đứng trước phòng kế tiếp, giao gói việc |
| `quay về` | 5,5s | Đi vòng theo đường cầu vông về phòng mình |
| `nghỉ` | 2,5s | **Ngồi xuống**, cầm **ly matcha** |

- Thứ tự đúng như video: Nghiên cứu → Viết bài → Kiểm duyệt → Đăng Facebook → Đo số liệu → Trả lời comment → Chợ trái cây → quay lại Nghiên cứu
- **Bong nói** — mỗi lúc **chỉ một bé** nói, 8 câu vui có sẵn, bong nói luôn nổi lên trên (không bị nhà che)
- **Góc màn hình ghi nhớ quy trình mỗi phòng** — bảng "QUY TRÌNH TỪNG PHÒNG", lấy từ `CLAUDE.md` của từng phòng
- Bé là **Sprite billboard** → luôn quay mặt về người xem; có **bóng tròn dưới chân**
- Bảng tên mỗi phòng có **ảnh tròn nhỏ** của bé (cắt từ ảnh gốc, vẽ bằng canvas)
- Ở 3 kiểu isometric bé đi theo **đường cầu vông**; ở căn cứ mặt trăng bé đi theo **cầu nối** giữa các sàn

Ảnh chụp: `output/nhan-vat-1..4.png` (chuỗi cử động) và `output/nhan-vat-noi.png` (bong nói).

---

## 5e. Ảnh minh họa isometric (Bước 6) — ✅ đã dựng

10 ảnh minh họa trong `anh_minh_hoa/` (nền trong suốt, 1024×1024), sinh bằng MiniMax Image-01 rồi xoá nền cyan:

`nghien-cuu` (bàn + kính lúp + sách) · `viet-bai` (bàn viết + bút) · `kiem-duyet` (bảng kiểm + con dấu) · `dang-facebook` (điện thoại + trái tim) · `do-so-lieu` (biểu đồ cột) · `tra-loi-comment` (bong bóng chat) · `cho-trai-cay` (sạp trái cây) · `vao-cua-thi-tran` (cổng chào) · `hop-qua` (giỏ quà) · `xe-giao-hang` (xe giao hàng)

**Đặt ở đâu:**
- 3 kiểu isometric: mỗi phòng một ảnh đứng ở điểm giữa giữa hai nhà, cổng chào ở mép trước đảo bay
- Căn cứ mặt trăng: cổng chào + xe giao hàng + giỏ quà trên mặt trăng quanh căn cứ

Xem tất cả ảnh đặt cạnh nhau: `output/anh-minh-hoa.png`.

---

## 5f. Tự chạy + quay màn hình (Bước 9) — ✅ đã dựng

| Việc | Cách dùng |
|---|---|
| **Tự chạy** | Thêm `#auto` vào link (<http://localhost:3421/#dao/auto>) hoặc bấm nút **▶️ Tự chạy** |
| Camera | Một vòng 58 giây, ghé từng phòng **theo thứ tự làm việc**, mỗi phòng dừng một nhịp |
| Sáng → chiều → tối | Nền trời + màu nắng + độ sáng đổi dần; tới tối thì **quầng sáng ấm bật ở từng phòng** |
| **Quay màn hình** | Nút **⏺️ Quay màn hình** → tự bật luôn chế độ tự chạy, **ẩn các nút khác**, hiện **⏹️ Dừng quay** + đồng hồ |
| Lưu video | Bấm Dừng quay → `phongh-town.webm` tự tải về máy |

Góc nhìn khi tự chạy: 3 kiểu isometric thì camera **đứng giữa lâu đài và nhà, nhìn ra ngoài** (thấy mặt trước căn nhà, không bị lâu đài che); căn cứ mặt trăng thì camera đứng ngoài nhìn vào.

Đổi sang MP4 để đăng Facebook: `ffmpeg -i phongh-town.webm -c:v libx264 -pix_fmt yuv420p -crf 20 phongh-town.mp4`

Kiểm tra tự động: `node tools\check-auto.cjs`.

---

## 5g. Xem trên mạng bằng GitHub Pages — ✅ đã bật

Thư mục này là một repo Git nối với <https://github.com/phongnguyen1187-eng/phongh-town> (public), GitHub Pages phục vụ từ nhánh `main`, thư mục gốc.

| Việc | Cách làm |
|---|---|
| Link xem | <https://phongnguyen1187-eng.github.io/phongh-town/> · `#cangcu` (văn phòng) · `#dao` · `#xep` · `#giay` · `#cangcu/auto` (tự chạy) |
| Đẩy thay đổi mới | `git add -A` → `git commit -m "..."` → `git push` (trong thư mục `phongh-town`) → Pages tự build lại sau ~1 phút |
| Lấy bản mới từ GitHub | `git pull` |

Trang dùng đường dẫn tương đối (`./vendor/...`) và `.nojekyll` nên chạy nguyên vẹn từ thư mục con của Pages, không cần server.

`.gitignore` loại những thứ trang không dùng: định dạng FBX/OBJ/DAE/STL, thư mục `Previews/`, `NatureKit/Isometric`, `NatureKit/Side`, ảnh gốc (`linh_vat_goc/`, `anh_minh_hoa_goc/`, `anh_mau/`) và `output/`. Repo còn ~27 MB / 518 file. Máy này chưa có Git trong PATH — dùng bản portable tại `C:\Users\IT-S\AppData\Local\Programs\MinGit\cmd\git.exe`.

---

## 6. Chạy thị trấn

Máy này không có Python, nên dùng server đi kèm:

```
cd D:\MCP GOOGLE\marketing-ai-agent\phongh-town
node tools\serve.mjs
```

→ <http://localhost:3421/>

Hoặc double-click **`chay.cmd`**.

Chạy nền (để không kẹt terminal):

```
Start-Process node -ArgumentList "tools\serve.mjs" -WorkingDirectory "D:\MCP GOOGLE\marketing-ai-agent\phongh-town" -WindowStyle Hidden
```

**Không mở trực tiếp file `index.html` bằng chuột phải.** Trình duyệt chặn tải `.glb/.gltf` và texture qua giao thức `file://`, Three.js cũng không chạy được từ `file://` — sẽ chỉ ra dòng *"Chưa tải được mô hình trong thư mục mo_hinh"*. Đó chính là lỗi trong video, và `CAU-LENH.md` có sẵn câu lệnh xử lý.

**Tự kiểm tra sau khi sửa code** (server phải đang chạy):

```
node tools\check-town.cjs
```

→ chụp 3 kiểu vào `output/`, in ra số lỗi console (hiện tại: **0 lỗi**).

---

## 7. Ảnh minh họa (Bước 6)

Video lấy ảnh thật từ **Pexels** rồi nhờ Claude Code vẽ lại theo phong cách isometric 3D, nền trong suốt, đúng tông màu của thị trấn.

Với TONY FRUIT, các ảnh nên có: **hộp trái cây, giỏ quà Tết, xe giao hàng, khách hàng nhận hàng, sạp chợ**. Nguồn ảnh miễn phí: Pexels, Unsplash, Pixabay.

---

## 8. Quay video (Bước 9)

Sau khi có nút **"Quay màn hình"**:
- Video lưu về máy (WebM).
- Muốn định dạng MP4 để đăng Facebook/TikTok → ghép bằng ffmpeg:

```
ffmpeg -i output/quay.webm -c:v libx264 -pix_fmt yuv420p -crf 20 output/quay.mp4
```

(Đường dẫn ffmpeg trên máy này: `C:\Users\IT-S\AppData\Local\Temp\phimsub-tools\ff\node_modules\ffmpeg-static\ffmpeg.exe`)

Facebook đăng video dạng ngang rất ghét — **xuất ngang** (khung 16:9) sẽ đăng tốt hơn dọc, nhưng dọc thì đạt reach cao hơn. Thử cả hai.

---

## 9. Thời gian

| Lần | Thời gian |
|---|---|
| Lần đầu (còn làm quen) | ~2 buổi |
| Lần sau (đã có sẵn mô hình + ảnh) | ~1 tiếng rưới, trong đó Claude Code chạy ~1 tiếng |

---

## 10. Lỗi thường gặp

| Triệu chứng | Nguyên nhân | Xử lý |
|---|---|---|
| "Chưa tải được mô hình trong thư mục mo_hinh" | Mở bằng `file://` thay vì qua server | Chạy `node tools/serve.mjs`, mở `http://localhost:3421/` |
| Thị trấn trắng trơn | Mô hình trong `mo_hinh/` sai đường dẫn tương đối | Dán lỗi vào Claude Code, dùng câu lệnh ở phụ lục `CAU-LENH.md` |
| Cửa sổ 404 khi tải `.glb` | `serve.mjs` chưa có MIME `.glb` | Đã thêm sẵn trong `tools/serve.mjs` — hãy dùng file này, đừng dùng server khác |
| Mô hình bị "bay" mất | Sai thang đơn vị (glTF dùng mét, Three.js thường px) | Nhờ Claude Code scale lại |
| Ảnh nhân vật có nền đen | Ảnh PNG trong suốt bị chuyển thành JPG | Đổi lại đuôi `.png` |
| Không xoá được nền | Không có Python | Xem mục 4, cách 2 |

---

## 11. Sau khi xong

Thị trấn này là **tài sản nội dung** của bạn: dùng làm ảnh minh họa cho bài đăng fanpage, làm nền video, làm poster. Ảnh chụp từ thị trấn **được bán thoải mái** — mô hình đều CC0, ảnh bạn tự tạo.

Muốn thay ảnh chụp thị trấn vào bài đăng fanpage → lưu ảnh vào `content/anh/`, rồi chạy phòng `dang-facebook` như đã hướng dẫn ở `HUONG-DAN-DANG-BAI-FACEBOOK.md`.

---

**Nguồn:** video "Hướng dẫn chi tiết xây dựng PhongH Town 3D" của <https://www.tiktok.com/@_solouniverse> — câu lệnh trong `CAU-LENH.md` lấy nguyên văn từ video, chỉ đổi tên phòng cho khớp đội agent của bạn.
