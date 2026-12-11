# HW3 — ảnh và bằng chứng để ghép báo cáo

URL **https://lab5-24521198.onrender.com/**. [Báo cáo kiểm chứng](HW3_FINAL_VERIFICATION.md). [Manifest SHA-256/kích thước ảnh](evidence/HW3-artifact-manifest.json) liệt kê bộ artifact, tách diagnostic khỏi final evidence. Ảnh Chrome thật trên Render, không dùng ảnh localhost/HW2 thay thế. Không hiển thị Authorization header hoặc secret file; public Firebase/Pusher config có thể xuất hiện trong tên request.

## Ảnh nên dùng

| Thứ tự | Ảnh | Chú thích |
| --- | --- | --- |
| 1 | [Rộng](evidence/HW3-deploy-chat-wide.png) | Viewport 1280px/container 1088px, hai phòng cạnh chat, dữ liệu mô phỏng |
| 2 | [375px drawer mở](evidence/HW3-deploy-drawer-open-375.png) | Container 311.333px, nút ≥44px, không tràn ngang |
| 3 | [320px/focus lịch sử](evidence/HW3-deploy-chat-320.png) | Container 256px, scrollWidth=320; partial rows do cuộn dọc |
| 4 | [A sau lượt gửi](evidence/HW3-deploy-room-A-after.png) | Tab quan sát signed out; người dùng gửi bằng Chrome đăng nhập riêng |
| 5 | [B cách ly](evidence/HW3-deploy-room-B-after.png) | Không nhận 20 tin của A, có lịch sử B riêng |
| 6 | [A → B](evidence/HW3-deploy-A-switched-B.png) | UI/history đúng phòng |
| 7 | [A → B → A](evidence/HW3-deploy-A-switched-back-A.png) | Lịch sử A tải lại đúng |
| 8 | [Tab B sang A](evidence/HW3-deploy-B-switched-to-A.png) | Cùng history A; API/20 IDs đối chiếu trong log |
| 9 | [WS A ban đầu](evidence/HW3-deploy-WS-A.png) | Frame thật trước đổi phòng; ảnh hẹp, xem ảnh chi tiết kèm log |
| 10 | [Frames chat chi tiết](evidence/HW3-deploy-WS-A-20-messages.png) | ≥20 frames, có thêm probe 201 ngoài lượt đo; chụp sau đổi phòng nên old socket có thể đã đóng |
| 11 | [WS B](evidence/HW3-deploy-WS-B.png) | Subscription/transport của B, không phải tin A lọt sang B |
| 12 | [HTTP 401](evidence/HW3-deploy-HTTP-401.png) | 4 POST 401 ở hai phòng; JSON/no-write primary check trong log |
| 13 | [Lighthouse 100](evidence/HW3-deploy-lighthouse-accessibility.png) | URL Render trong report, Mobile Navigation, Lighthouse 13.5.0, 22:19:04 UTC+7 |
| 14 | [Tin mới, rộng](evidence/HW3-deploy-latest-1280.png) | Cuộn cuối history thật để thấy các body A-16..A-20 và tin probe sau lượt đo |
| 15 | [Tin mới, 375px](evidence/HW3-deploy-latest-375.png) | Viewport 375/container 311.333px, ảnh các sample mới ở cuối lịch sử |
| 16 | [Tin mới, 320px](evidence/HW3-deploy-latest-320.png) | Viewport 320/container 256px; A-19/A-20 hiển thị trong history đang cuộn |

Before-run bổ sung: [A](evidence/HW3-deploy-room-A-before.png), [B](evidence/HW3-deploy-room-B-before.png). Chat có public sender display name từ Firebase; không coi chúng là cáo buộc/sự kiện thật về người dùng.

[Metadata ảnh cuối lịch sử](evidence/HW3-deploy-latest-photos.json) ghi URL Render, timestamp và kích thước thực. Các ảnh này dùng DOM scrollTo trên container thật để chọn khung chụp, không thay HTML/data/state; kiểm tra keyboard riêng nằm trong browser log. Ảnh layout ban đầu có thể hiển thị lịch sử cũ vì cùng database, không dùng chúng để suy có 20 tin mới.

## Log để trích

| Nội dung | File |
| --- | --- |
| 20 frame IDs/cùng connection/isolation/history | [Acceptance](evidence/HW3-deploy-realtime-verification.json) |
| Raw CDP/native OPEN samples | [Collector](evidence/HW3-deploy-realtime.json); template-only false/count 5 được giải thích trong báo cáo |
| API/assets/video/401/no-write/primary IDs | [API/auth](evidence/HW3-deploy-api-auth.json) |
| Native screenshot metadata | [WS](evidence/HW3-deploy-network-photos.json), [HTTP](evidence/HW3-deploy-http-photo.json) |
| Breakpoint/viewport/keyboard/targets/contrast/motion | [Browser log](evidence/HW3-deploy-browser-layout.json) |
| Lighthouse | [Report](evidence/HW3-deploy-lighthouse-report.json), [summary](evidence/HW3-deploy-lighthouse-summary.json) |
| 483 tests/lint/build | [Metadata](evidence/HW3-final-checks.json), [tests](evidence/HW3-final-tests.txt), [lint](evidence/HW3-final-lint.txt), [build](evidence/HW3-final-build.txt) |
| Secret/rule scan | [Scan](evidence/HW3-final-secret-rule-scan.json) |
| Quota/transport diagnostic/recovery | [Quota gốc](evidence/HW3-deploy-quota.json), [follow-up 200](evidence/HW3-deploy-quota-recovery.json) |
| Login/201/commit theo xác nhận người dùng | [User confirmations](evidence/HW3-user-confirmations.json) |

## Diagnostic, không dùng làm ảnh PASS

[Layout background](evidence/HW3-deploy-layout-initial-diagnostic.json); [NO_FCP report](evidence/HW3-deploy-lighthouse-initial-report.json), [summary](evidence/HW3-deploy-lighthouse-initial-summary.json), [ảnh](evidence/HW3-deploy-lighthouse-initial-accessibility.png); [Network filter](evidence/HW3-deploy-network-filter-diagnostic.png). Giữ để giải thích việc chỉnh cách điều khiển/đo; application source không thay đổi.

## Ảnh còn thiếu / tùy chọn bổ sung

- Signed-in UI và POST **201 Created** trong Chrome thường: hiện USER CONFIRMED, chưa có ảnh agent chụp.
- Render Events commit `3f51e2a`: mã đã USER CONFIRMED, chưa có ảnh dashboard đăng nhập.
- Ảnh riêng 599/600/601px, bảng contrast/targets có thể bổ sung; số đo Chrome thật đã có trong JSON.

Đã xuất [PDF HW3 ban đầu, xem trong Git history](https://github.com/nguyenntkpvnm21/24521198_NguyenThaiKhanhNguyen_LAB5/blob/cb4268a/reports/HW3_Report_24521198.pdf). Theo yêu cầu chuyển nội dung sau đó, [tệp PDF hiện có](reports/HW3_Report_24521198.pdf) nay chứa **HW2**: 4 trang, 5 ảnh HW2, giữ nguyên tên file và hai link repo/prompt. [Nguồn HTML](reports/HW3_Report_24521198.html), [checks](reports/HW3_Report_24521198.checks.json) được cập nhật tại chỗ; không tạo bản sao. Bộ ảnh HW3 ở trên và tag `lab5-hw3-done` tại `00bcb9a` vẫn giữ nguyên.
