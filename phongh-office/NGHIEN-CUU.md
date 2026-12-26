# Nghiên cứu: xây văn phòng AI để làm việc & kiếm tiền (26/12/2026)

Đã tra: web (WebSearch/WebFetch), TikTok (metadata + xem khung hình clip), Facebook (bài trong group công khai), GitHub (`gh search repos`, đọc repo `msitarzewski/agency-agents`). Kết quả dưới đây là **tóm tắt có nguồn**; số liệu giá là số tự công bố của các bài/agency, chỉ để tham khảo.

---

## 1. GitHub — cộng đồng đang làm gì

| Repo / tài liệu | Đáng chú ý |
|---|---|
| `msitarzewski/agency-agents` (MIT, ~178k sao, 26/12/2026) | 18 phòng ban / 269 agent. Có **4 runbook NEXUS**: `startup-mvp` (MVP 4–6 tuần), `marketing-campaign` (chiến dịch đa kênh 2–4 tuần), `enterprise-feature` (6–12 tuần), `incident-response` (vài phút–giờ). `strategy/QUICKSTART.md`: 3 chế độ NEXUS-Full / Sprint / Micro; nguyên tắc **quality gate giữa các pha, "evidence required", tối đa 3 lần thử rồi báo người**. |
| Plugin văn phòng agent cho Claude Code/Codex (clip `@evose.ai_vn` nhắc "Luke Headquarters": lệnh `/agent-office:office`) | Subagent tự đi tới bàn, bong bóng thoại, báo đỏ khi lệnh lỗi, phòng riêng cho agent trong `.claude/agents/*.md` và `.codex/agents/*.toml`, hỗ trợ cả Claude Code + Codex, ghi chú **"office spends no model tokens: hooks only post to local server"**. → Xác nhận hướng "hook PreToolUse → server local" mà PhongH đang dùng là đúng trend. |
| `thedotmack/claude-mem` (~124k sao), `farion1231/cc-switch`, `agent-office` (plugin giám sát phiên + token/cost) | Bổ trợ: bộ nhớ phiên, đổi model, xem chi phí token. PhongH chưa cần — chỉ đáng xem nếu muốn theo dõi chi phí. |

**Bài học cho PhongH:** điều làm nên khác biệt không phải cảnh 3D mà là **vòng làm việc thật**: thuê agent → giao việc → agent làm có bằng chứng → người duyệt. Phần lớn repo/clip khác mới dừng ở mô phỏng/hình ảnh.

## 2. Web — mô hình kiếm tiền của AI automation agency 2026

Nguồn: ideaproof.io/guides/ai-automation-agency, taskip.net/ai-automation-agency-pricing, binaryflow.co/ai-automation-agency-pricing, insertchat.com/blog/ai-automation-agency-pricing, cloudmotiv.ai/ai-automation-agency-pricing-usa.

- **Mô hình 3 tầng "audit → build → retainer"**: khảo sát 2–4 giờ ($500–2.000, hoàn/phạt vào phí build) → build workflow/agent (20–60 giờ, thường **$3.000–15.000**) → bảo trì hằng tháng **$500–3.000/tháng** ("the profit engine").
- **Giá cho SMB**: phổ biến **$1.500–5.000 setup + $500–1.500/tháng**; 1 workflow đơn $500–2.500; custom agent $10.000–50.000; enterprise $150.000+.
- **Công thức định giá**: phí setup = giá trị tiết kiệm 90 ngày ÷ 3; bảo trì = 15–25% phí setup mỗi tháng. Thu **50% trước** — 50% khi giao (không net-30). Lấy 3 khách đầu giảm 50% để có case study.
- **Chọn 1 ngách duy nhất 6 tháng đầu** (bài gợi ý: dịch vụ nhà cửa, TMĐT, bất động sản, agency, dịch vụ chuyên môn). Không bán theo giờ.
- **Tìm khách**: outbound LinkedIn hằng ngày; YouTube 1–2 video demo build/tuần (hiệu ứng từ tháng 6); referral sau tháng 6. Hạn chế cold email hàng loạt / quảng cáo B2B.
- **"AI Agent World" 3D** (duong.ai/w/xay-van-phong-3d-cho-ai-agent): mục đích thật là *nhìn thấy ai đang chờ ai, kẹt ở đâu* thay vì đọc log terminal; kiến trúc state machine 9 pha (queued → … → done/failed); nhấn mạnh "hình ảnh phải khớp state" và nhiều bản chỉ là mô phỏng `"Simulation mode · no live inference"`.

## 3. TikTok Việt Nam — xu hướng và khoảng trống

Qua tìm kiếm + xem metadata/khung hình:

- `@_solouniverse` — "Xây Dựng Văn Phòng AI Agent: Team Marketing Tự Động" (20/10/2026) và loạt PhongH Town; `@ai5phut` — "Dựng AI agent ưu tiên cho chính bạn bằng Claude Code, không cần viết code": 5 chương (dựng thư mục → tuyển agent → viết sổ tay → cho ghi chép → lịch tự làm việc).
- `@evose.ai_vn` — "Phòng Marketing AI Agent 3D có thực sự làm việc cho bạn??" (22/12/2026): khoe văn phòng "Luke Headquarters" 7–8 agent, subagent đi tới bàn + nói chuyện, có gắn tag CLAUDE/CODEX, hook không tốn token.
- `@levanducaidatatrainer` — bán khóa "Tạo văn phòng ảo Agentic AI Agent với Claude AI" 4 buổi; **chính mô tả khóa ghi rõ**: dạy dựng giao diện 3D làm nền tảng, "khóa không kết nối AI thật".
- Xu hướng chung: phần lớn nội dung VN là **dạy dựng cảnh 3D đẹp** hoặc bán khóa; rất ít chỗ chỉ cách **giao việc thật + đo kết quả + thu tiền**. → Đây là chỗ PhongH có thể nổi bật.

## 4. Facebook

Bài trong group công khai "Cách dựng văn phòng AI 3D với Claude Code và Codex" (facebook.com/groups/sacmaucuocsongxaque/posts/4750886708524912): clip văn phòng AI 3D đạt ~100.000 lượt xem, nhiều người hỏi cách dựng; bình luận bàn về việc cho mỗi agent chạy model khác nhau (GPT/Gemini/Claude) phối hợp trong cùng không gian. Kết nối trong nước bị giới hạn nên chỉ đọc được phần mở đầu bài — không có số liệu kiểm chứng.

## 5. Việc đã áp dụng vào Văn phòng PhongH

| Phát hiện | Đã làm trong văn phòng |
|---|---|
| Cần bán **gói cố định** (productized), không bán giờ | Thêm tab **💼 Dịch vụ**: 6 gói bán được, mỗi gói có mô tả, thời gian, giá gợi ý, bước làm, agent thật (slug) phụ trách, đầu ra, tiêu chí nghiệm thu — lấy bước từ 4 runbook NEXUS của repo (`goi-dich-vu.js`) |
| Cần một cú bấm để biến gói thành việc thật | Nút **➕ Giao gói vào hàng đợi** → tạo việc trong hàng đợi + lệnh copy sẵn cho Claude Code; nút **🧑‍💼 Thuê đội của gói** → cài đúng các agent của gói vào `.claude/agents/phongh/` |
| Cần theo dõi tiền (báo giá → cọc → thu) | Mục **Đơn hàng & doanh thu** trong tab Dịch vụ: ghi khách/gói/giá, chuyển trạng thái, tổng đã thu / chờ thu (`du-lieu/don.json`, API `/phongh-office/api/don`) |
| "Bằng chứng trước khi bàn giao" | Mỗi gói có dòng **Nghiệm thu**; lệnh giao gói yêu cầu agent ghi sản phẩm thật + ảnh/báo cáo kiểm chứng trước khi đánh dấu xong |
| "Hình ảnh phải khớp state" | Giữ hook thật: phòng sáng + bong bóng + dòng vàng chỉ khi Claude Code thực sự gọi công cụ; không bịa hoạt động |

**Gợi ý 30 ngày tới (chưa làm — việc của bạn):** chọn 1 ngách duy nhất; thuê đội 1 gói; giao gói đầu tiên cho một khách quen tính giá giảm 50% lấy case study; đăng 1 video TikTok/Facebook quay màn hình văn phòng đang chạy lệnh thật (không phải cảnh mô phỏng); ghi đơn vào mục Đơn hàng để thấy tổng đã thu.

## Nguồn

- https://github.com/msitarzewski/agency-agents (divisions.json, strategy/runbooks.json, strategy/QUICKSTART.md)
- https://ideaproof.io/guides/ai-automation-agency
- https://taskip.net/ai-automation-agency-pricing/
- https://binaryflow.co/ai-automation-agency-pricing
- https://insertchat.com/blog/ai-automation-agency-pricing
- https://duong.ai/w/xay-van-phong-3d-cho-ai-agent
- https://www.tiktok.com/@evose.ai_vn/video/7722072244817612038
- https://www.tiktok.com/@_solouniverse/video/7698668679222938900
- https://www.tiktok.com/@ai5phut/video/7721779478833220885
- https://www.tiktok.com/@levanducaidatatrainer/video/7704285208748592392
- https://www.facebook.com/groups/sacmaucuocsongxaque/posts/4750886708524912/
