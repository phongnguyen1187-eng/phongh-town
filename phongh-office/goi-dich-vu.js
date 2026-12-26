/* Gói dịch vụ bán được — dựng từ nghiên cứu thị trường AI agency 2026 (xem NGHIEN-CUU.md)
   và 4 runbook NEXUS của repo agency-agents (startup-mvp, marketing-campaign, enterprise-feature, incident-response).
   Giá chỉ là GỢI Ý tham khảo — tự điều chỉnh theo thị trường và khách hàng của bạn. */

export const GOI = [
  {
    id: 'landing-page', icon: '🖥️', ten: 'Landing page bán hàng',
    moTa: 'Dựng trang giới thiệu 1 sản phẩm/dịch vụ để thu khách (Zalo/điện thoại), có kiểm tra trên điện thoại.',
    thoiGian: '3–5 ngày', gia: '3–8 triệu đ / trang',
    phongBan: ['design', 'engineering', 'marketing', 'testing'],
    agents: ['design-ux-architect', 'design-ui-designer', 'engineering-frontend-developer', 'marketing-growth-hacker', 'marketing-seo-specialist', 'testing-evidence-collector', 'testing-performance-benchmarker'],
    buoc: [
      'UX Architect + UI Designer: wireframe, bố cục, màu/font theo thương hiệu khách (1 trang, 1 mục tiêu duy nhất).',
      'Frontend Developer: dựng HTML/CSS/JS responsive (mobile trước), form để lại thông tin / nút Zalo-điện thoại.',
      'Growth Hacker + SEO Specialist: tiêu đề, lời chào, nút kêu gọi, thẻ meta, tốc độ tải.',
      'Evidence Collector + Performance Benchmarker: chụp ảnh mobile/desktop, kiểm 0 lỗi console, ghi điểm tải.',
    ],
    dauRa: ['landing/index.html + assets/', 'design/wireframe.md', 'marketing/noi-dung-landing.md', 'reports/kiem-tra-landing.md'],
    chuan: 'Mở được trên điện thoại, nút liên hệ hoạt động, 0 lỗi console, có ảnh chụp kiểm chứng và điểm tải.',
  },
  {
    id: 'content-30-ngay', icon: '📅', ten: 'Content 30 ngày (Fanpage + TikTok)',
    moTa: 'Lịch nội dung + 30 bài đăng + kịch bản video cho 1 tháng, đồng bộ giọng thương hiệu.',
    thoiGian: '1 tuần setup, dùng cả tháng', gia: '3–10 triệu đ / tháng',
    phongBan: ['marketing', 'design', 'research', 'support'],
    agents: ['product-trend-researcher', 'marketing-social-media-strategist', 'marketing-content-creator', 'marketing-tiktok-strategist', 'design-brand-guardian', 'marketing-multi-platform-publisher', 'support-analytics-reporter'],
    buoc: [
      'Trend Researcher + Social Media Strategist: 10 chủ đề theo mùa/ngách + lịch đăng 30 ngày.',
      'Content Creator + TikTok Strategist: 30 bài (tiêu đề + câu hỏi + trả lời + CTA) và 12 kịch bản video.',
      'Brand Guardian: kiểm giọng thương hiệu, sửa cho đồng nhất; gắn nhãn phần cần chủ duyệt.',
      'Multi-Platform Publisher: xếp lịch đăng từng nền tảng, danh sách chờ duyệt (KHÔNG tự đăng khi chưa duyệt).',
      'Analytics Reporter: bộ 5 chỉ số theo dõi sau 7 ngày (tiếp cận, tương tác, bình luận, chia sẻ, liên hệ).',
    ],
    dauRa: ['content/lich-30-ngay.md', 'content/bai-dang-30-ngay.md', 'content/kich-ban-video.md', 'reports/kpi-theo-doi.md'],
    chuan: 'Đủ 30 ngày nội dung, mỗi bài có câu hỏi + CTA; không bịa số liệu; chờ duyệt mới đăng.',
  },
  {
    id: 'chien-dich-da-kenh', icon: '🚀', ten: 'Chiến dịch marketing đa kênh',
    moTa: 'Chiến dịch 2–4 tuần cho 1 sản phẩm/dịp (Tết, ra mắt…): thông điệp, nội dung, kịch bản video, cách đo.',
    thoiGian: '2–4 tuần', gia: '8–25 triệu đ / chiến dịch',
    phongBan: ['marketing', 'design', 'product', 'project-management', 'support'],
    agents: ['product-trend-researcher', 'marketing-social-media-strategist', 'marketing-growth-hacker', 'marketing-content-creator', 'marketing-tiktok-strategist', 'marketing-instagram-curator', 'marketing-email-strategist', 'design-brand-guardian', 'project-management-experiment-tracker', 'support-analytics-reporter'],
    buoc: [
      'Trend Researcher: chốt ngách + thông điệp chính + 3 nỗi đau khách hàng.',
      'Social Media Strategist + Growth Hacker: cơ chế chiến dịch, ưu đãi, chọn 2 kênh chính.',
      'Content Creator + TikTok/Instagram + Email: 10 nội dung và kịch bản video cho từng kênh.',
      'Brand Guardian: kiểm thương hiệu, giọng điệu, pháp lý cơ bản.',
      'Analytics Reporter: bảng đo (tiếp cận, tương tác, khách để lại thông tin) và cách báo cáo hằng tuần.',
    ],
    dauRa: ['marketing/chien-dich-tuan-1-4.md', 'content/noi-dung-chien-dich.md', 'reports/bo-chi-so-chien-dich.md'],
    chuan: 'Mỗi nội dung có mục tiêu + chỉ số đo; kế hoạch đủ tuần 1–4; không bịa số; không tự đăng.',
  },
  {
    id: 'tim-khach-chao-hang', icon: '🎯', ten: 'Tìm khách & chào hàng',
    moTa: 'Gói 1 trang bán hàng, danh sách khách tiềm năng, tin nhắn/DM mẫu và 1 trang báo giá.',
    thoiGian: '3–5 ngày', gia: '2–5 triệu đ / lần (hoặc hoa hồng)',
    phongBan: ['sales', 'marketing', 'research'],
    agents: ['sales-offer-lead-gen-strategist', 'sales-outbound-strategist', 'marketing-content-creator', 'sales-proposal-strategist', 'sales-discovery-coach', 'product-trend-researcher'],
    buoc: [
      'Offer & Lead Gen Strategist: chốt 1 offer + giá + bằng chứng tin cậy.',
      'Trend Researcher + Outbound Strategist: 30–50 khách tiềm năng (ngành, khu vực, kênh liên hệ) — chỉ tiêu chí tìm + nơi tra, KHÔNG bịa tên/số điện thoại.',
      'Content Creator: 3 mẫu tin nhắn/DM + 1 bài đăng chào gói.',
      'Proposal Strategist: 1 báo giá gọn 1 trang (phạm vi, giá, thời gian, điều kiện).',
      'Discovery Coach: 8 câu hỏi khảo sát nhu cầu + kịch bản theo đuổi 3 bước (gọi 1, nhắc 3 ngày, chốt 7 ngày).',
    ],
    dauRa: ['sales/offer.md', 'sales/khach-tiem-nang.md', 'sales/mau-tin-nhan.md', 'sales/bao-gia-1-trang.md'],
    chuan: 'Không bịa danh tính/liên hệ khách; mọi giá có ghi chú nguồn; báo giá nêu rõ phạm vi + điều kiện.',
  },
  {
    id: 'mvp-phan-mem', icon: '🛠️', ten: 'MVP phần mềm / web app',
    moTa: 'Bản chạy được cho 1 ý tưởng: 1 luồng chính từ đầu đến cuối, có kiểm chứng, sẵn sàng cho 10 người dùng đầu tiên.',
    thoiGian: '4–6 tuần', gia: '25–100 triệu đ / dự án',
    phongBan: ['product', 'design', 'engineering', 'testing', 'project-management', 'marketing'],
    agents: ['agents-orchestrator', 'project-manager-senior', 'product-sprint-prioritizer', 'design-ux-architect', 'engineering-frontend-developer', 'engineering-backend-architect', 'engineering-devops-automator', 'testing-evidence-collector', 'testing-reality-checker', 'marketing-growth-hacker'],
    buoc: [
      'Orchestrator + PM: phạm vi MVP 1 tuần — chốt 3 tính năng lõi, chia sprint (theo runbook startup-mvp của repo).',
      'UX Architect + Frontend + Backend: dựng 1 luồng chính từ đầu đến cuối, chạy được.',
      'DevOps Automator: môi trường chạy + cách deploy + backup.',
      'Evidence Collector + Reality Checker: kiểm luồng chính trên bản chạy thật, chụp bằng chứng, chặn nếu lỗi.',
      'Growth Hacker: kế hoạch cho 10 người dùng đầu tiên và cách thu phản hồi.',
    ],
    dauRa: ['app/ (mã nguồn chạy được)', 'docs/pham-vi-mvp.md', 'reports/nghiem-thu-mvp.md', 'docs/huong-dan-chay.md'],
    chuan: 'Bản chạy được, luồng chính hoạt động, có ảnh chụp kiểm chứng, không bịa số liệu thị trường.',
  },
  {
    id: 'tu-dong-hoa', icon: '⚙️', ten: 'Khảo sát → tự động hoá quy trình',
    moTa: 'Chọn 1 quy trình đang làm tay rồi tự động hoá một nửa: script/webhook/LLM đơn giản, có chốt an toàn và cách đo.',
    thoiGian: '2–3 tuần (từ khảo sát)', gia: '5–30 triệu đ setup + 2–6 triệu đ / tháng',
    phongBan: ['engineering', 'product', 'project-management', 'support'],
    agents: ['product-sprint-prioritizer', 'engineering-ai-engineer', 'engineering-backend-architect', 'engineering-devops-automator', 'testing-api-tester', 'support-analytics-reporter', 'support-infrastructure-maintainer'],
    buoc: [
      'Sprint Prioritizer: bản đồ quy trình khách làm tay (5–8 bước), chọn 1 quy trình tốn thời gian nhất.',
      'AI Engineer + Backend Architect: thiết kế tự động hoá (script/webhook/LLM) có bước duyệt và chốt an toàn.',
      'DevOps Automator: chạy thử + log + cách dừng khẩn.',
      'API Tester + Infrastructure Maintainer: chạy thử 2 lần, ghi lỗi và chi phí vận hành.',
      'Analytics Reporter: báo cáo tiết kiệm giờ/tháng kèm cách đo (có mốc trước–sau).',
    ],
    dauRa: ['automation/ (script/cấu hình)', 'docs/quy-trinh-truoc-sau.md', 'reports/kiem-tra.md', 'docs/chi-phi-van-hanh.md'],
    chuan: 'Chạy 2 lần liên tiếp không lỗi, có log, có cách dừng tay; không tự gửi/đăng ra ngoài khi chưa duyệt.',
  },
];

export const GOI_MAP = Object.fromEntries(GOI.map((g) => [g.id, g]));

// 5 bước bán được tiền — rút từ nghiên cứu (ideaproof.io, taskip, reddit r/ClaudeCode) — xem NGHIEN-CUU.md
export const KINH_TIPS = [
  'Chọn 1 ngách duy nhất trong 6 tháng đầu (vd: trái cây/ thực phẩm/ spa/ cửa hàng địa phương) — dễ chốt và dễ có case study.',
  'Bán kết quả, không bán giờ: khảo sát (audit) → làm (build) → bảo trì hằng tháng (retainer = nguồn thu chính).',
  'Giá theo giá trị: lấy tiền tiết kiệm/doanh thu 90 ngày chia 3 làm phí setup; bảo trì 15–25% phí setup mỗi tháng.',
  'Thu 50% trước — 50% khi giao; 3 khách đầu giảm 50% để lấy ảnh chụp/bằng chứng làm case study.',
  'Mọi gói đều có bước kiểm chứng (Evidence Collector / Reality Checker): không có bằng chứng thì chưa bàn giao.',
];

export function taoNoiDungGoi(goi, khach = '') {
  const dong = [
    `GÓI: ${goi.ten}${khach ? ' — Khách: ' + khach : ''}`,
    goi.moTa,
    'BƯỚC:',
    ...goi.buoc.map((b, i) => `${i + 1}. ${b}`),
    'ĐẦU RA: ' + goi.dauRa.join(' · '),
    'TIÊU CHÍ NGHIỆM THU: ' + goi.chuan,
    'Subagent gợi ý (slug): ' + goi.agents.join(', '),
  ];
  return dong.join('\n').slice(0, 1900);
}
