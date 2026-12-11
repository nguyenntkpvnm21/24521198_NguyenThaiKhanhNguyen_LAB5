# Work Breakdown Structure (Lab 5)

## Phase 0B: Project foundation
- [x] L5.1: Scaffold Vite + React 19 project with Vitest and oxlint
- [x] L5.2: Project rules (docs)
- [x] L5.3: WBS and AI failure audit template (docs)
- [x] L5.4: Design tokens and reset (CSS only)
- [x] L5.5: Import global styles in main.jsx
- [x] L5.6: Create the GitHub remote and push

## Exercise 0.1: Pure reducer and split context
- [x] L5.7: Contract for appReducer and the two contexts
- [x] L5.8: Fail tests for appReducer
- [x] L5.9: appReducer and AppProvider
- [x] L5.10: Fail test for the theme toggle and theme sync
- [x] L5.11: ThemeToggle and dataset.theme effect

## Exercise 0.2: Derived pagination and responsive layout
- [x] L5.12: Contract and fail tests for paginate and EvidenceGrid
- [x] L5.13: CSS Modules for grid and cards, 100dvh root (CSS only)
- [x] L5.14: paginate util, sample data, EvidenceCard and EvidenceGrid

## Sprint 1: Dashboard shell
- [x] L5.15: Wire AppProvider and EvidenceGrid into the shell
- [x] L5.16: Verification (Profiler, lint, build) and tag lab5-sprint1-done

* Tasks for later blocks (Exercises 1.x, 2.x, 3.x, Sprints 2-3, Homeworks) are added at the start of each block.
* RULE: Never prompt AI with more than 1 sub-task at a time.
* RULE: A task is ticked in the next docs commit after it is finished.

## Ex 1 (merged: Sprint 1 + Ex 1.1 + Ex 1.2 + Sprint 2), submitted together
- [x] L5.17 Reducer actions SET_PAGE, SET_EVIDENCE, SET_FILTER_TAG (fail tests, then implement)
- [x] L5.18 Reels frontend contract and fail tests (ReelCard, ReelsFeed)
- [x] L5.19 Reels CSS Module (scroll-snap, 100dvh, marquee ticker, reduced motion)
- [x] L5.20 ReelCard and ReelsFeed with IntersectionObserver
- [x] L5.21 Demo clips (self-made, no real people)
- [x] L5.22 Backend contract and fail tests (EvidenceReel, endorse route)
- [x] L5.23 EvidenceReel model, reels routes, createApp
- [x] L5.24 Server entry, seed script, npm scripts
- [x] L5.25 Wire ReelCard to endorse endpoint (fetch, ApiError, AbortController)
- [x] L5.26 Concurrent stress test and fast-scroll auto-pause check
- [x] L5.27 Verification (lint, build, 375px/320px), push and tag lab5-ex1-done


## Ex 2 (Ex 2.1 + Ex 2.2): real-time chat with Firebase auth, Change Stream and Pusher
- [x] L5.28 Chat backend contract and fail tests (rooms routes, token auth, CORS)
- [x] L5.29 ChatMessage model, Firebase token middleware, rooms routes
- [x] L5.30 Change Stream to Pusher bridge (fail tests, then implement)
- [x] L5.31 Server wiring: Pusher, firebase-admin, .env.example
- [x] L5.32 Reducer: messages, activeRoom, SET_ROOM, ADD_MESSAGE, SET_MESSAGES (fail tests, then implement)
- [x] L5.33 Firebase client (modular v10+) and useAuth
- [x] L5.34 useRealtimeRoom hook with full cleanup (fail tests, then implement)
- [x] L5.35 ChatRoom component mounted in AppShell
- [x] L5.36 Verification (lint, build, secret scan), push and tag lab5-ex2-done

## Ex 3 (Ex 3.1 + Ex 3.2 + Sprint 3 merged): WebMCP tools with human consent
- [x] L5.37 Ex 3 contract and WBS block (docs)
- [x] L5.38 WebMCP adapter (fail tests, then implement)
- [x] L5.39 searchEvidenceClips tool and useAgentTools hook (fail tests, then implement)
- [x] L5.40 Consent dialog CSS, then sendSupportMessage tool with consent gate (fail tests, then implement)
- [x] L5.41 llms.txt, mount useAgentTools in AppShell (mock in both App tests)
- [x] L5.42 Verification (WebSocket count, 375px, lint, build, secret scan, audit), push and tag lab5-ex-done

## Homework 1: Telemetry reels, idempotent endorsement, derived filters
- [x] L5.43 Homework 1 scope and contract (single route PATCH /api/v2/reels/:id/endorse, auth required, sample data kept; contract written after implementation because of the deadline)
- [x] L5.44 AppealSignature model with unique compound index and sha256 voterHash (fail tests, then implement)
- [x] L5.45 Idempotent endorse route: insert signature, 409 on E11000 without incrementing, $inc on success, compensating delete on failure (fail tests, then implement)
- [x] L5.46 Frontend: reelsApi sends the ID token, ReelsSection handles sign-in, 401 and 409 (fail tests, then implement)
- [x] L5.47 RecoilTelemetryHud with NOMINAL/MARGINAL/DESYNC badges and fpsStatus (fail tests, CSS, then implement)
- [x] L5.48 Derived tag and stage filters with aria-pressed buttons (fail tests, CSS, then implement)
- [x] L5.49 Verification (lint, build, secret scan, 375/320px, real 409 run, audit), push and tag lab5-hw1-done

## Homework 2: Agentic evidence and local appeal copilot

Contract: [HW2_CONTRACT.md](HW2_CONTRACT.md). L5.50-L5.76 are complete: the simulated model/DTO boundary, additive demo fixture, quota-backed read APIs/tools, consent-bound local draft flow, and discovery/policy documentation have verification below. L5.53/L5.54 include actual MongoDB apply/no-op and real HTTP read results. L5.77 automated verification, L5.79 evidence/limitations recording and L5.80 milestone delivery review are complete. HW2 is closed as the user-authorized milestone with the declared limits in [the report](HW2_FINAL_VERIFICATION.md); L5.78's deferred checks remain unchecked. Browser/native/layout claims are limited to their actual evidence. Ordinary-Chrome consent preview/Cancel/Confirm is USER CONFIRMED, separately from agent-observed PASS. Historical notes below describe each earlier phase, not a reversal of later results.

Execution rule: one numbered item per subsequent prompt. Complete a red-test item and capture the expected failure before its separate implementation item. Keep atomic commits, build every commit, and commit CSS before JSX imports it. Recheck current WebMCP documentation and target-browser capabilities before the lifecycle implementation/native demo. Do not push or tag without a later explicit request.

Milestone publication authorization: the current user request explicitly authorizes a fast-forward push of main and an annotated `lab5-hw2-done` tag after consistent docs/build checks. Never move an existing tag or use reset/rebase/amend/force-push. This authorization does not convert NOT VERIFIED / DEFERRED checks to PASS, authorize Google-login repair, or start HW3/PDF work.

- [x] L5.50 Write the two-column HW2 contract and WBS after inspecting project rules, audit, existing code, slide examples, and current primary WebMCP documentation (contract and WBS in separate docs commits; both builds pass)
- [x] L5.51 Add failing tests for the simulated reel data boundary (MongoDB IDs, preserved scalar telemetry, optional fpsSamples schema with finite non-negative values and unique timestamps, >=2-sample min/max/mean/range, 0/1-sample insufficient-data output, whole-series rejection on corruption, fixed repeatable samples, timeline schema/comparisons, simulation labels)
  - [x] Model-only slice: add `server/models/EvidenceReel.test.js` with document validation only, including strict FPS sample shape/numbers/unique timestamps, legacy defaults, complete valid timeline dates, and inclusive handcam interval ordering. Capture the pre-implementation red output (57 failed, 8 passed) in [L5.51 evidence](evidence/L5.51-evidence-reel-model-red.txt); the import/setup and all 8 HW1 compatibility tests succeeded.
  - [x] Telemetry DTO/service slice: add 91 behavior tests in `server/services/telemetryDto.test.js` for exact allowlisted output, normalized MongoDB IDs, simulation labels, scalar/default/fpsStatus boundaries, both sample-count branches, finite FPS statistics including overflow cases, corrupt/sparse/duplicate samples, safe errors, and deep-frozen input immutability. Capture the pre-implementation output (91 failed, import/setup succeeded against an exported contract skeleton) in [L5.51 telemetry red evidence](evidence/L5.51-telemetry-dto-red.txt).
  - [x] Timeline DTO/service slice: add 18 focused tests in `server/services/timelineDto.test.js` for the exact simulated DTO, string/ObjectId identity, ISO UTC dates, signed delta, all three relations, inclusive start/end boundaries, a zero-length interval, missing timeline, raw malformed dates/shape/order, allowlisting, and deep-frozen input immutability. Reuse model validation coverage instead of duplicating its matrix. Capture the pre-implementation output (18 failed against an exported contract skeleton, no import/setup error) in [L5.51 timeline red evidence](evidence/L5.51-timeline-dto-red.txt).
- [x] L5.52 Implement the simulated reel data boundary from L5.51 with optional persisted fpsSamples and descriptive FPS statistics; preserve Homework 1 scalar interfaces and never claim frame-interval jitter or authenticated video quality
  - [x] Model-only slice: extend `EvidenceReel` with optional validated `fpsSamples` and nullable validated `simulatedTimeline`; retain HW1 fields/defaults/index. Reject raw sparse arrays before Mongoose casting. Verification: 65/65 model tests, 77/77 related tests, 243/243 full tests, lint and build pass. See [captured implementation failure](evidence/L5.52-evidence-reel-sparse-array-failure.txt) and audit #03 for the fixed sparse-array defect. No MongoDB connection or database-writing operation was used.
  - [x] Telemetry DTO/service slice: implement pure `toTelemetryDto` in `server/services/telemetryDto.js`; reuse the existing browser-independent `getFpsStatus`, preserve scalar telemetry, validate every sample before statistics, and return only contract fields or a safe INTERNAL_ERROR envelope. Verification: 91/91 service tests, 159/159 related tests, 334/334 full tests, lint and build pass. No database query/write, network request, current-time access, sample generation, model/contract/package/audit change, route, rate limiter, seed, tool, or UI was added in this slice.
  - [x] Timeline DTO/service slice: implement pure `toTimelineDto` in `server/services/timelineDto.js`; normalize MongoDB IDs, project only contract fields, serialize persisted Dates as ISO UTC, calculate delta/relation with inclusive boundaries, return DATA_UNAVAILABLE for missing simulation and a safe INTERNAL_ERROR for malformed stored data. Verification: all 18 new tests and the full 352/352 tests across 40 files pass; lint/build pass. No query/write, network request, current-time access, data generation, contract/model/telemetry/package/audit change, route, limiter, seed, tool, or UI was added in this slice. Together with the completed model and telemetry slices this completes L5.51/L5.52 only.
- [x] L5.53 Add failing tests for an opt-in, repeatable simulated FPS-sample/timeline fixture updater that targets existing MongoDB reels, stores fixed data without random or scalar-generated series, and preserves scalar telemetry/endorsements/signatures
- [x] L5.54 Implement the additive fixture updater from L5.53; do not reset/reseed live collections as part of implementation

Fixture evidence: [pre-implementation red output](evidence/L5.53-hw2-fixture-red.txt) records 8 failed tests against importable planner/updater/parser skeletons with successful setup and no database access. [Related verification](evidence/L5.54-hw2-fixture-green.txt) records all 182 fixture/model/telemetry/timeline tests passing, lint passing with only the existing render-counter warning, and build passing. The 8 fixture tests cover fixed valid data, exact dry-run targeting, a two-field update with timestamps/upsert disabled, unchanged protected data, repeat no-op, missing/ambiguous/non-sample/wrong-ID rejection, reviewed-plan tokens, concurrent target changes, no retry after DB failure, and CLI argument checks. The full suite was deliberately deferred to final acceptance at the user's request. Red commit: `2871a4e`; implementation: `ddef1e0`; each builds, and this WBS update uses its own docs commit.

Command: `npm.cmd run fixture:hw2 -- --reel-id <MongoDB-id> --dry-run`, then the same ID with `--apply --review-token <dry-run-token>` after reviewing scope. Implementation is in `server/fixtures/hw2Demo.js` and `server/applyHw2Fixture.js`; [usage and safety boundaries](server/fixtures/README.md) explain exact seed-pair eligibility and failure handling. Only a unique existing `Sample reel 1` + `/videos/sample-1.mp4` matching the supplied ID is accepted. No automatic target choice, insert/delete/upsert or seed invocation occurs. The old `server/seed.js` contains `deleteMany({})` and was neither changed nor executed. Apply uses one conditional `$set` of only `fpsSamples` and `simulatedTimeline`, checks reviewed prior fixture values, disables timestamps and automatic collection/index creation, and reads back the result. Errors are sanitized without connection strings or environment contents; no new package is added (only an npm script).

Live target selected and verified on 2026-12-11: `_id = 6b0c6bf4e13bdd6437cda036`, `Sample reel 1`, `/videos/sample-1.mp4`. [Dry-run recorded before apply](evidence/L5.54-hw2-fixture-dry-run.txt) shows exactly the two absent fixture fields to be added. [Apply/repeat/HTTP evidence](evidence/L5.54-hw2-fixture-live.txt) records one modified reel, protected fields unchanged (including `_id`, URL, scalar fps 60/recoil 12.4, absent legacy syncOffsetMs, createdAt/updatedAt and __v), and a repeated identical apply command returning `unchanged`, modifiedCount 0. Counters before/after apply and repeat: endorsements 1 -> 1, reels 3 -> 3, signatures total 1 -> 1, signatures for this target 0 -> 0, chat messages 12 -> 12. The updater has no signature/chat write path and does not reset any counter.

The persisted fictional samples `(0ms,60fps)`, `(500ms,59fps)`, `(1000ms,58fps)` produce real HTTP 200 telemetry with simulated true/label, sampleCount 3, stability available true, min 58, max 60, mean 59, range 2; scalar fps remains 60 and the legacy missing sync offset reads as 0 without storing a replacement. Fixed UTC handcam start `2026-01-01T12:00:00.000Z`, ban `12:00:05.000Z`, end `12:00:10.000Z` produce real HTTP 200 timeline with WITHIN_HANDCAM and delta 5000ms. Both reads used the unchanged `createApp` endpoints, real MongoDB models/data and actual fetch over a temporary loopback-only HTTP server, closed afterwards; no model/fetch stubs or native-agent demo are implied. No UI/tool/discovery/contract/model/seed/audit changes or push were part of this task. L5.76-L5.80 remain open.

- [x] L5.55 Add failing tests for the shared server-side rolling read quota (100 combined reads/IP/60 seconds, concurrency, boundary expiry, Retry-After, bucket cleanup)
- [x] L5.56 Implement the single-process shared limiter from L5.55 with an injected test clock
- [x] L5.57 Add failing route tests for GET /api/v2/reels/:id/telemetry and GET /api/v2/reels/:id/timeline (available/insufficient-sample DTO branches, corrupt-series 500 without partial fallback, shared quota, CORS Retry-After exposure, 400/404/429/500, legacy regressions)
- [x] L5.58 Implement the two simulated read routes from L5.57 through the existing reels router and shared limiter

Read API evidence for L5.55-L5.58: [captured pre-implementation output](evidence/L5.55-L5.57-read-api-red.txt) shows 23 failed tests with successful import/setup. `server/lib/readQuota.test.js` now passes all 5 clock-driven limiter tests; `server/reelsRead.test.js` passes all 18 model-stub HTTP tests, including 50+50 mixed reads, a held-database 101-request concurrency check, exact expiry, separate peer IPs/app instances, ignored forwarding-header spoofing, charged 404/500 results, and uncharged legacy list/endorse/chat calls. No MongoDB connection or write was used.

Implementation: one `createReadQuota({ now })` instance per `createApp`, shared only by the two new read routes; synchronous reservation before `findById(...).lean()`, lazy expiry cleanup without a timer, DTO reuse, safe error envelopes, and Retry-After exposed via CORS. Default trust proxy is unchanged. Verification: all 375 tests across 42 files pass, lint/build pass with only the existing render-counter warning. Contract, models, DTO services, seed, packages, audit, tool/UI, and discovery files were unchanged; no push was performed.

- [x] L5.59 Add failing tests for the shared HW2 client boundary (R/D schemas and runtime guards, sampleCount/stability branch consistency, finite statistics and range invariants, response validation, safe error mapping, cancellation)
  - [x] Read-only slice: test exact schema R/runtime input checks, MongoDB ID normalization, scalar and simulation labels, available/insufficient-sample response branches, finite/statistics invariants, timeline DTO validation, safe HTTP/transport errors and 429 backoff without retry, and cancellation before/during fetch/body consumption. Save the red output before implementation; no backend statistics matrix is duplicated.
  - [x] Draft slice: test exact schema D, no extra own fields, raw Unicode code-point limits, blank-after-trim rejection, normalized MongoDB IDs, and detached frozen title/body snapshots.
- [x] L5.60 Implement the shared client boundary from L5.59 without adding a validation package
  - [x] Read-only slice: implement `src/lib/hw2ReadContract.js` guards and `src/lib/hw2ReadApi.js` GET clients for both endpoints, forwarding AbortSignal, rejecting malformed responses/extra fields, preserving documented envelopes and retryAfterMs with safe fixed error text, and ignoring late responses. Use only the existing server quota; no client limiter, retry, package, authentication or consent requirement.
  - [x] Draft slice: implement `src/lib/draftContract.js` schema D and snapshot guard; reuse the existing telemetry client and response validation with no package or duplicate fetch/limiter.
- [x] L5.61 Add failing tests for queryEvidenceTelemetry (read-only metadata, MongoDB reelId, correct endpoint, preserved scalar fields, fixed-sample descriptive statistics, insufficient-sample branch, corrupt-data errors without fabrication, abort)
- [x] L5.62 Implement queryEvidenceTelemetry from L5.61
- [x] L5.63 Add failing tests for compareBanTimeline (read-only metadata, persisted simulated interval, inclusive boundaries, missing fixture, errors, abort)
- [x] L5.64 Implement compareBanTimeline from L5.63

Read-tool evidence for L5.59-L5.64 and the read-only L5.74/L5.75 slices: [pre-implementation red output](evidence/L5.59-L5.64-read-tools-red.txt) records 31 failed and 9 passed tests across five files against importable no-op exports and the unchanged two-tool hook; failures are missing behavior, not import/setup errors. After implementation and focused response/listener checks, those five files pass all 45 tests. [Final verification](evidence/L5.59-L5.75-read-tools-green.txt) records all 410 tests across 45 files passing, lint passing with only the existing render-counter warning, and build passing. Both the red-test commit and implementation commit build.

Implementation: `queryEvidenceTelemetry.js` and `compareBanTimeline.js` share `readReelTool.js`, use schema R and `annotations.readOnlyHint: true`, and call only their respective API endpoints with normalized MongoDB IDs. `useAgentTools` registers the two old tools plus these two once per effect mount through the unchanged single adapter; messages/filter/page updates do not register again. Native execution and hook lifetime abort signals explicitly cancel active reads separately from registration cleanup. Ignored-abort fetches settle as cancelled, late responses are discarded, and detached tools cannot start another request after unmount. Signed-out read tests prove no consent, reducer write, chat send or endorse; old search/message tests remain green.

API references rechecked on 2026-12-11: [Chrome API updates](https://developer.chrome.com/docs/ai/webmcp/updates) and the current draft's [execution signal](https://webmachinelearning.github.io/webmcp/#dictdef-toolexecutecallbackoptions) and [registration signal](https://webmachinelearning.github.io/webmcp/#dictdef-modelcontextregistertooloptions). Keep the existing document-based adapter and explicit application cancellation. Supported/unsupported/rejected registration is tested with isolated jsdom test doubles, not a native browser agent; actual browser/version/secure-context evidence remains in L5.78. This slice changes no contract, backend/model/seed, reducer/draft/consent UI, package, audit or discovery files, and performs no push.

- [x] L5.65 Add failing reducer tests for appealDraft, STAGE_APPEAL_DRAFT and CLEAR_APPEAL_DRAFT (state contract, allowlisted payload, immutability, unrelated fields)
- [x] L5.66 Implement the pure draft reducer state/actions from L5.65
- [x] L5.67 Add failing tests for a shared consent coordinator (exact snapshot, Cancel/Escape/close, session generation, superseding requests, signal abort, unmount, ignored-abort fetch, existing message regression)
- [x] L5.68 Implement the consent coordinator from L5.67 with explicit per-invocation cancellation and no assumed native requestUserInteraction method
- [x] L5.69 Add failing tests for draftCommunityAppeal (no pre-consent network/write, signed-in session binding, one approved validation read, exact staged result, safe failures and cancellation)
- [x] L5.70 Implement draftCommunityAppeal from L5.69 using the shared coordinator and pure reducer action
- [x] L5.71 Add failing human-UI tests for the exact draft preview and staged-draft region (MongoDB reel selection, simulation labels, owner visibility, keyboard access, status/errors, inert injection text)
- [x] L5.72 Add consent/draft CSS Module styles in a CSS-only commit (44px targets, focus, 375px/320px wrapping)
- [x] L5.73 Implement the preview and staged-draft view components from L5.71 using the styles from L5.72
- [x] L5.74 Add failing hook/AppShell integration tests for all five tools, latest state, one registration per mount, unsupported/rejected registration, lifetime abort, and clearing/hiding drafts on identity change
  - [x] Read-only slice: update hook/App registration expectations to four tools, retain old-tool regressions, and add real-adapter hook tests for stable registration, signed-out API reads without state/consent effects, unsupported/rejected registration, explicit invocation abort on unmount, late responses, and calls through detached tools. See the red/green read-tool evidence above.
  - [x] Draft slice: fifth-tool registration plus draft consent/session-generation and clearing/hiding on identity change; retain unsupported/rejected registration and read-tool regressions with updated five-tool expectations.
- [x] L5.75 Integrate HW2 tools and draft UI through useAgentTools/AppShell and the existing single adapter; keep registration cleanup separate from active-execution cancellation
  - [x] Read-only slice: integrate queryEvidenceTelemetry and compareBanTimeline via the existing hook/adapter with separate execution/lifetime cancellation; four tools total at this stage.
  - [x] Draft slice: integrate the fifth tool, shared page-owned consent coordinator and draft UI; all parent criteria now pass automated checks.

Draft evidence for the draft slices of L5.59/L5.60 and L5.65-L5.75: [pre-implementation output](evidence/L5.59-L5.74-draft-red.txt) records 35 failed and 18 passed tests across eight files against importable no-op draft/coordinator/validator exports, the four-tool hook and old reducer/UI. [Final verification](evidence/L5.59-L5.75-draft-green.txt) records 443/443 tests across 49 files, lint passing with only the existing render-counter warning, and build passing. The related draft/auth/reducer/consent/hook/App/message checks pass all 69 tests across 10 files. Red tests: `73b91b3`; CSS-only styles before JSX: `c121729`; implementation: `824c938`; WBS uses its separate docs commit. Each code/style/test commit builds.

Implementation files: `src/lib/draftContract.js`; `src/agent/consentCoordinator.js`, `draftCommunityAppeal.js`, `sendSupportMessage.js`; `src/hooks/useAgentTools.js`, `useAuth.js`; `src/lib/chatApi.js` (optional abort signal); `src/context/appReducer.js`; `src/components/ConsentDialog.jsx`, `ConsentDialog.module.css`, `AppealDraft.jsx`, `AppealDraft.module.css`, and `AppShell.jsx`. Tests cover schema D/code-point limits, allowlisted immutable reducer updates, coordinator ownership/stale/double answers, batched auth generations and live authority before render, and the full tool-to-page path. Existing registration/read/message tests are retained and expect five tools.

Behavior verified: invalid/extra inputs and unready/signed-out users start no preview/network/token/draft write; the exact immutable MongoDB ID/title/body and simulation label are previewed with the one-read/local-only operation. Cancel is focused; Cancel, Escape and native close preserve the same-user prior draft. Only Confirm permits one quota-backed telemetry GET, validated by the existing client, followed by the final session/generation/mounted/signal check and synchronous allowlisted stage dispatch. API errors/429/malformed responses never stage, expose safe on-page errors, retain retryAfterMs without retry, and preserve the prior draft. Payload mutation before/after approval does not alter the result.

The one coordinator owns both support-message and draft invocations through their post-confirm work. Superseding requests, native abort, unmount, auth becoming unready, UID changes, and logout/login to the same UID invalidate pending work; ignored-abort or late responses cannot stage/post. The auth hook publishes callback generations synchronously so an awaiting tool can detect authority changes before React renders. Reducer state is memory-only, identity changes clear it before paint, and the view immediately filters by current ready UID. The displayed draft and `status: staged` output match the approved snapshot; no owner UID/token leaks to the agent and no appeal/chat/endorse write is performed by the draft tool. Native registration continues through the unchanged single adapter, separate from execution cleanup, with no native consent API assumption.

One actual AI regression was found and fixed: the initial coordinator integration captured the message destination room before approval, changing legacy behavior. [Failure output saved before fixing](evidence/L5.68-message-room-regression.txt) and audit #04 document the observed 1-fail/7-pass run, root cause and restoration of the post-approval room read. The draft red baseline is not logged as an AI error. CSS preserves newlines and wraps long payloads using existing 44px/focus rules; actual 375px/320px measurements, screenshots and native-agent demo remain in L5.78. No fixture, backend, contract, package or discovery file changed, and nothing was pushed.

- [x] L5.76 Update llms.txt and robots.txt to describe implemented tool schemas, simulated-only outputs, optional fixed fpsSamples and available/insufficient statistics with their interpretation limits, covered server quota, consent/local draft behavior, and crawler policy without claiming access control

Discovery/policy documentation: `2759622` updates only `public/llms.txt` and `public/robots.txt`, after comparing the contract with all five tool implementations, R/D guards, HTTP client, single adapter/hook, consent coordinator/dialog, both DTO services, reels/rooms routes, app wiring and rolling quota. The document records actual annotations and distinct legacy/HW2 output/error behavior, MongoDB versus client clip IDs, fixed simulated samples/timelines and interpretation limits, public read endpoints, scoped shared 100/IP/60s quota with 429/retry timing, exact-payload approval before the draft's one GET and local stage, owner/session cancellation, and untrusted-content boundaries. Existing search/chat/endorse API information remains accurate; no native demo or server pagination is claimed.

`robots.txt` contains exactly `User-agent: *`, `Disallow: /api/`, `Allow: /llms.txt`, `Allow: /`. `llms.txt` explicitly describes this as crawler policy, not authorization, authentication or rate limiting. Verification is manual code/document comparison and `npm.cmd run build` passing before the discovery commit; the separate WBS docs commit also requires build. No source, package, test, fixture, contract or audit was changed, and no text-only tests were added. L5.77-L5.80 remain unchecked, including final verification, native/demo and viewport evidence. No push was performed.

- [x] L5.77 Run automated acceptance checks (new tests plus existing baseline, lint, build, secret scan, project-rule scan); retain evidenced results and fix failures before moving on. [Final results](HW2_FINAL_VERIFICATION.md): 457/457 tests across 51 files, lint/build exit 0, existing test-only render-counter warning; tracked-file secret scan has no unresolved findings after confirming the `.env.example` password placeholder, and the scoped frontend project-rule scan passes. [Logs and exit statuses](evidence/L5.77-final-checks.json), [scan scope/results](evidence/L5.77-final-secret-rule-scan.json). No source correction was needed; tests/lint ran once.
- [ ] L5.78 Capture browser/demo evidence (actual native support or explicit limitation, simulated reads with fixed multi-sample FPS statistics and insufficient-data output while retaining scalar fields/labels, shared 429, preview/Confirm/Cancel/session/abort flows, API-loaded 375px/320px layout)
  - [x] Human-web entry path: add a minimal API-reel selector, telemetry/timeline actions/results and title/body draft form. `Hw2DemoPanel` uses the exact existing tool instances through `useAgentTools`, with the existing client and single consent coordinator; no duplicated HTTP/validation/staging logic or extra registration. Selection/unmount abort pending UI work, and identity/generation changes reset form/results. Keep the five native tool registrations and existing feed/chat/endorse behavior.
  - [x] Real-browser public-read slice: Chrome 158.0.8127.108 headless with a fresh isolated profile, real Vite frontend/backend and configured MongoDB, reel `6b0c6bf4e13bdd6437cda036` (Sample reel 1). UI clicks returned HTTP 200 telemetry (3 samples; min/max/mean/range 58/60/59/2) and timeline (WITHIN_HANDCAM; 5000ms), with simulation labels. The real signed-out draft attempt showed the auth-required message, no preview/draft and zero invocation telemetry GETs. See [real browser record](evidence/L5.78-user-web-live.txt), [telemetry screenshot](evidence/L5.78-user-telemetry.png), [timeline screenshot](evidence/L5.78-user-timeline.png), and [signed-out guard screenshot](evidence/L5.78-user-draft-sign-in-required.png).
  - [x] Ordinary-Chrome consent preview/Cancel/Confirm is recorded as USER CONFIRMED from the user's milestone-closing request. This is a user report, not agent-observed PASS; no screenshots or raw HTTP trace of that run are present. [Source classification and limits](HW2_FINAL_VERIFICATION.md), [image inventory](HW2_EVIDENCE_INDEX.md).
  - [ ] Independent human-web steps 3-5 evidence: screenshots of exact preview, Cancel with unchanged draft/zero GETs, then Confirm with exactly one telemetry GET 200 and exact staged display. NOT VERIFIED / DEFERRED as independent image/network proof; the user-confirmed UI result above does not supply request counts or images. [Reference steps](evidence/L5.78-user-demo-guide.md); do not substitute auth doubles or the signed-out guard screenshot.
  - [x] Flag-enabled native discovery/read slice: at the user's request, set `chrome://flags/#enable-webmcp-testing` to Enabled in the real development-profile UI, click Relaunch, reopen the site and observe native document.modelContext/getTools/executeTool with exactly five registered tools. In headed Chrome 158.0.8127.108, two assistant-initiated raw CDP `WebMCP.invokeTool` calls completed against real API/MongoDB: telemetry (3 samples, 58/60/59/2) and timeline (WITHIN_HANDCAM, 5000ms), both HTTP 200 and labelled simulated. [Native record and screenshots](evidence/L5.78-native-read-demo.md), [raw CDP input/output/invocation IDs](evidence/L5.78-native-cdp-reads.json), [five-tool pane](evidence/L5.78-native-five-tools.png).
  - [x] Separate DevTools manual-equivalent read evidence: two raw-string Console calls and two JSON-decoded-for-display Console calls use the native getTools/executeTool APIs; [manual log](evidence/L5.78-native-devtools-manual.json), [telemetry I/O](evidence/L5.78-native-manual-queryEvidenceTelemetry.png), [timeline I/O](evidence/L5.78-native-manual-compareBanTimeline.png). These four Console calls are not presented as configured MCP-agent calls. The two raw-CDP calls are recorded separately; no Chrome DevTools MCP server/connector or separate natural-language agent harness was configured/used. That historical read-phase pane shows six completed read calls total, zero failures/cancellations/in-progress calls, and no draft invocation; the later draft attempt below is a separate record on a new application target.
  - [x] Native draft invocation/authentication-guard slice only: existing headed Chrome/CDP, native `WebMCP.invokeTool` with reel `6b0c6bf4e13bdd6437cda036` and simulated title/body, invocation `85F7616DF5C33D95DDD85E3A5B651F87`. Native events report transport Completed with application `UNAUTHENTICATED`; consent absent, no draft before/after and zero observed telemetry GETs. [Method reconciliation and limitations](evidence/L5.78-native-draft-demo.md), [raw command/output/events](evidence/L5.78-native-draft-attempt.json), [actual native pane](evidence/L5.78-native-draft-attempt-native.png). This verifies neither Cancel nor Confirm.
  - [ ] Complete native workflow demo — NOT VERIFIED / DEFERRED: pending native draft consent, user Cancel with unchanged draft/zero GETs, then user Confirm with exactly one telemetry GET 200 and exact staged display. Google sign-in in the controlled development-profile Chrome was blocked (unsafe-browser/application message reported by the user; application alert captured separately as `auth/popup-closed-by-user`). The actual native attempt returned `UNAUTHENTICATED`, so no pending/confirmed native draft screenshot is claimed. Ordinary-Chrome USER CONFIRMED consent is separate and does not complete this check. No further login repair/retry is performed. The earlier default-flag browser lacked document.modelContext; its historical evidence is superseded for the enabled profile only. No shim/auth injection/index.html/app-code change was used. Raw CDP, manual Console and a configured MCP-agent connection remain distinct evidence categories.
  - [x] Real shared-quota HTTP/browser rejection: leave the existing backend free of this verification's protected reads for 61,000ms, then alternate 50 telemetry + 50 timeline real Node GETs (all 200); request 101 is a real Chrome navigation to the same loopback backend/IP and returns 429, retryAfterMs 54474, Retry-After 55 and CORS-exposed Retry-After. No fake time, server replacement, forwarded IP, auth or domain write. [Full admission/rejection log](evidence/L5.78-final-quota.json), [actual Network 429](evidence/L5.78-final-quota-429-network.png), [retry body](evidence/L5.78-final-quota-429-response.png).
  - [ ] Remaining insufficient-samples/session/abort browser demo evidence — NOT VERIFIED / DEFERRED; automated coverage is separate, and no additional demo is performed for milestone closure.
  - [x] Responsive API-loaded 375px/320px measurements/screenshots in real Chrome 158.0.8127.108 using CSS-pixel device emulation. Document/body scrollWidth equal innerWidth at both widths; no measured panel text/element horizontal overflow or clipped button labels, and HW2 buttons are 44px tall. Both real API reads return 200 with simulation labels, 58/60/59/2 statistics and WITHIN_HANDCAM/5000ms. [375px](evidence/L5.78-final-hw2-375.png), [320px](evidence/L5.78-final-hw2-320.png), [measurements](evidence/L5.78-final-responsive-focus.json).
  - [x] Normal-page keyboard Tab focus: reel selector -> telemetry -> timeline -> title -> body -> request draft -> sign-in control; every recorded target has focus-visible/solid outline. Reads activated with actual Enter key events; draft/sign-in were not activated. [Focus trace](evidence/L5.78-final-responsive-focus.json), [actual focus image](evidence/L5.78-final-keyboard-focus-320.png).
  - [ ] Real consent-dialog keyboard focus/Escape — NOT VERIFIED / DEFERRED because signed-in consent is unreachable in the controlled profile and the user's ordinary-Chrome report does not cover these checks. No login workaround or programmatic dialog opening is attempted; passing jsdom cancel-event tests are separate evidence.
  - [x] Main-page Lighthouse Accessibility: actual integrated Chrome DevTools Lighthouse 13.5.0, Navigation/Mobile/Accessibility only, score 100/100, no runtime error/run warnings/failed scored audits; Clear storage disabled. [Actual image](evidence/L5.78-final-lighthouse-accessibility.png), [summary](evidence/L5.78-final-lighthouse-summary.json), [actual report](evidence/L5.78-final-lighthouse-report.json). Automated score does not verify manual dialog behavior.

Human-web code verification: [red excerpts captured before implementation](evidence/L5.78-human-controls-red.txt) show 6 tests failing due to missing controls with successful imports/setup. [Related green verification](evidence/L5.78-human-controls-green.txt) records all 83 tests across 9 files passing, lint passing with the existing render-counter warning only, and build passing. The isolated automated tests cover API-ID selection, labelled results, exact preview/Cancel/Confirm network counts, local draft ownership, auth rejection, 429 without retry and late-response cancellation; those tests use doubles and are explicitly separate from the real browser evidence above. Red commit `180c493`, CSS-before-JSX commit `18ea0c0`, implementation/evidence commit `3417e8e`; all build. This WBS uses a separate docs commit. No package, backend, fixture, discovery, audit or index.html change, push, full-suite/final acceptance or full L5.78 completion is claimed. Frontend/backend were left running at localhost:5173/port 3001 for the user's manual sign-in check; the temporary automated browser was closed.

Native read follow-up (2026-12-11): only evidence/docs were added; no application source, test, package, fixture, discovery, contract or audit change was needed. Build passes before the evidence commit and is required again for this separate WBS commit. The installed build's native executeTool returned serialized JSON strings to Console; JSON.parse in the manual display command formats the actual result without changing tool output/data. Invocation Input/Output tabs rendered blank in the inspected DevTools run, so the readable I/O images are explicitly Console-manual evidence; native discovery is captured from the real Application > WebMCP pane. Local DevTools transport is restricted to origin devtools://devtools, not a wildcard. The browser/profile and servers remain available for later user sign-in. Full L5.78, draft/native consent completion, shared-quota browser demo, responsive and final acceptance remain open. No push.

Native draft follow-up (2026-12-11): reconciled the earlier JSON as two actual raw-CDP native read executions, separately from discovery and Console-manual evidence. The original app target had closed; a new localhost page was opened and foregrounded in the existing Chrome 158.0.8127.108 development profile, with secure context and real document.modelContext. The user could not complete Google sign-in in that controlled window. One actual native draft invocation proved the signed-out guard only, without any application callback, Console executeTool, consent click, mock or added package/server. The native pane's Completed status is transport completion with an error output, not successful staging. Evidence commit `800b63c` builds; this separate WBS docs commit also requires build. Only evidence/WBS changed; no test suite, source/audit change or push. Authenticated human-form steps, native consent/Cancel/Confirm, quota/session/abort/responsive demos, L5.78 overall and final acceptance remain unchecked.

- [x] L5.79 Record evidence-based HW2 verification and remaining limitations; update AI_FAILURE_AUDIT.md only for actual observed failures or a separately requested factual verification entry. [Final verification report](HW2_FINAL_VERIFICATION.md) separates PASS from unverified signed-in/native draft/dialog behavior and the remaining browser demonstrations. Evidence commit `f21a8c4` builds; WBS uses this separate docs commit with its own build. No application failure/fix was found, so audit/source/packages/data remain unchanged. Earlier WebSocket Lighthouse warmup and CDP mouse-input diagnostics were saved before completing measurements with visible Chrome, integrated DevTools and keyboard input; they are not reported as application failures or successful checks. No Google sign-in repair, full-HW2 completion, push or tag is claimed.
- [x] L5.80 Review HW2 delivery against the contract and close the user-authorized milestone with documented limits; never report a test double, USER CONFIRMED result or deferred check as an agent-observed native PASS. Report/inventory commit `72e0660` builds. [Current report](HW2_FINAL_VERIFICATION.md) records both real APIs, shared quota, responsive, Accessibility 100/100, 457 tests, lint/build, secret scan, native discovery and both raw-CDP reads; [inventory](HW2_EVIDENCE_INDEX.md) lists all 49 existing artifacts (16 PNG) plus missing images. Ordinary-Chrome preview/Cancel/Confirm remains USER CONFIRMED; dialog focus/Escape and signed-in native draft remain NOT VERIFIED / DEFERRED, as do the other unchecked L5.78 slices. No new screenshot, PDF, source/package/audit change, suite rerun or HW3 work. Build this separate WBS docs commit before publication. The checkmark records delivery review/documentation, not a preemptive claim that a push/tag succeeded; the authorized Git operations follow this commit and their actual remote refs must be verified and reported. The annotated `lab5-hw2-done` tag must reference the report and these limits, and an existing tag must not be moved.

## Homework 3: Multi-Room Real-Time Chat & Production Deploy

Contract: [HW3_CONTRACT.md](HW3_CONTRACT.md). Baseline: `lab5-hw2-done` / `2ede8887a6d3810ff06633d43f1f0d3ab92fccc8`; đối chiếu slide trang 21 và trang 31 mang tiêu đề SLIDE 32. **L5.81–L5.86 hoàn thành chức năng và bàn giao HW3 với mức bằng chứng trong [báo cáo cuối](HW3_FINAL_VERIFICATION.md).** Deploy: **https://lab5-24521198.onrender.com/**, Live source `3f51e2a` do người dùng xác nhận. Google login/POST 201 là USER CONFIRMED; API/auth reject/20 received messages/socket/isolation/layout/Lighthouse có quan sát trực tiếp. Không suy HW2 thành PASS cho HW3 hoặc thay các giới hạn native HW2 đã hoãn; ảnh thiếu/proxy client-IP/hosting plan được giữ rõ, không đổi thành PASS.

Các lượt triển khai trước xử lý từng đầu việc theo Contract → Fail Test → Implement → Refactor; CSS trước JSX, mọi commit build, WBS commit riêng. Theo yêu cầu “làm đi cho xong hw3”, lượt acceptance hoàn tất trên Render do người dùng đã tạo. Không thử sửa Google login: user gửi bằng Chrome thường đã đăng nhập, agent quan sát hai public tabs và đối chiếu primary. Lượt localhost 0/20 bị chặn được thay bằng bằng chứng deploy 20/20, không xóa lịch sử cũ. Full suite đạt 483 tests. Sau yêu cầu đóng gói riêng, đã push annotated tag `lab5-hw3-done` tại `00bcb9a` rồi tạo PDF 4 trang. Chỉ docs/evidence/report thay đổi, không code/package/audit; push main fast-forward, không sửa lịch sử hoặc di chuyển tag.

- [x] L5.81 Chốt contract HW3 hai cột và WBS sau khi đọc hai trang slide, project rules và code liên quan. Contract commit `5049223` build đạt; WBS là docs commit riêng với build đạt. Contract phân biệt phần sẵn có/phần thiếu, định danh hai phòng, isolation, socket/auth, drawer/a11y, môi trường/domain/deploy và danh sách ảnh Codex cần chụp sau.
- [x] L5.82 Hoàn thiện hai phòng chat: tái sử dụng `evidence-discussion` / Community Appeal Hub, thêm `hen-ho-nhung-khong-yeu` / Hen Ho Nhung Khong Yeu, selector tối thiểu/active state và nhãn mô phỏng. `roomGeneration` và metadata action chặn dữ liệu thiếu/sai room/lifetime ở reducer; history controller, callback guard và conversation lifetime chặn late response/event/error qua A → B → A/unmount, kể cả bỏ qua abort; giữ merge/dedupe. Manual send không retarget hoặc xóa draft B khi token/POST A trả muộn. Support preview chốt tên/ID phòng, đổi phòng hủy approval/token đang chờ, giữ local appeal draft độc lập với phòng. Theo yêu cầu L5.82, contract `2fb2b81` thay thế rõ hành vi HW2 đọc room sau approval; đây là thay đổi có chủ đích, không phải lỗi AI.
- [x] L5.83 Hoàn thiện và kiểm chứng realtime/auth: scope Change Stream theo hai phòng, giữ channel routing, hook `[roomId, dispatch]` và cleanup. Deploy nhận >=20 tin qua stack thật với đúng một Pusher WebSocket OPEN ở mỗi tab quan sát; POST missing/invalid Bearer 401 không write ở cả hai phòng. Không viết lại Firebase/guard/bridge hoặc tuyên bố Express guard bảo vệ Pusher handshake. [Acceptance deploy](evidence/HW3-deploy-realtime-verification.json).
  - [x] Scope insert pipeline theo hai room ID dùng room catalog sẵn có. Lưu source/red trước sửa (1 failed / 6 passed), sau sửa 31/31 tests liên quan trên 4 file, lint/build đạt. Red `d307d1a`, implementation `1a64375`; [red](evidence/L5.83-room-stream-red.txt), [green](evidence/L5.83-room-stream-green.txt). Đây là phần thiếu đã được contract/WBS ghi nhận, không phải một lỗi AI mới được bịa để điền audit.
  - [x] Auth thật: bốn POST từ Chrome tới backend thật (thiếu/sai Bearer ở A và B) đều 401; query `ChatMessage` trên MongoDB primary cho từng marker có count 0 -> 0. Tổng phòng A 12 -> 12, B 0 -> 0; không DB insert/delete trực tiếp. [Log thật](evidence/L5.83-live-auth.json), [ảnh HTTP401](evidence/L5.83-live-HTTP-401.png). Chưa chứng minh valid-token 201.
  - [x] Quan sát public subscription/lịch sử thật: Network được theo dõi từ about:blank trước load, production preview localhost:5173 không có HMR; hai tab subscribe đúng channel Pusher và nhận subscription_succeeded. Quan sát ổn định có một connection/tab; native WebSocket readyState samples ghi tối đa một OPEN/tab, có khoảng CONNECTING khi đổi phòng. A có 12 tin cũ, B trống; B chọn A tải 12 tin của A. [Báo cáo/giới hạn](evidence/L5.83-live-verification.md), [raw interval/connection IDs](evidence/L5.83-live-browser.json), [native states](evidence/L5.83-native-websocket-states.json), [A frames](evidence/L5.83-live-WS-A-frames.png), [B frames](evidence/L5.83-live-WS-B-frames.png). Đây không phải bằng chứng traffic 20 tin hay hai phòng đều có tin mới. Một raw Network overlap count 2 gồm transport đang đóng, không được đổi thành kết luận hai native OPEN; định nghĩa/caveat được giữ trong log/report.
  - [x] Deploy nhận **20 tin mới / 20 IDs**, log đánh số thứ tự 1–20; cùng connection A `44105.13313118`, B `44105.13313133` không nhận tin A, 142 native samples có đúng một OPEN/tab. User gửi qua luồng đăng nhập thật; agent đối chiếu UI/API/MongoDB primary và A → B → A. 15 body đầu free-form, 5 body cuối A-16..A-20; không tuyên bố tất cả body đều đánh số. Raw template-only count 5/pass:false được giữ và giải thích, acceptance theo actual frame IDs là PASS. Lượt localhost trước đó **0/20 BLOCKED** là lịch sử, không bị gọi thành PASS. Không retry Google login/lấy token/mock/insert DB/trigger event giả. [Log](evidence/HW3-deploy-realtime-verification.json), [ảnh frames](evidence/HW3-deploy-WS-A-20-messages.png). Chỉ socket của hai tab quan sát được instrument, không tuyên bố đã đo socket của Chrome người gửi.
- [x] L5.84 Hoàn thiện drawer/responsive/accessibility: CSS container query <=600px, toggle `aria-expanded`/`aria-controls`, chọn phòng, bàn phím/Escape và focus khi resize nhất quán. Chrome thật xác nhận container 599/600px dùng drawer, 601px dùng hai cột; viewport 375/320px có container tự nhiên 311.333/256px, không overflow hoặc cắt nút. Controls chat >=44×44px, bubble contrast dark/light 15.1367:1 / 17.3489:1, Lighthouse Accessibility mới 100/100. [Báo cáo và ảnh/log](evidence/L5.84-drawer-verification.md); giới hạn gửi tin thật vẫn thuộc L5.83, không suy từ test doubles thành PASS.
- [x] L5.85 Deploy full-stack HTTPS tại **https://lab5-24521198.onrender.com/**, frontend/API cùng origin, MongoDB/Firebase/Pusher hiện có. Runtime/config hướng dẫn trong [Render docs](RENDER_DEPLOYMENT.md); user xác nhận Live source `3f51e2a`. Login/POST 201 **USER CONFIRMED**; 401/no-write, hai phòng/history/realtime trực tiếp quan sát. [Báo cáo](HW3_FINAL_VERIFICATION.md) giữ giới hạn proxy-IP/plan và ảnh user-session chưa có; không reseed/reset dữ liệu.
  - [x] Chuẩn bị production cho một Render Node Web Service: phục vụ Vite dist/static/video/discovery cùng API; SPA không nuốt `/api`, API lỗi/không tồn tại giữ JSON. `npm start` dùng process env, bind `0.0.0.0`/`PORT`, không cần `.env`, không seed/reset. Node 24.15.0 pin theo dependency thực tế, không thêm package. [Hướng dẫn Render và bảng tên biến/nguồn](RENDER_DEPLOYMENT.md) gồm build/start/health/domain/CORS, secret file Firebase và giới hạn proxy/instance. 77 test liên quan, lint/build và smoke production local thật đạt; chưa chạy full suite.
  - [x] Service do người dùng tạo/configure, thêm Firebase domain và xác nhận login/201; API thật chứng minh MongoDB, public Pusher nhận đủ 20 tin do user gửi. Root/deep link/assets/discovery 200, video 206, JSON 404, bốn POST thiếu/sai token 401/count 0→0; primary có đủ 20 IDs và server sender UID (không lưu UID). Quota cùng caller 100 mixed 200, lượt 101 429/retry headers và follow-up 200 được ghi riêng; **distinct client IP sau proxy NOT VERIFIED**, không tự bật trust proxy và không đổi thành PASS.
- [x] L5.86 Bàn giao [HW3_FINAL_VERIFICATION.md](HW3_FINAL_VERIFICATION.md), [inventory ảnh/log](HW3_EVIDENCE_INDEX.md), URL/repo/contract/audit. Full suite **483 tests / 54 files**, lint/build/secret/rule scan đạt trong phạm vi đã ghi. Deploy layout 375/320 không overflow, container 599/600/601px, targets/contrast/keyboard/reduced motion đạt; Lighthouse deploy **100/100**. Có **20 PNG**, gồm **16 ảnh đề xuất dùng báo cáo**, before-run và diagnostic tách riêng. Bổ sung `f8b4ea3` build đạt: ba ảnh 1280/375/320px cuối lịch sử cho thấy A-16..A-20, metadata ghi rõ scrollTo thật chỉ để chọn khung chụp; không thay dữ liệu hoặc giả keyboard test. Login/201/Live commit là USER CONFIRMED, ảnh signed-in/201/Render Events còn thiếu được inventory ghi rõ; không giả ảnh. Theo yêu cầu đóng gói sau đó, đã push tag `lab5-hw3-done` và tạo [PDF 4 trang](reports/HW3_Report_24521198.pdf) với 6 ảnh chọn lọc; các giới hạn HW2 đã hoãn giữ nguyên.

L5.82 evidence: [red trước triển khai](evidence/L5.82-two-room-red.txt) ghi 18 failed / 72 passed trên 10 file, import/setup thành công; lỗi do thiếu selector, room generation/boundary và destination-bound consent. Red commit `8d30911` build đạt. [Green/lint/build](evidence/L5.82-two-room-green.txt) ghi lần đầu 90/90 tests đạt, sau kiểm tra integration liên quan là 135/135 trên 21 file, lint/build exit 0 (chỉ warning render-counter cũ). Implementation `85fd511` build đạt; WBS dùng docs commit riêng với build riêng. Chưa chạy full suite và chưa tuyên bố demo browser/native/deploy thành công.

Các file chính: [room catalog/boundary](src/lib/chatRooms.js), [ChatRoom](src/components/ChatRoom.jsx), [reducer](src/context/appReducer.js), [realtime hook](src/hooks/useRealtimeRoom.js), [tool hook](src/hooks/useAgentTools.js), [support tool](src/agent/sendSupportMessage.js), [coordinator](src/agent/consentCoordinator.js), [preview](src/components/ConsentDialog.jsx), tests liên quan và ba dòng policy `public/llms.txt` để mô tả đúng room snapshot/cancellation. Tái sử dụng CSS sẵn có, không đổi CSS, thêm package, sửa backend/chat API/Change Stream bridge hoặc ghi database. Không có lỗi AI thực tế được quan sát trong implementation đã kiểm tra nên không sửa audit. Scope/filter bridge, stress >=20 tin và kiểm chứng auth/realtime thật còn ở L5.83; drawer/deploy/ảnh còn ở các task sau. Không push.

L5.83 follow-up: [bộ bằng chứng thật và phân loại PASS/BLOCKED](evidence/L5.83-live-verification.md) được commit riêng `757bcd1`, build đạt; WBS dùng docs commit riêng sau build. Quan sát chính 20:27:12–20:27:42 UTC+7 ngày 2026-12-11; auth 20:28:47–20:28:49; connection IDs/thời điểm ảnh/probe sau được lưu, phân biệt socket cũ đã đóng với socket hiện tại. Tái sử dụng Firebase guard/routes/hook; chỉ thêm filter room vào bridge và test tương ứng, không refactor, thêm package, sửa CSS/auth hoặc chạy full suite. 31 related tests dùng doubles chỉ là kiểm tra tự động, tách rõ khỏi real API/MongoDB/Pusher; không tuyên bố end-to-end insert/publish hoặc stress thành công khi chưa gửi tin hợp lệ. Không có lỗi AI mới cần ghi audit. Drawer/deploy/PDF/push chưa làm. Preview production/backend thật và Chrome demo được giữ sẵn; không thay đổi Chrome thường của người dùng.

L5.84 evidence: [red trước triển khai](evidence/L5.84-drawer-red.txt) ghi 3 tests fail vì thiếu toggle/ARIA, import/setup thành công; commit `590a624` build đạt. CSS-only `054f5ce` build đạt trước JSX; implementation/evidence `33644fe` build đạt. [Kết quả liên quan](evidence/L5.84-drawer-green.txt): 62/62 tests trên 9 file, lint/build exit 0; chưa chạy toàn bộ suite. [Đo Chrome thật](evidence/L5.84-browser-layout.json) kiểm tra breakpoint bằng thay đổi tạm chiều rộng container 599/600/601px trong viewport 1280px, giữ nguyên stylesheet, rồi bỏ override trước khi đo viewport 375/320px. Ảnh [rộng](evidence/L5.84-chat-wide.png), [375px drawer mở](evidence/L5.84-drawer-open-375.png), [320px](evidence/L5.84-chat-320.png); keyboard chọn A/B, Escape, Tab/focus, cuộn lịch sử và reduced motion đều được ghi trong log. [Lighthouse mới](evidence/L5.84-lighthouse-summary.json) trên localhost:5173, Chrome 158/Lighthouse 13.5, Mobile Navigation Accessibility đạt 100, không failed audit (20:55:00 UTC+7 ngày 2026-12-11). Lần đầu phát hiện lỗi visible/accessibility name của toggle dù điểm vẫn 100; đã lưu report/ảnh trước sửa, thêm red regression và sửa tối thiểu, ghi audit #05. WBS dùng docs commit riêng sau build. Không sửa auth/realtime/backend, thêm package, deploy hoặc push. Chrome kiểm chứng chưa đăng nhập: gửi tin thật và lượt >=20 tin vẫn **BLOCKED / NOT VERIFIED, 0/20** ở L5.83; test gửi tin dùng doubles chỉ là kiểm tra tự động. Full suite/kiểm chứng cuối giữ ở L5.86.

L5.85 production preparation (lịch sử trước deploy): red/contract `16b3dd8`, implementation `aabc39c`, mỗi commit build; [red](evidence/L5.85-production-red.txt), [77 related tests/lint/build](evidence/L5.85-production-green.txt), [smoke local](evidence/L5.85-production-smoke.json), [scan](evidence/L5.85-production-safety-check.json). Không tạo hosting hoặc chạy full suite ở chính lượt chuẩn bị đó; 0/20/NOT VERIFIED là trạng thái tại mốc ấy, được cập nhật bằng lượt deploy bên dưới. Audit #06 giữ bằng chứng SPA hidden-parent trước sửa; không sửa lịch sử commit.

HW3 final/deploy follow-up 2026-12-11: report/evidence commit **`a10556c`** build đạt; WBS dùng docs commit riêng sau build. Quan sát socket ổn định **22:03:22–22:09:24 UTC+7**, 20 frames **22:05:33–22:08:13**; [acceptance](evidence/HW3-deploy-realtime-verification.json) tách template-only raw result khỏi actual ID count. Bốn auth POST/no-write và primary persistence [đạt](evidence/HW3-deploy-api-auth.json); [483 tests/lint/build](evidence/HW3-final-checks.json), [scan](evidence/HW3-final-secret-rule-scan.json), [layout](evidence/HW3-deploy-browser-layout.json), [Lighthouse 100](evidence/HW3-deploy-lighthouse-summary.json) là bằng chứng mới trên deployment. [Inventory](HW3_EVIDENCE_INDEX.md) phân biệt final/diagnostic/ảnh còn thiếu. Không thêm code/package hoặc audit mới vì không có application defect mới; NO_FCP/background/filter diagnostics và transport failure được giữ đúng nguồn. USER CONFIRMED: Google login, POST 201, Render Live `3f51e2a`. Không tuyên bố đã instrument sender Chrome, có đủ ảnh signed-in/201, kiểm chứng distinct proxy IP, biết hosting plan hoặc hoàn tất native HW2 đã hoãn. Không tạo PDF/tag; docs/evidence không đổi source đang chạy.

HW3 submission packaging: người dùng yêu cầu tag rồi PDF sau khi main đã push. Annotated tag **`lab5-hw3-done`** được push, peeled commit **`00bcb9a820c288a5d0238efdca68b61f4df859a9`**; không di chuyển tag. Sau đó commit **`5f6f031`** (build đạt) thêm [PDF](reports/HW3_Report_24521198.pdf), [nguồn HTML](reports/HW3_Report_24521198.html), [checks](reports/HW3_Report_24521198.checks.json) và cập nhật liên kết tài liệu. PDF 4 trang, 6 screenshot gốc, repo/prompt/deploy/tag là hyperlink bấm được, tiếng Việt được render và kiểm tra hình ảnh qua Windows.Data.Pdf. Link prompt giữ đúng URL người dùng cung cấp; không tóm tắt nội dung share chưa đọc. PDF nằm trên main sau tag; WBS dùng docs commit riêng sau build, không chạy lại suite vì không thay source.

## Ex 0.1 contract
```js
/**
 * initialState (frozen):
 *   { theme: 'dark', activeTab: 'reels', evidenceList: [], filterTag: '', currentPage: 1, pageSize: 6 }
 *
 * src/context/appReducer.js
 *   appReducer(state, action) -> state   (pure: no side effects, never mutates)
 *     { type: 'TOGGLE_THEME' }              dark <-> light
 *     { type: 'SET_TAB', payload: string }  sets activeTab
 *     any other action                      returns the same state reference
 *
 * src/context/appContexts.js
 *   AppStateContext, AppDispatchContext (default null)
 *   useAppState(), useAppDispatch()         throw outside <AppProvider>
 *
 * src/context/AppProvider.jsx (default export)
 *   useReducer(appReducer, initialState)
 *   useEffect([state.theme]) sets document.documentElement.dataset.theme
 *   state provider value = state, dispatch provider value = dispatch
 *
 * src/components/ThemeToggle.jsx (default export, memo)
 *   props { theme }; reads dispatch only
 *   <button type="button" aria-pressed={theme === 'light'}>Light theme</button>
 */
```


## Ex 0.2 contract
```js
/**
 * src/utils/paginate.js
 *   paginate(items, page, pageSize) -> { totalPages, page, visibleItems }
 *     totalPages   = max(1, ceil(items.length / pageSize))
 *     page         = requested page clamped to 1..totalPages (NaN -> 1)
 *     visibleItems = items.slice((page - 1) * pageSize, page * pageSize)
 *     pageSize < 1 or NaN is treated as 1; the input array is never mutated
 *
 * src/data/evidenceClips.js
 *   SAMPLE_DATA_NOTICE (string), EVIDENCE_CLIPS (14 fictional clips)
 *   Clip = { _id: string, title, tag, stage, fps, verticalRecoilDeg, syncOffsetMs }
 *
 * src/components/EvidenceCard.jsx (default export)
 *   <article> with <h3> title, tag/stage line, <dl> (FPS, Vertical recoil, Sync offset)
 *
 * src/components/EvidenceGrid.jsx (default export), zero useEffect and zero useState
 *   props { clips, page, pageSize = 6, onPageChange = noop }
 *   derives { totalPages, page, visibleItems } from paginate() during render
 *   <section aria-labelledby> <h2>Evidence clips</h2>
 *     <ul> <li key={clip._id}><EvidenceCard/></li> </ul>   (empty -> <p>No clips to show.</p>)
 *     <nav aria-label="Evidence pages"> Previous page | "Page X of Y" | Next page </nav>
 *   Previous disabled on page 1, Next disabled on the last page
 *   buttons call onPageChange(page - 1) / onPageChange(page + 1)
 */
```

## Ex 3 contract (WebMCP + consent + Sprint 3)

### Adapter `src/agent/webmcp.js`
- `registerWebMcpTools(tools)` returns a cleanup function.
- Uses `document.modelContext` only (the spec API). Not supported -> no-op cleanup, page still works.
- Registers each tool with `inputSchema` + `annotations`, using one shared `AbortController`; cleanup calls `abort()`.
- The browser does not validate input: each tool validates in `execute`.

### Tool `searchEvidenceClips`
- `annotations: { readOnlyHint: true }`. Input: optional `query` (string), optional `tag` (string).
- Reads `state.evidenceList`; case-insensitive match; returns at most 10 clips (`_id, title, tag, stage`).
- Invalid input -> throws `Error` with a clear message.

### Tool `sendSupportMessage`
- `annotations: { readOnlyHint: false, consequentialHint: true }`. Input: `text` (string, 1-500 after trim).
- Not signed in -> returns an error result, no API call.
- Shows a page-owned `<dialog>` with the exact text, Confirm / Cancel.
- Cancel or close -> returns "cancelled", no API call.
- Confirm -> `postMessage(activeRoom, text, await user.getIdToken())`.

### Hook `src/hooks/useAgentTools.js`
- One `useEffect` registers tools and returns the cleanup; reads the latest state via ref (no re-register per message).

### `public/llms.txt` (English)
- Site purpose, tools, consent rule, sample-data notice.

### Verification
- Exactly 1 WebSocket after 10 messages (production build); 375/320px no overflow; lint, build, secret scan.

### Consent plumbing (added at L5.40)
- `createSendSupportMessageTool({ getSession, requestConsent, postMessage })`; `getSession()` returns `{ user, roomId }` and is read again after consent.
- Results: `{ status: 'sent' | 'cancelled' | 'error' }`; invalid `text` throws `Error('text must be ...')`.
- `src/components/ConsentDialog.jsx`: props `{ request: { text } | null, onAnswer(boolean) }`; `<dialog>` opened with `showModal()`; Esc counts as Cancel; Cancel is the first button so it gets default focus.
- `useAgentTools()` returns `{ consentRequest, answerConsent }`; a new request cancels the pending one; unmount cancels it.

## Homework 1 contract
- Route: one entry point `PATCH /api/v2/reels/:id/endorse` (slides 19 and 30 disagree: PATCH /endorse vs POST /signatures; the existing route was kept). Requires a Firebase ID token (401 otherwise).
- ``voterHash = sha256(`${req.ip}|${req.user.uid}`)``; `AppealSignature { reelId, voterHash }` with unique index `{ reelId: 1, voterHash: 1 }`.
- Flow: insert signature; E11000 -> 409 `{ error: 'Already endorsed' }` and no increment; success -> `$inc endorsements` -> 200 with the reel; reel missing -> signature removed, 404; `$inc` failure -> signature removed, error propagates (500); malformed id -> 400.
- Known limit: no transaction; if the compensating delete fails, one signature may exist without being counted. `req.ip` is `::1` on localhost and needs `trust proxy` behind a proxy.
- HUD: badge NOMINAL (fps >= 59.4), MARGINAL (>= 55), DESYNC (< 55 or not a number); readout `fps: 60.0 | verticalRecoilDeg: 14.2° | syncOffset: 0ms`; `syncOffsetMs` defaults to 0. `calcZoneDelta` is not defined in the slide and is not implemented.
- Filters: `filterClips(clips, { tag, stage })` is pure; options come from `getFilterOptions`; reducer `filterStage` and `SET_FILTER_STAGE` reset the page to 1; buttons use `aria-pressed`; keys use `_id`.
- Not done: `aria-pressed` on the Endorse button; filters apply to the sample data list, not to API reels (EvidenceReel has no tag or stage).
