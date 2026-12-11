# HW2 — danh mục bằng chứng và PDF nộp bài

Chốt danh mục ngày 2026-12-11. [Báo cáo kết quả và giới hạn](HW2_FINAL_VERIFICATION.md), [contract](HW2_CONTRACT.md), [WBS](TASK_DECOMPOSITION.md) là tài liệu đối chiếu. Thư mục `evidence/` hiện có **49 artifact: 16 PNG và 33 file log/JSON/Markdown**. Lượt chốt mốc chỉ lập danh mục, không chụp thêm ảnh, tạo PDF, sửa code hoặc chạy lại suite.

**Phân loại:** PASS có bằng chứng đo/quan sát được chỉ rõ; USER CONFIRMED là xác nhận của người dùng, chưa có ảnh/log độc lập cho lượt đó; NOT VERIFIED / DEFERRED giữ nguyên phần chưa kiểm chứng. Không dùng ảnh Console thủ công để tuyên bố kết nối Chrome DevTools MCP server, ảnh auth guard để thay Cancel, hoặc native Completed để thay staged thành công.

## Ảnh đã có

| Nội dung | File hiện có | Phạm vi sử dụng trong PDF |
| --- | --- | --- |
| Telemetry qua UI, API thật | [L5.78-user-telemetry.png](evidence/L5.78-user-telemetry.png) | PASS: reel MongoDB, nhãn mô phỏng, thống kê 58/60/59/2 |
| Timeline qua UI, API thật | [L5.78-user-timeline.png](evidence/L5.78-user-timeline.png) | PASS: WITHIN_HANDCAM, delta 5000ms |
| Chặn draft khi chưa đăng nhập | [L5.78-user-draft-sign-in-required.png](evidence/L5.78-user-draft-sign-in-required.png) | Auth guard; không phải ảnh consent hay Cancel |
| Flag WebMCP Enabled trước Relaunch | [L5.78-native-flag-enabled-before-relaunch.png](evidence/L5.78-native-flag-enabled-before-relaunch.png) | Chrome flags UI thật, thuộc pha native read |
| Native discovery đủ năm tool | [L5.78-native-five-tools.png](evidence/L5.78-native-five-tools.png) | PASS discovery; raw-CDP execution có log riêng, không suy từ ảnh Console |
| Input/output telemetry trong Console | [L5.78-native-manual-queryEvidenceTelemetry.png](evidence/L5.78-native-manual-queryEvidenceTelemetry.png) | Native manual-equivalent; ghi đúng phương thức Console |
| Input/output timeline trong Console | [L5.78-native-manual-compareBanTimeline.png](evidence/L5.78-native-manual-compareBanTimeline.png) | Native manual-equivalent; ghi đúng phương thức Console |
| Native draft trả UNAUTHENTICATED | [L5.78-native-draft-attempt-native.png](evidence/L5.78-native-draft-attempt-native.png) | Thực thi native/raw CDP và auth guard; không phải stage thành công |
| Lỗi popup của ứng dụng | [L5.78-native-draft-attempt-auth-error.png](evidence/L5.78-native-draft-attempt-auth-error.png) | `auth/popup-closed-by-user`; không phải ảnh cảnh báo unsafe của Google |
| HW2 có dữ liệu ở viewport 375px | [L5.78-final-hw2-375.png](evidence/L5.78-final-hw2-375.png) | PASS; dẫn JSON đo width/overflow kèm ảnh |
| HW2 có dữ liệu ở viewport 320px | [L5.78-final-hw2-320.png](evidence/L5.78-final-hw2-320.png) | PASS; dẫn JSON đo width/overflow kèm ảnh |
| Tab focus ở 320px | [L5.78-final-keyboard-focus-320.png](evidence/L5.78-final-keyboard-focus-320.png) | PASS focus trang thường; không suy thành focus/Escape của dialog |
| Lighthouse Accessibility 100 | [L5.78-final-lighthouse-accessibility.png](evidence/L5.78-final-lighthouse-accessibility.png) | PASS điểm tự động trang chính; còn các mục kiểm tra thủ công |
| Network ghi HTTP 429 | [L5.78-final-quota-429-network.png](evidence/L5.78-final-quota-429-network.png) | PASS lượt bảo vệ 101; favicon 404 riêng không tính vào quota |
| Response RATE_LIMITED và retryAfterMs | [L5.78-final-quota-429-response.png](evidence/L5.78-final-quota-429-response.png) | PASS response thật; Retry-After 55 được lưu trong JSON |
| Lighthouse WebSocket frontend bị kẹt warming up | [L5.78-final-lighthouse-transport-warmup.png](evidence/L5.78-final-lighthouse-transport-warmup.png) | Chẩn đoán công cụ lịch sử; không dùng làm bằng chứng Accessibility đạt |

## Log/JSON/tài liệu bằng chứng đã có

| Nội dung | Artifact hiện có | Cách diễn giải |
| --- | --- | --- |
| Model red | [L5.51-evidence-reel-model-red.txt](evidence/L5.51-evidence-reel-model-red.txt) | Thiếu hành vi mới; không phải lỗi import/setup |
| Telemetry DTO red | [L5.51-telemetry-dto-red.txt](evidence/L5.51-telemetry-dto-red.txt) | TDD DTO/stability |
| Timeline DTO red | [L5.51-timeline-dto-red.txt](evidence/L5.51-timeline-dto-red.txt) | TDD timeline |
| Sparse-array defect trước sửa | [L5.52-evidence-reel-sparse-array-failure.txt](evidence/L5.52-evidence-reel-sparse-array-failure.txt) | Lỗi thực tế đã được sửa và ghi audit trước đây |
| Fixture red | [L5.53-hw2-fixture-red.txt](evidence/L5.53-hw2-fixture-red.txt) | TDD updater an toàn |
| Fixture dry-run | [L5.54-hw2-fixture-dry-run.txt](evidence/L5.54-hw2-fixture-dry-run.txt) | Phạm vi cập nhật hai trường trên đúng reel |
| Fixture green/lint/build | [L5.54-hw2-fixture-green.txt](evidence/L5.54-hw2-fixture-green.txt) | Kiểm tra liên quan của pha fixture |
| Fixture apply/no-op và API thật | [L5.54-hw2-fixture-live.txt](evidence/L5.54-hw2-fixture-live.txt) | Ghi dữ liệu fixture ở pha trước; không phải thao tác của lượt chốt mốc |
| Read API/quota red | [L5.55-L5.57-read-api-red.txt](evidence/L5.55-L5.57-read-api-red.txt) | TDD routes/limiter với stub ở pha phát triển |
| Read tools red | [L5.59-L5.64-read-tools-red.txt](evidence/L5.59-L5.64-read-tools-red.txt) | TDD client/tools |
| Read tools green | [L5.59-L5.75-read-tools-green.txt](evidence/L5.59-L5.75-read-tools-green.txt) | Kết quả tự động ở pha read tools |
| Draft/coordinator/reducer/UI red | [L5.59-L5.74-draft-red.txt](evidence/L5.59-L5.74-draft-red.txt) | TDD chức năng draft |
| Draft green | [L5.59-L5.75-draft-green.txt](evidence/L5.59-L5.75-draft-green.txt) | Automated tests với doubles; không thay native signed-in demo |
| Regression room trước sửa | [L5.68-message-room-regression.txt](evidence/L5.68-message-room-regression.txt) | Lỗi thực tế đã sửa và ghi audit trước đây |
| UI controls red | [L5.78-human-controls-red.txt](evidence/L5.78-human-controls-red.txt) | TDD đường thao tác người dùng |
| UI controls green | [L5.78-human-controls-green.txt](evidence/L5.78-human-controls-green.txt) | Automated component coverage riêng |
| Toàn bộ tests cuối | [L5.77-final-tests.txt](evidence/L5.77-final-tests.txt) | PASS 457 tests / 51 files; không chạy lại khi chốt |
| Lint cuối | [L5.77-final-lint.txt](evidence/L5.77-final-lint.txt) | Exit 0, một warning render-counter cũ |
| Build cuối | [L5.77-final-build.txt](evidence/L5.77-final-build.txt) | Exit 0; build còn được chạy trước mỗi docs commit |
| Exit codes tổng hợp | [L5.77-final-checks.json](evidence/L5.77-final-checks.json) | Test/lint/build đều 0 |
| Secret/project-rule scan | [L5.77-final-secret-rule-scan.json](evidence/L5.77-final-secret-rule-scan.json) | 188 file tracked lúc scan, không ứng viên secret chưa xử lý; phạm vi/placeholder được ghi rõ |
| Browser public reads/auth guard | [L5.78-user-web-live.txt](evidence/L5.78-user-web-live.txt) | Agent quan sát UI/API thật, lúc chưa đăng nhập |
| Native raw-CDP read calls | [L5.78-native-cdp-reads.json](evidence/L5.78-native-cdp-reads.json) | Hai `WebMCP.invokeTool`, invocation IDs/events/outputs và HTTP 200; bằng chứng thực thi native |
| Console native manual calls | [L5.78-native-devtools-manual.json](evidence/L5.78-native-devtools-manual.json) | Bốn lượt manual-equivalent riêng; không phải configured MCP-agent connection |
| Native read provenance | [L5.78-native-read-demo.md](evidence/L5.78-native-read-demo.md) | Phân biệt discovery/raw CDP/Console theo từng pha lịch sử |
| Native draft rejected invocation | [L5.78-native-draft-attempt.json](evidence/L5.78-native-draft-attempt.json) | UNAUTHENTICATED, 0 GET, không consent/draft; không chứng minh Cancel |
| Native draft limitation | [L5.78-native-draft-demo.md](evidence/L5.78-native-draft-demo.md) | Bản ghi auth block; native sau đăng nhập NOT VERIFIED / DEFERRED |
| Hướng dẫn human demo | [L5.78-user-demo-guide.md](evidence/L5.78-user-demo-guide.md) | Chrome thường USER CONFIRMED; các bước chụp ảnh là tham chiếu cho sau |
| Quota thật 100/101 | [L5.78-final-quota.json](evidence/L5.78-final-quota.json) | Quiet window 61s, 50+50 HTTP 200, 101 HTTP 429, retryAfterMs 54474 / Retry-After 55 |
| Responsive và focus | [L5.78-final-responsive-focus.json](evidence/L5.78-final-responsive-focus.json) | Real API, width 375/320, không overflow/cắt nút, Tab focus; dialog Escape bị loại khỏi PASS |
| Lighthouse summary | [L5.78-final-lighthouse-summary.json](evidence/L5.78-final-lighthouse-summary.json) | Lighthouse 13.5.0, Accessibility 100, Mobile/Navigation |
| Lighthouse report gốc | [L5.78-final-lighthouse-report.json](evidence/L5.78-final-lighthouse-report.json) | Actual cached native DevTools report; không tạo số liệu giả |
| CDP mouse timeout trước đo đạt | [L5.78-final-responsive-transport-attempt.json](evidence/L5.78-final-responsive-transport-attempt.json) | Chẩn đoán công cụ trước chuyển sang Enter/Tab; không phải lỗi ứng dụng |

## Ảnh/bằng chứng còn thiếu

Không có artifact của các hàng dưới trong repo tại mốc này. Tên nội dung là yêu cầu ảnh tương lai, không phải file đã tồn tại. Không thực hiện/chụp thêm trong lượt chốt mốc.

| Nội dung còn thiếu | Trạng thái tại mốc HW2 | Cần thể hiện nếu bổ sung cho PDF sau |
| --- | --- | --- |
| Consent preview trên Chrome thường | **USER CONFIRMED**, thiếu ảnh/log độc lập | Đúng ID/title/body, nhãn mô phỏng, thông báo một API read/lưu cục bộ; 0 invocation GET trước approval |
| Cancel trên Chrome thường | **USER CONFIRMED**, thiếu ảnh/log độc lập | Cancel không tạo draft mới, giữ draft cũ nếu có; 0 invocation GET |
| Confirm/staged trên Chrome thường | **USER CONFIRMED**, thiếu ảnh/log độc lập | Đúng một GET telemetry 200, draft khớp preview, trạng thái lưu cục bộ và nhãn mô phỏng |
| Focus bàn phím trong dialog và Escape | **NOT VERIFIED / DEFERRED** | Focus ban đầu/thứ tự focus, Escape đóng đúng yêu cầu và không phát sinh hiệu ứng |
| Native draft invocation đang chờ consent sau đăng nhập | **NOT VERIFIED / DEFERRED** | Native invocation ID/In progress cùng consent thật và 0 GET trước approval |
| Native draft sau user Cancel | **NOT VERIFIED / DEFERRED** | Output cancellation, không draft mới/0 GET; không dùng UNAUTHENTICATED thay thế |
| Native draft sau user Confirm | **NOT VERIFIED / DEFERRED** | Native staged output, một GET 200 và draft khớp nội dung duyệt |
| Browser insufficient-samples branch | **NOT VERIFIED / DEFERRED** | Scalar snapshot/nhãn vẫn còn, thống kê không khả dụng vì thiếu mẫu; không bịa chuỗi mẫu |
| Browser session-change/abort cancellation | **NOT VERIFIED / DEFERRED** | Request cũ bị vô hiệu, response muộn không stage; test tự động đã có nhưng chưa có ảnh demo |
| Ảnh terminal red/green, tests/lint/build | Chưa có PNG terminal; **đã có log** tương ứng | Có thể trích nguyên log hiện có vào PDF; không chạy lại suite chỉ để tạo ảnh trong lượt này |

Nguồn USER CONFIRMED là yêu cầu chốt mốc của người dùng trong hội thoại, không phải file trace của agent. Không có nguồn đó cho dialog Escape/focus hay native draft sau đăng nhập. Google login trong Chrome điều khiển được giữ nguyên giới hạn đã biết; không mở lại để khắc phục. Không có ảnh chứng minh một Chrome DevTools MCP server riêng được cấu hình, và không tuyên bố đã kiểm chứng phương thức đó.

Ưu tiên dùng ảnh API, quota, 375/320px, focus trang thường, Lighthouse và native discovery trong PDF. Khi dùng Console I/O, đặt chú thích manual-equivalent và dẫn raw-CDP JSON riêng cho bằng chứng agent khởi tạo native read. Ảnh auth lỗi/tooling warmup chỉ nên dùng trong phần giới hạn; chúng không thay ảnh consent thành công còn thiếu. Chưa tạo PDF hoặc bắt đầu HW3.

Cập nhật đóng gói theo yêu cầu sau mốc HW3: sửa trực tiếp [PDF hiện có](reports/HW3_Report_24521198.pdf) sang nội dung **HW2**, không đổi tên và không tạo file mới. Bản hiện tại 4 trang, 5 screenshot HW2, giữ nguyên link repo và link prompt. [HTML](reports/HW3_Report_24521198.html) và [checks](reports/HW3_Report_24521198.checks.json) cũng cập nhật tại chỗ. Các số liệu dùng đúng mốc HW2 (457 tests/51 files, native discovery/reads, quota, responsive và Lighthouse); consent USER CONFIRMED và native draft/dialog đã hoãn không đổi thành PASS. Tag HW2/HW3 không di chuyển.
