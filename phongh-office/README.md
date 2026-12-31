# PhongH — Văn phòng AI 3D (18 phòng ban · 269 agent) + Giao việc thật

Văn phòng 3D mới của PhongH Town, dựng theo repo GitHub **msitarzewski/agency-agents** (clip TikTok `@thaihuyai`): 18 phòng ban theo `divisions.json`, 269 agent thật đọc từ frontmatter từng file `.md` (tên, mô tả, vibe, emoji, đường dẫn file). Repo gốc giấy phép **MIT**.

- **Xem trên mạng (chỉ xem):** <https://phongnguyen1187-eng.github.io/phongh-town/phongh-office/>
- **Làm việc trên máy (đủ tính năng):** trong `phongh-town/` chạy `node tools\serve.mjs` → <http://localhost:3421/phongh-office/> (hoặc double-click `phongh-office\chay.cmd`)

## Làm việc kiếm tiền — quy trình 4 bước

1. **Thuê phòng ban** (chỉ cần làm 1 lần): bấm một phòng ban trong văn phòng → nút **🧑‍💼 Thuê phòng ban này — cài N agent vào Claude Code** (hoặc bấm vào 1 agent → **Thuê agent này**).
   Server tải file `.md` thật của từng agent từ GitHub (bản commit `20fd2f1`) và cài vào `D:\MCP GOOGLE\.claude\agents\phongh\<slug>.md` — đúng định dạng subagent của Claude Code (`name` = slug, `description` = mô tả + phòng ban). Mở phiên Claude Code mới thì subagent mới có hiệu lực.
   Gợi ý thứ tự thuê: **Marketing (37)**, **Kinh doanh (9)**, **Thiết kế (10)**, **Kỹ thuật (67 — nhiều nhất, thuê agent lẻ nếu ngại nặng)**. Nên thuê từng phòng ban một, đừng thuê hết 269 cùng lúc (danh sách subagent quá dài).
2. **Giao việc**: bấm phòng ban (trong 3D hoặc bảng trái) → thanh dưới cùng tự chọn phòng đó → chọn agent (hoặc để *Cả phòng ban tự chọn*) → gõ việc → bấm **➤** (hoặc Enter).
   Việc được ghi vào `phongh-office/du-lieu/viec/<id>.json` (trạng thái `cho`); hiện thông báo kèm nút **📋 Copy lệnh cho Claude Code**.
3. **Chạy bằng Claude Code**: bấm **📋 Copy lệnh** → dán vào phiên Claude Code (cửa sổ này hoặc phiên mới trong `D:\MCP GOOGLE`). Lệnh yêu cầu Claude Code: đặt `trangThai: dang-lam` → gọi subagent `phongh` vừa thuê để làm → ghi sản phẩm ra file thật → cập nhật `trangThai: xong` + `ketQua`.
4. **Theo dõi**: nút **📋 Việc** trên thanh trên → hàng đợi việc (chờ làm / đang làm / xong / lỗi) + **HOẠT ĐỘNG THẬT (HOOK)**.
   Khi Claude Code chạy, hook `PreToolUse` ghi từng công cụ vào `du-lieu/events.jsonl`; văn phòng tự làm sáng phòng ban tương ứng, hiện bong bóng trên đầu agent và dòng *HOẠT ĐỘNG THẬT* ở đáy bảng trái (vàng).

## Hook Claude Code (đã gắn)

- File: `tools/hook-claude-code.mjs` — đọc JSON hook từ stdin, ghi 1 dòng `{luc, loai, congCu, chiTiet, phong, agent, ten, phien, cwd, model}` vào `du-lieu/events.jsonl`. Nhận diện agent qua `agent_type` trong payload (name của subagent); không có thì ghi `ten: Claude`.
- 4 hook đã gắn (27/12/2026): `PreToolUse` (hoạt động thật) · `Notification` (`permission_prompt|idle_prompt|agent_needs_input` → "chờ bạn duyệt") · `Stop` + `SubagentStop` (xong lượt + cộng token hôm nay).
- **Phiên Claude Code + chờ bạn duyệt** (ý tưởng từ các repo GitHub `claude-office`, `SaturnLoft`, `my-virtual-office`): mở **📋 Việc** → khối **PHIÊN CLAUDE CODE** liệt kê mọi phiên đang chạy trên máy (tên thư mục dự án, model, hoạt động gần nhất, thanh % ngữ cảnh, trạng thái ⚙️ đang làm / ⏳ chờ bạn duyệt / ✓ xong lượt / 💤 nghỉ). Khi có phiên chờ duyệt, thanh trên hiện nút đỏ **⏳ Chờ bạn duyệt** (bấm để mở) và có thông báo nổi.
- **Token hôm nay** (`du-lieu/dung-luong.json`): hook `Stop`/`PreToolUse` đọc transcript JSONL (chỉ phần mới, mỗi `message.id` tính 1 lần, chỉ dòng của hôm nay) → tổng `lượt · vào · ra · cache đọc` hiện đầu khối phiên. Không ước tính tiền (bạn dùng gói MiniMax).
- Gắn/gỡ: `node phongh-office\tools\gan-hook.cjs` (gắn) · `--xem` (trạng thái) · `--go` (gỡ). Script sửa `D:\MCP GOOGLE\.claude\settings.json` và để sao lưu `settings.json.bak-phongh`.
- Lưu ý: hook ghi **mọi** lần gọi công cụ trong phiên Claude Code ở `D:\MCP GOOGLE` (kể cả việc không phải của agent PhongH) — đó là hoạt động thật, có thể lẫn việc tay. Sự kiện hook và token chỉ nằm trên máy (`du-lieu/`, gitignored), không đồng bộ lên GitHub.

## Chat với agent · Chi phí ước tính · Kho mã (git) · Âm thanh (27/12/2026)

- **💬 Hỏi agent này** (trong hồ sơ từng agent, chỉ chạy local): ô chat gọi `POST /phongh-office/api/chat` → server dùng `ANTHROPIC_BASE_URL` + `ANTHROPIC_AUTH_TOKEN` + `ANTHROPIC_MODEL` trong biến môi trường, system prompt = tên + phòng ban + mô tả + vibe của agent trong `du-lieu.js`. `max_tokens: 700`, chỉ nhận request từ localhost, lịch sử tối đa 8 tin gần nhất. **Mỗi tin tốn token thật**; lưu tạm trong phiên trang. Trên GitHub Pages hiện nhắc cần server local.
- **≈ $ chi phí hôm nay**: `bang-gia.json` (USD / 1 triệu token: vào, ra, cache đọc, cache tạo) — hook cộng `tien` theo từng phiên và tổng; hiện cạnh token trong khối PHIÊN CLAUDE CODE. Giá mặc định là **ước tính tham khảo** DeepSeek V4.1 Flash ($0.30 vào / $1.20 ra / cache ~$0.006, 12/2026); bạn dùng gói MiniMax Token Plan nên chỉ để so sánh tương đối — sửa số trong `bang-gia.json` khi cần.
- **KHO MÃ (GIT)** trong 📋 Việc (`GET /phongh-office/api/git`): nhánh hiện tại, danh sách file đang thay đổi (tối đa 6 dòng), số commit chưa đẩy / chờ kéo, 3 commit gần nhất, link mở GitHub; tự tải lại 15 giây/lần khi mở bảng + nút ↻.
- **🔊/🔇 Âm thanh** trên thanh trên: tiếng bíp WebAudio (không cần file) khi có phiên **chờ bạn duyệt** (3 nốt) và khi phiên **xong lượt** (2 nốt); lưu lựa chọn vào `localStorage` (`phongh-am`). Trình duyệt chỉ cho phát sau lần bấm đầu tiên trên trang.

## Tối ưu chức năng (27/12/2026)

- **⚡ Mẫu việc nhanh** cạnh ô giao việc: 7 mẫu (Bài đăng fanpage, Ảnh bán hàng, Nghiên cứu đối thủ, Báo cáo tuần, Landing page, Trả lời khách, Chốt đơn mẫu) — bấm là chọn sẵn phòng ban + nội dung, sửa rồi Enter.
- **Lọc hàng đợi** theo trạng thái: Tất cả / Chờ / Đang làm / Xong / Lỗi (kèm số đếm).
- **📥 Xuất báo cáo** trong 📋 Việc (chạy cả trên Pages): tải file `bao-cao-phongh-YYYY-MM-DD.md` gồm bảng việc, bảng đơn hàng + tổng đã thu/chờ thu, token hôm nay.
- **📸 Chụp ảnh** trên thanh trên: tải ảnh PNG toàn cảnh 3D (`phongh-toancanh-YYYYMMDD-HHMM.png`) để đăng bài.
- **Phím tắt**: `/` tìm agent · `V` mở Việc · `D` mở Dịch vụ · `Esc` đóng bảng đang mở (bỏ qua khi đang gõ trong ô nhập).
- **Hiệu năng**: bảng Việc tách 4 khối (phiên, git, việc, hook) — dữ liệu chạy liên tục chỉ vẽ lại đúng khối của nó, không xóa cả bảng khi bạn đang bấm; `taiViec` chỉ vẽ lại khi dữ liệu đổi; `events.jsonl` tự cắt còn 2000 dòng khi quá 2MB.
- **🧮 Bảng số liệu / 🧊 Mô hình 3D**: nút trên thanh trên (hoặc phím `B`) chuyển giữa mô hình 3D và bảng số liệu thuần (ẩn canvas, bảng phòng ban trái, thanh giao việc). Bảng gồm: 12 ô KPI (phòng ban, agent, việc chờ/đang làm/xong/lỗi, đã thu, chờ thu, số đơn, agent đã thuê, token hôm nay, ≈ chi phí) + 6 bảng: Phòng ban (18 dòng), Việc, Đơn hàng & doanh thu, Phiên Claude Code, Hoạt động gần đây, Kho mã git. Tự cập nhật khi dữ liệu đổi; chạy cả trên GitHub Pages (chỉ xem); nhớ lựa chọn trong `localStorage` (`phongh-che-do`).
- **Bảng số liệu bản tối ưu** (theo ý tưởng dashboard của `ilfpns/SaturnLoft` + `paulrobello/claude-office` trên GitHub): dải **Cần chú ý** trên đầu (phiên chờ duyệt, việc lỗi, việc chờ, đơn chưa thu, commit chưa đẩy / chờ kéo, file chưa commit); ô **tìm kiếm** lọc mọi bảng cùng lúc (giữ nguyên ô nhập khi dữ liệu tự cập nhật); **bấm tiêu đề cột để sắp xếp** ▲▼ (27 cột sắp xếp được); **dòng tổng** ở chân bảng Phòng ban và Đơn hàng (tfoot dính đáy); tiêu đề cột **dính trên** khi cuộn bảng (mỗi bảng cuộn riêng cao tối đa 440px); nút **CSV ⤓** từng bảng (UTF-8 BOM, mở thẳng Excel — việc, đơn, phòng ban, phiên, hoạt động); nút **↻ Tải lại**; hàng kẻ sọc; số việc chờ/đang làm > 0 tô vàng. Bảng chỉ vẽ lại khi nội dung đổi và giữ vị trí cuộn.

## Cập nhật 28–31/12/2026

- **Điều hành · Kanban · Quy trình · Kho 19 · Tổng quan · giao diện mobile** (`dieu-hanh.js`, `quy-trinh.js`, `kho19.js`, `tong-quan.js`, `nut-bao-cao.js`, `canh.js` + CSS riêng): trong 📋 Việc có nút **▥ Kanban**, **Điều hành**, **Quy trình**, ô tìm việc không dấu + lọc theo phòng ban, nút "Soạn bàn giao" ở việc đã xong; bảng số liệu có nút **Điều hành** (tổng quan theo phòng/agent); thanh trên gọn cho màn hình nhỏ (`☰ Phòng ban`).
- **Xem tệp agent đang làm** (ý tưởng `eliautobot/my-virtual-office` 0.24 — "see, open and edit the files your agents work on"): đường dẫn tệp trong Hoạt động / Phiên Claude Code / Bảng số liệu thành link — bấm mở hộp xem nội dung. API `GET /phongh-office/api/tep?duong=…`: chỉ nhận từ localhost, chỉ tệp trong `D:\MCP GOOGLE`, tệp thường ≤ 300KB.
- **Hạn mức MiniMax Token Plan** (ý tưởng `onllm-dev/onWatch`, `sylearn/AIUsage`, `realiti4/claude-swap`): `GET /phongh-office/api/han-muc` (cache 1 phút) gọi `api.minimax.io/v1/token_plan/remains` → hiện **% còn lại 5h / tuần** cạnh token hôm nay, thêm 2 ô KPI **HẠN MỨC 5H / TUẦN** trên bảng số liệu, cảnh báo đỏ khi 5h còn ≤ 15%. Trên **màn hình 3D** có chip gọn cố định góc phải trên: `⚡ AI còn X% (5h) / Y% (tuần)` — ẩn khi chuyển sang bảng số liệu, ẩn trên GitHub Pages; màu vàng khi 5h ≤ 30%, đỏ khi ≤ 15%; di chuột xem thời gian đặt lại; tự cập nhật **mỗi 1 phút**.
- **Gợi ý git** (ý tưởng "Git board recommends the next action" của SaturnLoft): khối KHO MÃ và bảng số liệu có dòng **Gợi ý:** — có commit chưa đẩy → bấm ☁ Đồng bộ / push; có commit chờ kéo; còn file chưa commit; hoặc kho mã sạch.

## 💼 Kiếm tiền: tab DỊCH VỤ + ĐƠN HÀNG (26/12/2026)

Dựng từ nghiên cứu thị trường (xem [`NGHIEN-CUU.md`](NGHIEN-CUU.md)). Nút **💼 Dịch vụ** trên thanh trên mở bảng gồm:

- **5 bước kiếm tiền** tóm tắt từ nghiên cứu (chọn 1 ngách, bán kết quả không bán giờ, giá theo giá trị, thu 50% trước, luôn có bước kiểm chứng).
- **6 gói dịch vụ bán được** (`goi-dich-vu.js`): Landing page bán hàng · Content 30 ngày (Fanpage + TikTok) · Chiến dịch marketing đa kênh · Tìm khách & chào hàng · MVP phần mềm/web app · Khảo sát → tự động hoá quy trình. Mỗi gói có: thời gian, giá gợi ý, các bước (theo runbook NEXUS của agency-agents), agent thật (slug), đầu ra, tiêu chí nghiệm thu.
  - **➕ Giao gói vào hàng đợi** → tạo việc (kèm tên khách nếu điền) và trả lệnh copy cho Claude Code.
  - **🧑‍💼 Thuê đội của gói** → cài đúng các agent của gói vào `.claude/agents/phongh/` (cần server máy).
- **Đơn hàng & doanh thu**: ghi khách / gói / giá / trạng thái (Đã báo giá → Đã cọc → Đã thu tiền), bấm chuyển trạng thái, tổng **Đã thu / Chờ thu**. Lưu ở `du-lieu/don.json` (API `GET/POST /phongh-office/api/don`).

## Giao diện 3D (26/12/2026 — bản nâng cấp "văn phòng kính hiện đại")

Sàn đá bóng + viền đồng, sàn gỗ óc chó từng phòng (texture vẽ bằng canvas), vách kính trong + khung kim loại tối, tường nhấn sau bàn với đèn LED màu phòng ban, thảm tròn màu phòng ban, nội thất 3D thật từ **Kenney Furniture Kit (CC0)**: bàn làm việc, ghế, laptop, bàn phím/chuột, đèn bàn, cây cảnh, kệ sách, ghế sofa/lounge, thùng rác; màn hình số liệu phát sáng (vẽ bằng canvas); đèn LED hành lang, logo **PHONGH** trên sân, đổ bóng mềm, ánh sáng vàng ấm + phản chiếu môi trường (RoomEnvironment). Nhân vật có vòng sáng màu phòng ban dưới chân.

## Có gì trong văn phòng

| Thành phần | Nguồn thật |
|---|---|
| 18 phòng trong 3D (6 cột × 3 hàng) | 18 phòng ban trong `divisions.json` — tên tiếng Việt + emoji + màu riêng từng phòng; sàn nhà lấy màu phòng ban |
| Bảng "N agent" treo trên từng phòng | số file `.md` thật của phòng ban đó |
| Bảng PHÒNG BAN bên trái | 18 phòng ban + số agent; ô **Tìm agent…** tìm trên toàn bộ 269 agent; cuối bảng là **HOẠT ĐỘNG THẬT (HOOK)** |
| Bấm một phòng ban | camera phóng tới phòng, mở danh sách agent thật + nút **Thuê phòng ban** |
| Bấm một agent | mô tả + vibe + đường dẫn file + subagent slug; nút **📄 Đọc file .md** (tải nguyên văn từ GitHub), **↗ Mở trên GitHub**, **🧑‍💼 Thuê agent này** |
| Thanh **Giao việc** dưới cùng | chọn phòng ban / agent / nội dung → lưu việc + lệnh copy sẵn cho Claude Code |
| Nút **📋 Việc** trên thanh trên | hàng đợi việc (chờ làm / đang làm / xong / lỗi, ketQua, copy lại lệnh) + hoạt động thật |
| Trưởng phòng mỗi phòng | 1 nhân vật sprite **nữ doanh nhân thanh lịch sinh riêng cho từng phòng ban** (`phongh-office/linh_vat/<id>.png`, MiniMax Image-01) + tên phòng, lúc rảnh đi lại trong phòng |
| Bảng số liệu trên thanh trên | 18 phòng ban · 269 agent · **việc chờ** · **đã thu** (cập nhật theo hàng đợi + đơn hàng) |
| Bảng treo trên phòng trong 3D | số agent + **số việc đang chờ / đang làm** của phòng ban đó (tự cập nhật) |
| Hồ sơ agent | thêm nút **📝 Giao việc cho agent này** → đóng hồ sơ, chọn sẵn agent ở ô giao việc, gõ việc là gửi |
| Hàng đợi việc | nút **📋 Copy lệnh làm tất cả việc đang chờ** (một lệnh cho Claude Code làm lần lượt hết hàng đợi) |
| Lệnh copy sẵn | gọi `tools/cap-nhat-viec.cjs <id> dang-lam|xong|loi ["ketQua"]` để Claude Code cập nhật trạng thái việc chắc chắn |

Trên **GitHub Pages không có server** → xem được danh mục/3D/tìm kiếm/đọc file `.md` + dữ liệu đã đồng bộ (việc, đơn hàng, doanh thu — chỉ xem); ô Giao việc, nút Thuê, copy lệnh và Hoạt động thật cần bản chạy máy (`localhost`).

## Đồng bộ local ↔ GitHub Pages

- Mỗi khi giao việc / ghi đơn / đổi trạng thái đơn / thuê agent, server local chờ **8 giây** sau thay đổi cuối rồi ghi dữ liệu vào `phongh-office/du-lieu-trang-thai.json` (việc — bỏ phần `lenh` riêng của máy, đơn hàng, tổng đã thu, agent đã thuê), `git pull --rebase --autostash origin main`, **commit + push CHỈ file đó** lên nhánh `main`. Không đụng file đang sửa dở của phiên khác.
- Nút **☁ Đồng bộ** trên thanh trên: local hiện "☁ Đã đồng bộ HH:MM" (bấm để đồng bộ ngay); bản Pages hiện giờ đồng bộ cuối và chỉ xem.
- Trên GitHub Pages, trang tự đọc `du-lieu-trang-thai.json`: hàng đợi việc, đơn hàng/doanh thu, số việc chờ, số đã thu, phòng ban đã thuê — tất cả ở chế độ **chỉ xem** (không có nút copy lệnh, form ghi đơn hay nút cài agent).
- Ghi chú: `lenh` (lệnh copy cho Claude Code) không đưa lên mạng. Mỗi lần mở server, dữ liệu trên repo được khôi phục vào `du-lieu/viec/` + `don.json` nếu máy chưa có.

**⚠️ Repo `phongh-town` là PUBLIC** — mọi thứ trong `du-lieu-trang-thai.json` (nội dung việc, tên khách hàng, giá trị đơn, doanh thu) **công khai trên GitHub**. Đừng ghi tên khách/giá bạn không muốn công khai; muốn che thì tắt đồng bộ (đừng chạy server có sync, hoặc xoá `phongh-office/du-lieu-trang-thai.json` khỏi repo).

**Lưu ý GitHub Pages:** Pages có giới hạn ~10 lần build/giờ. Thay đổi dồn dập trong thời gian ngắn thì dữ liệu vẫn được push lên repo (không mất), nhưng bản Pages có thể cập nhật trễ tới lần build thành công kế tiếp — bấm **☁ Đồng bộ** để đẩy ngay khi cần. Dữ liệu cũ vẫn còn trong lịch sử git của repo công khai.

## API cục bộ (trong `tools/serve.mjs`, chỉ khi chạy server trên máy)

| Route | Việc |
|---|---|
| `GET /phongh-office/api/viec` | danh sách việc (`du-lieu/viec/*.json`, kèm `lenh`) + danh sách agent đã thuê + trạng thái đồng bộ `dongBo` |
| `POST /phongh-office/api/viec` | tạo việc `{ phongBan, agent?, noiDung }` → trả `{ viec, lenh }`; hẹn đồng bộ GitHub sau 8 giây |
| `GET /phongh-office/api/su-kien?since=N` | hoạt động thật hook ghi vào `du-lieu/events.jsonl` + `phien` (phiên Claude Code đang chạy, trạng thái chờ duyệt) + `dungLuong` (token hôm nay) |
| `GET /phongh-office/api/thue` | các slug đã cài trong `.claude/agents/phongh/` |
| `POST /phongh-office/api/thue` | cài agent `{ phongBan, agent? }` từ GitHub → `.claude/agents/phongh/<slug>.md` (tải song song 8 file, có cache `du-lieu/md-cache/`); hẹn đồng bộ |
| `GET /phongh-office/api/dong-bo` | trạng thái đồng bộ + dữ liệu công khai hiện tại |
| `POST /phongh-office/api/dong-bo` | đồng bộ ngay (pull → ghi `du-lieu-trang-thai.json` → commit + push) |
| `POST /phongh-office/api/chat` | hỏi agent `{ slug, tinNhan, lichSu? }` → gọi API thật (chỉ localhost), trả `{ traLoi, model }` |
| `GET /phongh-office/api/git` | trạng thái kho mã: nhánh, file thay đổi, commit gần nhất, link GitHub |
| `GET /phongh-office/api/han-muc` | % hạn mức MiniMax còn lại (cửa sổ 5h + tuần, cache 2 phút) |
| `GET /phongh-office/api/tep?duong=…` | đọc nội dung 1 tệp trong `D:\MCP GOOGLE` (chỉ localhost, ≤ 300KB) |

Thư mục `phongh-office/du-lieu/` (việc, sự kiện, cache .md, `dong-bo.json`) nằm trong `.gitignore`. File `du-lieu-trang-thai.json` thì **nằm trong repo** (để Pages đọc được).

## Các file

| File | Việc |
|---|---|
| `du-lieu.js` | **Tự động sinh** bởi `tools/tao-du-lieu-phongh.cjs` — 18 phòng ban + 269 agent. Đừng sửa tay |
| `goi-dich-vu.js` | 6 gói dịch vụ + 5 bước kiếm tiền + `taoNoiDungGoi()` |
| `bang-gia.json` | Giá ước tính USD / 1 triệu token theo model (sửa tay khi giá đổi) |
| `NGHIEN-CUU.md` | Tóm tắt nghiên cứu web · TikTok · Facebook · GitHub + nguồn |
| `cau-hinh.js` | Mặt bằng 6×3, tên tiếng Việt, màu sàn, danh sách nhân vật |
| `canh.js` | Cảnh 3D Three.js (giống `van-phong-ai/canh.js`, bỏ kịch bản giao việc) |
| `app.js` | Bảng phòng ban, tìm kiếm, hồ sơ phòng ban/agent, giao việc, hàng đợi, thuê phòng ban, hoạt động hook |
| `index.html` | Giao diện + CSS |
| `tools/hook-claude-code.mjs` | Hook PreToolUse/Notification/Stop/SubagentStop ghi hoạt động thật + token hôm nay |
| `tools/gan-hook.cjs` | Gắn / xem / gỡ 4 hook trong `.claude/settings.json` (có sao lưu) |
| `tools/cap-nhat-viec.cjs` | Cập nhật nhanh 1 việc (dang-lam / xong / loi / cho) từ terminal |
| `tools/gen-nhan-vat.mjs` | Sinh 18 ảnh trưởng phòng (MiniMax Image-01, nền cyan) |
| `linh_vat/` | 18 ảnh PNG trưởng phòng (gốc `linh_vat_goc/` bị gitignore) |
| `mo_hinh/FurnitureKit/` | 25 mô hình GLB nội thất Kenney Furniture Kit (CC0) + License.txt |
| `chay.cmd` | Double-click để chạy server (cổng 3421) |

## Cập nhật dữ liệu khi repo agency-agents có agent mới

```
gh api repos/msitarzewski/agency-agents/tarball/main > repo.tar.gz
mkdir %TEMP%\agency-agents-src && tar -xzf repo.tar.gz -C %TEMP%\agency-agents-src
node tools\tao-du-lieu-phongh.cjs %TEMP%\agency-agents-src\<thư-mục-vừa-giải-nén>
node tools\check-phongh.cjs        (server 3421 đang chạy; hoặc PHONGH_PORT=3422)
```

Script chỉ đọc file `.md` của repo đó, **không chạy** script nào bên trong. Bản hiện tại: commit `20fd2f1`, 269 agent / 18 phòng ban, ngày 25/12/2026.

## Giới hạn đã biết

- Trưởng phòng là 18 ảnh tĩnh sinh bằng MiniMax Image-01 (không xoay theo hướng đi, giống sprite cũ).
- Lệnh copy sẵn **không tự chạy** Claude Code — bạn dán vào phiên Claude Code để nó làm (an toàn, không tự ý gọi API tốn tiền).
- Subagent mới thuê chỉ có hiệu lực sau khi mở phiên Claude Code mới (Claude Code đọc `.claude/agents/` lúc khởi động).
- Nút "Đọc file .md" / "Thuê" cần Internet (gọi GitHub); đã tải 1 lần thì nằm trong `du-lieu/md-cache/`.
