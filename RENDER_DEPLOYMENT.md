# Render — chuẩn bị production L5.85

Phạm vi: một **Node Web Service** phục vụ Vite `dist` và Express API cùng origin. Đây là hướng dẫn chuẩn bị, chưa tạo hosting/deploy và chưa hoàn tất L5.85. Giữ MongoDB/Firebase/Pusher hiện có; không chạy seed, fixture hoặc reset lúc build/start.

## Contract production và cấu hình service

| Mục | Giá trị / tiêu chí |
| --- | --- |
| Repository / branch | Repo hiện có, branch `main`; Root Directory để trống vì `package.json` ở gốc Git |
| Runtime | Node, pin `.node-version` **24.15.0**; không đặt `NODE_VERSION` khác pin này |
| Build Command | `npm ci --include=dev && npm run build` (Vite nằm trong devDependencies) |
| Start Command | `npm start` → `node server/index.js`; chỉ dùng biến môi trường process, không đọc/bắt buộc `.env` |
| Listen | `process.env.PORT` do Render cấp, host `0.0.0.0`; fallback local 3001 |
| Health Check Path | `/` trả frontend HTML. Đây là HTTP liveness sau initial MongoDB connect, không phải kiểm chứng Firebase/Pusher hay health DB liên tục |
| Static | `dist/index.html`, `/assets/*`, `/videos/*`, `/llms.txt`, `/robots.txt`; hỗ trợ video Range/206 |
| SPA | Navigation GET/HEAD nhận HTML fallback; asset không tồn tại, non-HTML và non-GET không được trả shell thay lỗi |
| API boundary | API được mount trước static; toàn bộ `/api` không tìm thấy vẫn JSON 404. Lỗi/401/429 API giữ response hiện có, không thành HTML |
| Frontend API | Bản build luôn dùng đường dẫn API tương đối cùng origin; `VITE_API_URL` chỉ có tác dụng ở dev, không đưa localhost API vào bundle production |
| Node/dependencies | Node 24.15.0 tương thích lockfile thực tế: Vite 8.4.0 (`^20.19.0 || >=22.12.0`), Vitest 5.1.1 (`^22.12.0 || ^24.0.0 || >=26`), jsdom 31.0.1 (`^22.22.2 || ^24.15.0 || >=26`), Firebase Admin 14.5.1 (`>=22`). Giữ lockfile/dependency versions |

Đã đối chiếu tài liệu [Node Express](https://render.com/docs/deploy-node-express-app), [Node version](https://render.com/docs/node-version), [Web Services/PORT](https://render.com/docs/web-services), [secret files](https://render.com/docs/configure-environment-variables#secret-files) và [health checks](https://render.com/docs/health-checks) ngày 2026-12-11. Render ưu tiên `NODE_VERSION` hơn `.node-version`; chủ động kiểm tra dashboard không override. [Express 5](https://expressjs.com/en/guide/migrating-5/#path-syntax) dùng named wildcard `/{*path}`, bao gồm root.

## Biến môi trường và nguồn lấy

Chỉ nhập giá trị vào Render Environment/Secret Files khi thực hiện deploy sau; bảng này không chứa credential. Backend variables không dùng prefix `VITE_`. Frontend chỉ nhận sáu giá trị public dưới đây tại **build time**; đổi chúng cần rebuild.

| TÊN | Nguồn / cách nhập |
| --- | --- |
| `NODE_ENV` | Đặt `production`; bật phục vụ `dist` ở entry server |
| `PORT` | Render tự cấp; không copy port local |
| `NODE_VERSION` | Không cần nhập vì `.node-version`; nếu dashboard bắt buộc thì cùng `24.15.0` |
| `MONGODB_URI` | Atlas → Connect → Drivers của deployment/DB hiện có; backend secret, user có quyền cần cho dữ liệu hiện có và Change Streams |
| `GOOGLE_APPLICATION_CREDENTIALS` | Đặt `/etc/secrets/firebase-admin.json`; tạo Secret File tên `firebase-admin.json` từ service-account của **Firebase project hiện có**, hoặc ADC tương đương. Không copy path Windows lên host, không commit JSON/private key |
| `PUSHER_APP_ID` | Pusher dashboard → Channels app hiện có → App Keys; backend |
| `PUSHER_KEY` | Cùng Pusher app → key; backend |
| `PUSHER_SECRET` | Cùng Pusher app → secret; chỉ backend |
| `PUSHER_CLUSTER` | Cùng Pusher app → cluster; backend |
| `VITE_PUSHER_KEY` | Public key của cùng Pusher app, khớp `PUSHER_KEY` |
| `VITE_PUSHER_CLUSTER` | Public cluster của cùng Pusher app, khớp `PUSHER_CLUSTER` |
| `VITE_FIREBASE_API_KEY` | Firebase → Project settings → Web app config → `apiKey` (public Firebase web config) |
| `VITE_FIREBASE_AUTH_DOMAIN` | Cùng web config → `authDomain`; giữ domain Firebase hỗ trợ, không tự đổi thành URL Render |
| `VITE_FIREBASE_PROJECT_ID` | Cùng web config → `projectId`; cùng project Firebase Admin |
| `VITE_FIREBASE_APP_ID` | Cùng web config → `appId` |
| `CLIENT_ORIGIN` | Tùy chọn cho CORS: khi có URL, đặt đúng `https://<service>.onrender.com` hoặc custom origin, **không có slash cuối/path**. Same-origin không cần ACAO; nếu bỏ trống server không gửi header này |
| `VITE_API_URL` | **Không nhập cho topology này**; production build ép relative API origin, dev vẫn dùng cấu hình local hiện có |
| `DNS_SERVERS` | Tùy chọn, để trống mặc định; chỉ đặt theo chẩn đoán DNS của host, không copy workaround DNS local |

Không đưa `MONGODB_URI`, `PUSHER_SECRET`, nội dung service-account hoặc Firebase ID token vào biến `VITE_*`, repo, ảnh/log. Robots là crawler policy, không thay authorization. Không dùng `seed` trong build/start/pre-deploy command.

## Khi có URL Render

1. Firebase Authentication → Settings → Authorized domains: thêm **hostname** Render/custom domain, không scheme/path; giữ Google provider đang bật. Đối chiếu [Firebase Google sign-in](https://firebase.google.com/docs/auth/web/google-signin). Nếu đổi custom authDomain, cấu hình auth handler/redirect URI và OAuth domain/origin tương ứng; không đổi mù `authDomain`.
2. `CLIENT_ORIGIN` dùng origin HTTPS của chính frontend; frontend/API chung service nên không cần CORS xuyên origin. Nếu đổi topology sau, kiểm tra Origin, OPTIONS, Authorization/Content-Type và Retry-After với origin chính xác. Không bật wildcard để thay auth.
3. Atlas Network Access cho phép egress backend theo region/IP Render và quyền DB hiện có; deployment phải hỗ trợ Change Streams. Xác nhận outbound MongoDB/Pusher và Pusher key/cluster khớp client/server. Không đổi dữ liệu/seed.
4. Giữ một instance backend cho bridge/quota in-memory hiện tại. Chưa tự bật `trust proxy`: phải kiểm chứng Render proxy chain và `req.ip` trước khi chốt quota theo IP client; mặc định hiện tại có thể gộp người dùng qua proxy. Không coi quota local là bằng chứng quota sau proxy trên deploy.
5. [Free service](https://render.com/docs/free#spinning-down-on-idle) có thể sleep; socket browser nối Pusher ngoài service không bảo đảm giữ backend thức. Chọn runtime luôn hoạt động nếu cần Change Stream liên tục; chưa chọn/mua plan ở bước này.
6. Sau deploy riêng: kiểm tra `/`, deep link, JS/CSS/video Range, discovery, JSON 404/401/429; Google login thật, POST 201 đúng sender, hai phòng/lịch sử/realtime và >=20 tin/một socket. Ghi URL/commit thực tế, không đánh dấu PASS bằng localhost. L5.83 >=20 tin và các giới hạn native HW2 vẫn giữ nguyên.

## Bằng chứng local

Sẽ ghi red, các kiểm tra liên quan/lint/build và smoke production cùng-origin trước khi chốt phần chuẩn bị. Không chạy full suite hoặc tuyên bố deploy đã đạt ở lượt này.
