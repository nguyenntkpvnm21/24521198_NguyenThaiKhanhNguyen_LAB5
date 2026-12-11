# AI Failure Audit (Lab 5)

Only real failures that happened are logged here. Evidence is captured before the fix. Screenshots are in the submission PDF.

## Entry template
### #NN: Short title
- **Phase / task:** (WBS id)
- **Tool and model:** (for example Codex in VS Code)
- **Prompt:** (exact prompt, one sub-task)
- **Failure observed:** (what the AI produced and what broke: error text, failing test, wrong behavior)
- **Evidence:** (command run and output; screenshot is in the submission PDF)
- **Root cause:** (why the AI produced it: legacy pattern, missing dependency, outdated API, wrong assumption)
- **Fix (diff):** (before and after code)
- **Verification:** (test, lint or manual check that proves the fix)

## Entries
### #01: Source-text test matched the AI's own comment
- **Phase / task:** Ex 0.2, L5.12 (fail tests) and L5.14 (EvidenceGrid)
- **Tool and model:** Claude (chat)
- **Prompt:** "then continue so that Exercise 0 is finished" (original in Vietnamese). One sub-task per prompt rule: the prompt asked for the whole Ex 0.2 block, and the AI produced the test file and the component in the same answer.
- **Failure observed:** After pasting `EvidenceGrid.jsx`, `npm test` reported 1 failed test: `EvidenceGrid > derives everything during render (no useEffect or useState)`, with `AssertionError: expected '...' not to match /useEffect|useState/`. The AI also stated that the `git grep` check for `useEffect|useState` would print nothing, which was false for the same reason.
- **Evidence:** `npm test` output showing `Failed Tests 1` (screenshot in the submission PDF), captured before the fix.
- **Root cause:** The AI wrote a source-text assertion (`not.toMatch(/useEffect|useState/)` on the raw file via `?raw`) and, in the same answer, wrote an explanatory comment in the component that contained the word `useEffect`. It did not check its own two outputs against each other, and a regex over raw source cannot tell code from comments.
- **Fix (diff):**
```diff
-  // Pure derivation in the render pass: no useEffect, no sliced-array state.
+  // Pure derivation in the render pass: no effects, no sliced-array state.
```
- **Verification:** `npm test` fully green, `npm run lint` and `npm run build` pass, and `git grep -n -E "useEffect|useState" -- src/components src/utils src/data` prints nothing.

## Ex 1 (Sprint 1 + Ex 1.1 + Ex 1.2 + Sprint 2): no AI failure observed

No AI-generated failure was observed in this block. Checks run: `npm test` (all green, including the render-count test that proves ThemeToggle does not re-render on page change), `npm run lint`, `npm run build`, a React DevTools Profiler recording of a page change, a 50-request concurrent PATCH stress run where the final counter equals the number of 200 responses, and a manual fast-scroll check that at most one video plays at a time. The missing `.env` was an environment setup step, not an AI failure.

Update: a layout overflow caused by the marquee CSS was found later during Ex 2; see #02.

## #02 Marquee track and chat grid overflow the viewport
- **Phase/task:** L5.19 (reels CSS) and L5.35 (chat CSS)
- **Tool and model:** Claude (claude.ai, Sonnet 5.5)
- **Prompt:** Reels CSS Module with a CSS-only marquee ticker, then the chat CSS Module (adjust to the prompts actually used)
- **Failure observed:** The page was about twice as wide as the viewport, both at desktop width and at 375px. A horizontal scrollbar appeared and the cards, notice and chat were clipped at the right edge. The chat buttons were unstyled and stretched to full width.
- **Evidence:** Screenshots taken before the fix, plus the Console query listing the elements wider than the viewport (header, button, p.notice, section.evidence, h2, ul.grid, li, article.card).
- **Root cause:** `.tickerTrack` uses `inline-size: max-content` and each `.tickerItem` has `min-inline-size: 72rem`, so the track is about 144rem wide. `#root`, `.shell` and `.main` are `display: grid` with an implicit `auto` column, so that column grew to the track's intrinsic width. `overflow: hidden` on `.ticker` only clips painting and does not reduce intrinsic size. In the chat, the grid default `stretch` made the buttons full width.
- **Fix (diff):** `grid-template-columns: minmax(0, 1fr)` added to `#root`, `.shell`, `.main`, `.chat` and `.form`; `.chat button` gets `justify-self: start` and explicit styles.
- **Verification:** `document.documentElement.scrollWidth === innerWidth` is `true` at desktop width and at 375px; the overflow query now returns `[]`. No unit test can catch this because jsdom has no layout engine, so it was found by manual inspection only.


## Ex 2 (Ex 2.1 + Ex 2.2): no AI failure observed

No AI-generated failure was observed in the backend, hook and ChatRoom work of this block. Checks run: tests for rooms routes, the Change Stream bridge, the reducer chat actions, `useRealtimeRoom` and `ChatRoom` all green; a real run with two browser windows showing a message appear in both through Pusher; HTTP 401 when a request has no token; a secret scan with no findings. The layout overflow found while building the chat is logged in #02.

WebSocket check (measured on a production build served with `npm run preview`): DevTools Network filtered to Socket shows exactly one connection, `wss://ws-ap1.pusher.com/app/...`, status `101 Switching Protocols`, and at least 10 `chat-message` frames arrived over it after 10 messages were sent. The page was loaded with "Keep log" enabled, so the connection was recorded from the start.

## Ex 3 (Ex 3.1 + Ex 3.2 + Sprint 3): no AI failure observed

No AI-generated failure was observed in the code of this block. Checks run: `npm test` all green (the new tests for the WebMCP adapter, `searchEvidenceClips`, `sendSupportMessage`, `ConsentDialog`, `useAgentTools` and the AppShell mount were red first and green after the implementation), `npm run lint`, `npm run build`, and a secret scan with no findings.

Limits of the verification:
- The Chrome used here has no WebMCP (`['http:', false, false]` for `[location.protocol, 'modelContext' in document, 'modelContext' in navigator]` on `http://localhost:5173`). The tools were therefore exercised through a temporary test double of `document.modelContext` placed in `index.html` and removed before committing, not through a real browser agent.
- With the test double on a production build: `searchEvidenceClips` returned 10 clips; `sendSupportMessage` showed the confirmation dialog with the exact text and returned `sent` after Confirm (the message appeared in the chat); after Cancel it returned `cancelled` and nothing was posted.
- At 375px the page does not scroll horizontally (`scrollWidth === innerWidth`). Three elements of the marquee ticker extend beyond the viewport; their parent has `overflow-x: hidden`. This was not investigated further.
- The four `Cross-Origin-Opener-Policy ... window.closed` errors in the Console come from the Firebase popup sign-in library, not from this code.

Process note (not classified as an AI failure): at the end of Ex 3, `git status` showed `src/components/ThemeToggle.jsx` and `src/context/appContexts.js` as untracked. Both are imported by committed code and had been missing from every earlier commit since Ex 0.1, so a fresh clone of the earlier tags would not have built. They worked locally because the files existed on disk. The cause was not established, so no AI is blamed. Fixed by a new commit; the earlier tags were left unchanged (no tag moves or rewrites).

## Homework 1: no AI failure observed

No AI-generated failure was observed in this block. Checks run: `npm test` all green (178 tests; the tests for AppealSignature, voterHash, the endorse route, the endorse flow in ReelsSection, fpsStatus, the HUD, filterClips, the stage reducer action and the filter buttons were red first and green after the implementation), `npm run lint`, `npm run build`, and a secret scan with no findings. The user confirmed that a duplicate endorse request from a signed-in user against the real API returned `409 Conflict`; this manual result was reported by the user and was not repeated in the automated browser session.

Layout check: at 375px and 320px `document.documentElement.scrollWidth === innerWidth` is `true` and the overflow query (elements past the viewport with no clipping ancestor) returns `[]`.

Limits of the verification:
- The slides disagree on the endorse route (slide 19 `PATCH /endorse`, slide 30 `POST /signatures`); this is a slide inconsistency, not an AI failure, and one route was kept.
- No transaction: the signature is inserted first and removed again if the counter update fails or the reel is missing. If that removal itself fails, a signature can exist without being counted.
- `req.ip` is `::1` on localhost; behind a proxy `trust proxy` would be needed for per-IP hashing to be meaningful.
- The MARGINAL and DESYNC badges are verified by unit tests only; the sample reels are all at 60 fps.
- The tag and stage filters apply to the sample evidence list; reels from the API have no tag or stage.
- `aria-pressed` was not added to the Endorse button; the current UI does not track whether the signed-in user has already endorsed each reel.

Process note (not classified as an AI failure): because of the deadline the Homework 1 contract was written after the implementation, so the "contract first" order was not followed even though every part kept the red-tests-first order.

## #03: Post-cast FPS sample validation missed a sparse array

- **Phase / task:** Homework 2, L5.52 model-only slice; L5.51 supplied the model validation tests. DTO/statistics and other backend work remain outside this task.
- **Tool:** Codex in the project workspace.
- **Prompt (opening sentence, verbatim):** "Thực hiện duy nhất sub-task mở rộng model EvidenceReel cho HW2."
- **Failure observed:** The first model implementation checked sample containers before casting, but checked null elements and duplicate timestamps after casting. The existing sparse-array test failed with `AssertionError: expected undefined to be defined`: `validateSync()` accepted a three-position array with a hole because Mongoose had already compacted it to two valid samples. The related run reported 1 failed and 76 passed tests. This was an implementation defect; the deliberate pre-implementation red baseline (57 failed, 8 passed) was not an AI failure.
- **Evidence captured BEFORE fixing:** [L5.52 sparse-array failure](evidence/L5.52-evidence-reel-sparse-array-failure.txt) records the failing test output and a document-only diagnostic: input length 3 with keys `["0", "2"]`, cast length 2 with keys `["0", "1"]`, and no validation error. No MongoDB connection or database write was used. The separate [L5.51 red baseline](evidence/L5.51-evidence-reel-model-red.txt) was saved before any model implementation.
- **Root cause:** Inspecting only the cast document array cannot detect a hole that the Mongoose document-array caster removed. The raw setter initially rejected non-array containers but did not inspect their entries.
- **Fix (added immediately after the raw-container guard, before returning to Mongoose casting):**

```diff
+        // Validate raw entries before Mongoose can compact a sparse array.
+        for (const sample of value ?? []) {
+          if (sample == null || typeof sample !== 'object' || Array.isArray(sample)) {
+            throw new mongoose.Error.CastError('Embedded', sample, 'fpsSamples');
+          }
+        }
```

- **Verification:** The same sparse-array test passes without weakening assertions. All 65 EvidenceReel tests pass; the related EvidenceReel/AppealSignature/app run passes 77 tests; the full suite passes 243 tests across 38 files. Lint and build succeed, with the pre-existing render-counter lint warning unchanged. The implementation changes only the model; no route, statistics service, seed, tool, UI, package, or database-writing operation was added.

## #04: Shared consent initially captured the support-message room too early

- **Phase / task:** Homework 2, L5.68 shared consent coordinator while integrating draftCommunityAppeal (L5.59/L5.60 and L5.65-L5.75).
- **Tool:** Codex in the project workspace.
- **Prompt (opening sentence, verbatim):** "Thực hiện duy nhất chức năng draftCommunityAppeal xuyên suốt:"
- **Failure observed:** The first coordinator integration used `flow.session.roomId` captured before consent when posting a support message. The existing tool reads the active room after approval. A focused regression test changed room from `before` to `after` during consent and observed a post to `before`; the run reported 1 failed and 7 passed tests. This was an AI implementation regression, distinct from the planned draft red baseline.
- **Evidence captured BEFORE fixing:** [L5.68 message-room regression](evidence/L5.68-message-room-regression.txt) contains the actual failing output and expected/received call arguments. Only injected session/consent/post test doubles were used; no real message was sent.
- **Root cause:** Applying the draft's immutable payload/session snapshot to the unrelated support-message destination changed existing behavior. The approval/session ownership must stay bound while the legacy room selection is read at its original post-approval point.
- **Fix:** Read `{ user, roomId }` from `getSession()` inside the approved action. Keep generation/UID/cancellation checks before the token request and again before posting, and forward the action's abort signal to the existing chat client. Draft ID/title/body remain the exact approved immutable snapshot.
- **Verification:** The unchanged regression assertion now passes, together with all 69 related tests across 10 files, including old support-message behavior, five-tool registration, read tools, draft UI, session changes, superseding requests and ignored-abort responses. Final full-suite/lint/build evidence is recorded with this task's completion in the WBS.

## #05: Drawer visible text did not match its accessible name

- **Phase / task:** Homework 3, L5.84 chat drawer/accessibility.
- **Tool:** Codex in the project workspace.
- **Prompt (opening sentence, verbatim):** "Thực hiện duy nhất L5.84 theo HW3_CONTRACT.md."
- **Failure observed:** The initial drawer showed `Show rooms` / `Hide rooms` while its accessible name was `Toggle chat rooms`. Actual Chrome DevTools Lighthouse 13.5.0 flagged `label-content-name-mismatch` with serious impact. The Accessibility score was still 100 because this experimental audit did not reduce the score; the score alone did not establish absence of the defect.
- **Evidence captured BEFORE fixing:** [Actual Lighthouse report](evidence/L5.84-label-name-before-fix-report.json), [summary with failing node/visible label](evidence/L5.84-label-name-before-fix-summary.json), [original Lighthouse screenshot](evidence/L5.84-label-name-before-fix.png). The focused regression [red output](evidence/L5.84-label-name-red.txt) then recorded 1 failed / 3 passed: `expected 'toggle chat rooms' to contain 'show rooms'`. The earlier three planned missing-drawer red tests are separate and are not this AI failure.
- **Root cause:** A fixed `aria-label` overrode the changing visible button text without including that text, breaking label-in-name for voice/input accessibility.
- **Fix:** Use visible text `Toggle chat rooms`, matching the existing accessible name. Keep `aria-expanded` as the state announcement and leave toggle/room/focus/realtime behavior unchanged.
- **Verification:** 62/62 related tests across 9 files, lint and build pass. Actual browser breakpoint/375px/320px/keyboard/contrast checks were repeated for the corrected label and passed. A fresh [Lighthouse report](evidence/L5.84-lighthouse-report.json) at `2026-12-11T13:55:00.559Z` has score 100, no runtime error/run warnings and no failed audits; [summary](evidence/L5.84-lighthouse-summary.json), [screenshot](evidence/L5.84-lighthouse-accessibility.png). No full suite, auth workaround or real message send was used for this fix.

## #06: Production SPA fallback failed under a hidden build parent

- **Phase / task:** Homework 3, L5.85 Render production preparation.
- **Tool:** Codex in the project workspace.
- **Prompt (opening sentence, verbatim):** "Thực hiện phần chuẩn bị production của L5.85 cho Render."
- **Failure observed:** The first implementation used `res.sendFile(resolve(distDir, 'index.html'))`. In the actual isolated production checkout under `.hw2-demo.local`, `/` returned 200 but `/community/appeal` returned JSON 500. A temporary fixture without a hidden parent had passed, so it had not covered this path-dependent regression.
- **Evidence captured BEFORE fixing:** [Actual npm-start/HTTP failure](evidence/L5.85-spa-before-fix.json), [original app source](evidence/L5.85-spa-before-fix.txt), then [focused regression red](evidence/L5.85-spa-red.txt): 1 failed / 7 passed, `expected 500 to be 200`, with the actual `send` NotFoundError stack. This is distinct from the planned initial missing-production-behavior red baseline.
- **Root cause:** An absolute sendFile path without a trusted root let Express/send's dotfile policy inspect the hidden ancestor and reject the otherwise public `index.html`. The generic error handler safely returned JSON 500, but SPA navigation failed.
- **Fix:** Send the fixed filename `index.html` with `{ root: resolve(distDir) }`, preserving default dotfile protection for requests. The fixture now includes `.release/dist` under its temporary root; no API/auth/bridge behavior was rewritten.
- **Verification:** 77 related tests across 8 files pass; lint/build exit 0. [Actual production smoke](evidence/L5.85-production-smoke.json) runs `npm start` in a copy without `.env`, serves root/deep link/assets/discovery/video correctly, preserves JSON API/401/404, and observes real Chrome API requests on the Node origin. MongoDB counts/endorsements stay unchanged. No hosting/deploy, valid authenticated write, full suite or >=20-message claim is made.
