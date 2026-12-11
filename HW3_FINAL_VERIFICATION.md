# HW3 — kiểm chứng và bàn giao

Ngày **2026-12-11**, giờ báo cáo **UTC+7**. Frontend/API: **https://lab5-24521198.onrender.com/**. Repo: https://github.com/nguyenntkpvnm21/24521198_NguyenThaiKhanhNguyen_LAB5. Source commit Live khi kiểm chứng: **`3f51e2a`**, do người dùng đối chiếu Render Events. Commit bàn giao mới hơn chỉ thay docs/evidence, không thay application code.

**Hoàn thành chức năng HW3 và lượt kiểm chứng với mức bằng chứng dưới đây.** PASS là Codex quan sát trực tiếp; USER CONFIRMED là người dùng xác nhận trong Chrome thường, không đổi thành agent-observed PASS. [Contract](HW3_CONTRACT.md), [WBS](TASK_DECOMPOSITION.md), [Render config](RENDER_DEPLOYMENT.md), [audit thực tế](AI_FAILURE_AUDIT.md), [mục lục ảnh](HW3_EVIDENCE_INDEX.md). Đã push annotated tag **`lab5-hw3-done`** tại `00bcb9a`; [bản PDF HW3 ban đầu](https://github.com/nguyenntkpvnm21/24521198_NguyenThaiKhanhNguyen_LAB5/blob/cb4268a/reports/HW3_Report_24521198.pdf) được giữ trong Git history. Theo yêu cầu sau đó, [tệp PDF hiện có](reports/HW3_Report_24521198.pdf) đã đổi chữ/ảnh sang **HW2**, giữ nguyên tên file, link repo và link prompt, không tạo bản mới. Không di chuyển tag hoặc thay kết quả kiểm chứng HW3.

## Kết quả

| Tiêu chí | Kết quả / bằng chứng |
| --- | --- |
| Full-stack HTTPS | **PASS** root/deep link/assets/discovery 200, video Range 206, API list và hai API HW2 200, unknown API/missing asset JSON 404. [API/auth log](evidence/HW3-deploy-api-auth.json) |
| Google login | **USER CONFIRMED**, người dùng đăng nhập Chrome thường và gửi bằng app UI; không mock, token injection hoặc retry sửa Google login. [Nguồn xác nhận](evidence/HW3-user-confirmations.json) |
| Authenticated POST | **USER CONFIRMED `201 Created`** từ Network của người dùng; Codex trực tiếp đối chiếu persisted IDs và live delivery, không có ảnh POST từ Chrome người dùng |
| Missing/invalid Bearer | **PASS** 4 POST trên hai phòng trả 401; từng marker count MongoDB primary **0 → 0**. [Log](evidence/HW3-deploy-api-auth.json), [ảnh 401](evidence/HW3-deploy-HTTP-401.png) |
| MongoDB/Pusher pipeline | **PASS** 20 event IDs tìm thấy trên primary, đúng room A và có server sender UID. Không ghi UID/token vào evidence; không insert database hoặc trigger Pusher giả |
| ≥20 tin / một socket | **PASS quan sát nhận**: 20 tin mới, 20 ID khác nhau, không duplicate, cùng connection A **`44105.13313118`**. Người dùng gửi từ Chrome thường; Codex instrument hai tab nhận. [Acceptance](evidence/HW3-deploy-realtime-verification.json) |
| Hai phòng cách ly | **PASS** tab B connection **`44105.13313133`** nhận 0 chat-message trong lượt 20 tin của A; không có ID chung giữa hai lịch sử |
| Native OPEN count | **PASS cho hai tab theo dõi**: 142 mẫu native WebSocket.readyState, đúng một Pusher OPEN/tab trong mọi mẫu. Không wrapper/polyfill; socket startup B cũ đã đóng trước khoảng ổn định. [Raw log](evidence/HW3-deploy-realtime.json) |
| Chuyển phòng/lịch sử | **PASS** A → B → A khớp đúng API history theo thứ tự; tab B sang A cũng khớp và quay về B sạch. Lịch sử lúc đối chiếu A=35, B=1 |
| Container query | **PASS** viewport cố định 1280, container thực 599/600px dùng drawer, 601px hai cột. [Browser log](evidence/HW3-deploy-browser-layout.json) |
| Responsive | **PASS** viewport 375/320px, container tự nhiên **311.333/256px**, scrollWidth=innerWidth **375/320**, không text/control tràn ngang hoặc nút bị cắt. [375px](evidence/HW3-deploy-drawer-open-375.png), [320px](evidence/HW3-deploy-chat-320.png) |
| Keyboard/ARIA | **PASS** 8 bước Space/Tab/Enter/Escape/chọn phòng/return focus/resize; aria-expanded và aria-controls đúng, vùng ẩn bị bỏ qua khi Tab |
| Cuộn lịch sử | **PASS** ArrowDown: scrollTop 320px, scrollHeight 2030px, clientHeight 320px; ảnh 320px có partial rows do đang cuộn dọc |
| Targets/contrast/motion | **PASS** controls chat ≥44×44px, contrast dark **15.1367:1**, light **17.3489:1** từ computed colors; native reduced-motion probe không animation drawer, history scroll auto |
| Lighthouse deploy | **PASS 100/100**, Chrome 158.0.8127.108 / Lighthouse 13.5.0, Mobile Navigation Accessibility, **22:19:04 UTC+7**; không runtime error/warning/failed audit. [Report](evidence/HW3-deploy-lighthouse-report.json), [summary](evidence/HW3-deploy-lighthouse-summary.json), [ảnh](evidence/HW3-deploy-lighthouse-accessibility.png) |
| Final tests/lint/build | **PASS 483 tests / 54 files**, lint/build exit 0, chỉ warning render-counter cũ. Full suite chạy một lượt, không có source change sau đó. [Metadata](evidence/HW3-final-checks.json), [tests](evidence/HW3-final-tests.txt), [lint](evidence/HW3-final-lint.txt), [build](evidence/HW3-final-build.txt) |
| Secret/rule scan | [Kết quả scan và giới hạn](evidence/HW3-final-secret-rule-scan.json); chỉ tên loại/vị trí finding, không in giá trị secret |

## Phương pháp và tính trung thực của lượt 20 tin

CDP Network bật từ about:blank trước khi load Render ở hai tab quan sát A/B. Các tab này signed out, dùng public history/channel hiện có; người dùng gửi bằng Chrome thường đã đăng nhập. Không lấy token, gọi callback gửi app, giả auth, seed/reset, chèn MongoDB hoặc event Pusher.

Khoảng socket ổn định **22:03:22–22:09:24**; 20 frame nhận **22:05:33–22:08:13**, cùng socket A. Đối chiếu 20 IDs với API/UI/MongoDB primary và A → B → A. A=35 gồm lịch sử cũ, 20 tin trong lượt đo và một probe HTTP 201 sau đó; POST bị từ chối không tạo tin.

15 body đầu là sample free-form người dùng gửi, 5 body cuối có nhãn A-16..A-20. Acceptance đánh số 1–20 theo frame/ID thực, không sửa body thành mẫu đã yêu cầu. Raw collector giữ nguyên **template-only count 5 / pass:false** vì ban đầu chỉ đếm đúng prefix. Raw frames vẫn chứa đủ 20 IDs; [acceptance riêng](evidence/HW3-deploy-realtime-verification.json) kiểm tra số tin/IDs/channel theo contract và đối chiếu với dữ liệu thật. Không tuyên bố cả 20 body đều có số/prefix.

[Ảnh WS ban đầu](evidence/HW3-deploy-WS-A.png) và [frames chi tiết](evidence/HW3-deploy-WS-A-20-messages.png) là Native Network thật. Ảnh chi tiết chụp sau đổi phòng, có thể còn dòng socket đã đóng và có frame probe 201 ngoài lượt đo. Native states/timestamp quyết định số OPEN; không đếm dòng Network thành số connection active. Socket của Chrome người gửi không được instrument; chỉ hai tab quan sát có bằng chứng native.

Ảnh [cuối lịch sử 1280px](evidence/HW3-deploy-latest-1280.png), [375px](evidence/HW3-deploy-latest-375.png), [320px](evidence/HW3-deploy-latest-320.png) cho thấy các nhãn sample mới A-16..A-20. [Metadata](evidence/HW3-deploy-latest-photos.json) ghi thao tác scrollTo để chọn khung chụp; đây không phải test keyboard bổ sung hoặc thay đổi nội dung.

## Quota và giới hạn giữ nguyên

Kiểm tra thêm API đọc HW2 trên Render: chờ 60.050ms không gọi protected API từ tiến trình kiểm chứng, nhận **50 telemetry + 50 timeline = 100 HTTP 200**; lượt 101 **429**, retryAfterMs **53105**, Retry-After **54**, expose Retry-After. [Log gốc](evidence/HW3-deploy-quota.json) giữ cả lỗi transport `fetch failed` ở probe sau cooldown; không ghi lần đó là HTTP PASS. [GET follow-up riêng](evidence/HW3-deploy-quota-recovery.json) trả 200, xác nhận phục hồi; không thêm retry vào API client. Không suy follow-up thành đo đúng mili giây; biên 60.000ms có unit tests.

Phân biệt hai client IP thật sau Render proxy **NOT VERIFIED**, không tự bật trust proxy/đổi limiter. Đây là giới hạn deployment HW2 ngoài tiêu chí chính HW3, không biến thành PASS. Plan hosting chưa cung cấp, không tuyên bố backend luôn thức/Change Stream liên tục ngoài khoảng quan sát. Không đổi Atlas/Pusher config, thêm package hoặc hosting khác.

## Diagnostic và phần do người dùng xác nhận

Giữ [layout diagnostic](evidence/HW3-deploy-layout-initial-diagnostic.json) của tab bị background/occluded, [Lighthouse NO_FCP ban đầu](evidence/HW3-deploy-lighthouse-initial-summary.json), [filter Network diagnostic](evidence/HW3-deploy-network-filter-diagnostic.png). Sau đó bật native focus emulation cho keyboard/scroll và dùng cửa sổ app/DevTools riêng cho Lighthouse paint; không đổi source/HTML/state/data. Final layout/Lighthouse là file riêng đã đạt. Diagnostic điều khiển browser và transport không được ghi thành lỗi AI application.

[User confirmations](evidence/HW3-user-confirmations.json) ghi Google login, POST 201 và commit Live đúng nguồn. Ảnh signed-in UI/POST 201/Render Events từ Chrome thường còn thiếu nếu muốn bổ sung PDF; không dùng mock hoặc ảnh signed-out thay thế. Các giới hạn native draft/consent HW2 đã hoãn không thay đổi. Không có application defect mới ở lượt này, audit giữ nguyên. Bộ tài liệu bàn giao ghi rõ PASS, USER CONFIRMED và giới hạn; không tuyên bố mọi mục đều do agent trực tiếp thực hiện.
