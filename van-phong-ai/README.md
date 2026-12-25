# AGENT HQ — Văn phòng AI agent 3D (Văn phòng 24/7)

Bản dựng theo series **"Văn phòng AI agent 3D"** của TikTok `@vhtk_nguoivanhanh`: một văn phòng 3D nhìn từ trên xuống, đội agent ngồi từng phòng, có bảng **TRUNG TÂM GIÁM SÁT**, ô giao việc, tự chạy và quay màn hình.

- **Xem trên mạng:** <https://phongnguyen1187-eng.github.io/phongh-town/van-phong-ai/> · tự chạy: thêm `#auto`
- **Chạy trên máy (giống video — có server + hook):** xem mục 2.

---

## 1. Có gì trong văn phòng

| Phòng | Ai ngồi | Việc khi được giao |
|---|---|---|
| Phòng Giám đốc | Giám đốc | Nhận yêu cầu từ ô giao việc, ra lệnh "Giao việc", nhận báo cáo cuối |
| Phòng Điều phối | Điều phối | Đọc yêu cầu (`Read · yêu cầu`), chia nhỏ thành các việc cho từng phòng, gom kết quả |
| (đi lại khắp văn phòng) | Chính | Người đưa thư: nhận yêu cầu từ Giám đốc → mang sang Điều phối → cuối cùng mang báo cáo ngược lên Giám đốc |
| Phòng Nghiên cứu | Nghiên cứu | `WebSearch`, `Read research/`, `Write ghi-chu.md` |
| Phòng Viết bài | Viết bài | `Read research/`, `Write bai-dang.md` / `bao-cao-tuan.md` |
| Phòng Kiểm duyệt | Kiểm duyệt | `Read`, `Check · 7 điểm`, `KẾT_QUẢ · PASS` |
| Phòng Đăng Facebook | Đăng Facebook | `Read KIEM.md`, `Bash · post.mjs preview`, `Bash · post.mjs publish` |
| Phòng Đo số liệu | Đo số liệu | `Read reports/`, `Bash · tính tỉ lệ tương tác`, `Write BAO_CAO.md` |
| Phòng Trả lời comment | Trả lời comment | `Read content/bình-luận`, `Phân loại · 5 nhóm`, `Write TRA_LOI.md` |
| Chợ trái cây | Chợ trái cây | Cửa hàng TONY FRUIT — trang trí, đứng quầy |
| Phòng họp · Sảnh lễ tân · Khu làm việc mở | — | Trang trí |

Nhân vật dùng lại 7 ảnh `linh_vat_moi/` của PhongH Town + 3 ảnh mới `giam-doc`, `dieu-phoi`, `chinh` (xem `NGUON.md` mục 2).

## 2. Chạy trên máy

Máy này không có Python → dùng Node. Trong thư mục `phongh-town`:

```
node van-phong-ai\server.mjs
```

→ mở <http://localhost:4317/van-phong-ai/> · tự chạy: <http://localhost:4317/van-phong-ai/#auto>

Hoặc double-click `van-phong-ai\chay.cmd`.

Server chỉ làm 3 việc: trả file tĩnh của `phongh-town/` (để trang dùng `../vendor`, `../linh_vat_moi`), đọc `du-lieu/events.jsonl` cho trang, và ghi yêu cầu từ ô giao việc vào `du-lieu/giao-viec.jsonl`.

**Không cần server vẫn xem được** (trang tự chạy hoàn toàn phía trình duyệt như bản GitHub Pages).

## 3. Dùng thế nào

| Việc | Cách làm |
|---|---|
| Giao việc | Gõ vào ô dưới cùng rồi Enter (hoặc bấm 1 trong 4 nút gợi ý) |
| Kịch bản theo từ khoá | *báo cáo/tổng kết/số liệu/bán hàng* → Đo số liệu + Trả lời comment + Viết bài + Kiểm duyệt · *comment/trả lời/bình luận* → Trả lời comment + Kiểm duyệt + Đăng Facebook · *viết/đăng/fanpage/nội dung/bài* → Nghiên cứu + Viết bài + Kiểm duyệt + Đăng Facebook · còn lại → cả 6 phòng |
| **Tự động** | Chạy hết các bước. **Duyệt tay**: dừng ngay trước bước `post.mjs publish`, hiện nút **Duyệt — cho đăng** (giống cổng duyệt của `marketing-ai-agent`) |
| **▶ Chạy thử** | Tự gõ lần lượt 4 câu mẫu, ăn theo kịch bản, có phụ đề dưới màn hình; `#auto` trong link cũng bật |
| **⏺ Quay màn hình** | Trình duyệt hỏi chọn tab/cửa sổ → chọn tab này → tự bật Chạy thử → bấm **⏹ Dừng quay** → tải `van-phong-24-7.webm` |
| Xem gần | Bấm vào một phòng (camera phóng tới phòng) · **Toàn cảnh** để về lại · kéo để xoay, lăn để phóng to |
| Lúc rảnh | Nhân vật rời bàn đi lại trong phòng rồi về bàn gõ phím; Chính đi tuần giữa Giám đốc – Điều phối – Sảnh |

## 4. Hook Claude Code (tùy chọn, giống video "Claude tự gắn hook")

`tools/hook-claude-code.cjs` đọc JSON hook từ stdin và ghi 1 dòng vào `du-lieu/events.jsonl`:
`{ luc, ten, loai, congCu, chiTiet }`. Server trả các dòng mới qua `GET /van-phong-ai/api/su-kien?since=N`; trang in chúng vào **HOẠT ĐỘNG TRỰC TIẾP** (màu vàng, không lẫn với mô phỏng).

Script **không tự gắn hook** — muốn dùng thì tự thêm vào `.claude/settings.json`:

```json
{
  "hooks": {
    "PreToolUse": [{ "matcher": "*", "hooks": [{ "type": "command",
      "command": "node \"D:/MCP GOOGLE/marketing-ai-agent/phongh-town/van-phong-ai/tools/hook-claude-code.cjs\"" }] }]
  }
}
```

Giới hạn: hook `PreToolUse` của Claude Code không phải lúc nào cũng kèm tên subagent, nên `ten` có thể là `claude`; file ghép tên phòng khi tên transcript có `agent-<tên>`.

## 5. Thật hay mô phỏng?

**Đây là bản mô phỏng.** Các bước `Read/Write/publish…`, số giây, số công cụ, việc "Giám đốc → Chính → Điều phối → từng phòng" là kịch bản chạy trong trình duyệt để **xem và quay video** — trang không gọi Claude Code thật. Ô giao việc cũng không tự chạy agent nào: khi có server, nó chỉ ghi thêm 1 dòng vào `du-lieu/giao-viec.jsonl` để người / phiên Claude Code đọc và làm.

Muốn agent thật làm việc: dùng 6 phòng trong `agents/` qua subagent (`nghien-cuu`, `viet-bai`, `kiem-duyet`, `dang-facebook`, `do-so-lieu`, `tra-loi-comment`) — quy trình vẫn là `research/` → `content/` → `reports/`.

## 6. Các file

| File | Việc |
|---|---|
| `index.html` | Giao diện: thanh trên, bảng ĐỘI NGŨ, TRUNG TÂM GIÁM SÁT, ô giao việc, CSS |
| `cau-hinh.js` | Mặt bằng 12 phòng, 10 nhân vật, 4 kịch bản việc, 4 câu mẫu |
| `canh.js` | Cảnh 3D Three.js: toà nhà, đồ đạc, nhân vật (sprite PNG), bong bóng, camera trực giao |
| `app.js` | Luồng mô phỏng, bảng trực tiếp, nút bấm, quay màn hình, đọc sự kiện hook |
| `server.mjs` | Server Node cổng 4317 (file tĩnh + 2 API) |
| `tools/hook-claude-code.cjs` | Hook ghi `du-lieu/events.jsonl` |
| `chay.cmd` | Double-click để chạy server |

## 7. 5 câu lệnh trong video (để tham khảo)

Theo video "Văn phòng AI agent 3D tập cuối": Bước 1 kiểm Node.js; Prompt 1 "Tôi muốn có một nơi để xem các agent của mình làm việc…" (bảng giám sát + server nhỏ); Prompt 2 xây văn phòng 3D (phòng ban, tường, bàn ghế, màn hình); Prompt 3 cho đội vào văn phòng (nhân vật đi lại, mỗi người một bàn); Prompt 4 cho văn phòng chạy (gõ yêu cầu → điều phối → các phòng làm → bảng trạng thái); Prompt 5 làm văn phòng như công ty chuyên nghiệp. `van-phong-ai` này là kết quả của cả 5 bước, ráp với đội agent thật của TONY FRUIT (`marketing-ai-agent/agents/`).

## 8. Giới hạn đã biết

- Nút ⏺ Quay màn hình cần trình duyệt cho phép chia sẻ tab (Chrome/Edge); Firefox có thể không có `getDisplayMedia` đủ quyền.
- Trang dùng chung `vendor/` và `linh_vat_moi/` ở thư mục cha `phongh-town/` → phải mở qua server hoặc GitHub Pages, **không** mở trực tiếp `file://`.
- Nhân vật là sprite phẳng in từ ảnh PNG, không xoay theo hướng đi (giống PhongH Town).
