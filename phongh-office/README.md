# PhongH — Văn phòng AI 3D (18 phòng ban · 269 agent)

Văn phòng 3D mới của PhongH Town, dựng theo repo GitHub **msitarzewski/agency-agents** (clip TikTok `@thaihuyai`): 18 phòng ban theo `divisions.json`, 269 agent thật đọc từ frontmatter từng file `.md` (tên, mô tả, vibe, emoji, đường dẫn file). Repo gốc giấy phép **MIT**.

- **Xem trên mạng:** <https://phongnguyen1187-eng.github.io/phongh-town/phongh-office/>
- **Chạy trên máy:** trong `phongh-town/` chạy `node tools\serve.mjs` → <http://localhost:3421/phongh-office/> (hoặc double-click `phongh-office\chay.cmd`). Đây là trang tĩnh, **không cần server riêng** như AGENT HQ.

## Có gì

| Thành phần | Nguồn thật |
|---|---|
| 18 phòng trong 3D (6 cột × 3 hàng) | 18 phòng ban trong `divisions.json` — tên tiếng Việt + emoji + màu riêng từng phòng; sàn nhà lấy màu phòng ban |
| Bảng "N agent" treo trên từng phòng | số file `.md` thật của phòng ban đó |
| Bảng PHÒNG BAN bên trái | 18 phòng ban + số agent; ô **Tìm agent…** tìm trên toàn bộ 269 agent (tên, mô tả, vibe, slug) |
| Bấm một phòng ban (bên trái hoặc bấm phòng trong 3D) | camera phóng tới phòng, mở danh sách **agent thật** của phòng ban: tên, emoji, mô tả |
| Bấm một agent | mô tả + vibe + đường dẫn file; nút **📄 Đọc file .md** tải nguyên văn file từ `raw.githubusercontent.com` (cần mạng) và nút **↗ Mở trên GitHub** |
| Trưởng phòng mỗi phòng | 1 nhân vật sprite (dùng lại 11 ảnh `../linh_vat_moi/`, gán theo phòng ban) + tên phòng, lúc rảnh đi lại trong phòng |

Không có mô phỏng giao việc / quay màn hình như `van-phong-ai` — trang này để xem và tra cứu đội 269 agent.

## Các file

| File | Việc |
|---|---|
| `du-lieu.js` | **Tự động sinh** bởi `tools/tao-du-lieu-phongh.cjs` — 18 phòng ban + 269 agent (tên, mô tả, vibe, emoji, file). Đừng sửa tay |
| `cau-hinh.js` | Mặt bằng 6×3, tên tiếng Việt, màu sàn, danh sách nhân vật |
| `canh.js` | Cảnh 3D Three.js (giống `van-phong-ai/canh.js`, bỏ kịch bản giao việc) |
| `app.js` | Bảng phòng ban, tìm kiếm, cửa sổ hồ sơ phòng ban/agent, tải file `.md`, đi lại lúc rảnh |
| `index.html` | Giao diện + CSS |
| `chay.cmd` | Double-click để chạy server tĩnh (cổng 3421) |

## Cập nhật dữ liệu khi repo agency-agents có agent mới

```
gh api repos/msitarzewski/agency-agents/tarball/main > repo.tar.gz
mkdir %TEMP%\agency-agents-src && tar -xzf repo.tar.gz -C %TEMP%\agency-agents-src
node tools\tao-du-lieu-phongh.cjs %TEMP%\agency-agents-src\<thư-mục-vừa-giải-nén>
node tools\check-phongh.cjs        (server 3421 đang chạy; hoặc PHONGH_PORT=3422)
```

Script chỉ đọc file `.md` của repo đó, **không chạy** script nào bên trong. Bản hiện tại: commit `20fd2f1`, 269 agent / 18 phòng ban, ngày 25/12/2026.

## Giới hạn đã biết

- Trưởng phòng dùng lại 11 ảnh nhân vật `linh_vat_moi/` (không sinh 18 ảnh mới).
- Nút "Đọc file .md" cần Internet (gọi GitHub); không có mạng vẫn xem được mô tả/vibe, bấm "Mở trên GitHub" để xem sau.
- Ảnh trong `../linh_vat_moi/` và Three.js trong `../vendor/` → mở qua server hoặc GitHub Pages, không mở file://.
