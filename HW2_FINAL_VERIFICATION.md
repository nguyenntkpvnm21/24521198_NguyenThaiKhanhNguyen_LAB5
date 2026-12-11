# HW2 final verification and milestone closure — 2026-12-11

Verified against source at `329073e`, with the running frontend at `http://localhost:5173/`, backend on port 3001 and real MongoDB data. Browser: Google Chrome **158.0.8127.108**. The demo reel is `6b0c6bf4e13bdd6437cda036` (Sample reel 1); its telemetry/timeline remain explicitly simulated.

The verification run changed only evidence and documentation; no source, package, database fixture or audit change was needed. No sign-in workaround, mock or auth injection was attempted. The later milestone-closing request explicitly authorizes fast-forward publication of main and an annotated `lab5-hw2-done` tag after documentation/build checks. The milestone records the declared verification limits; it does not turn deferred checks into PASS. [Evidence/PDF inventory](HW2_EVIDENCE_INDEX.md) lists existing and missing artifacts. No new screenshots or PDF are produced in the closing task.

## Results

| Check | Result | Evidence |
| --- | --- | --- |
| Both real HW2 read APIs | **PASS**: GET `/api/v2/reels/:id/telemetry` and `/api/v2/reels/:id/timeline` return HTTP 200 for the sample MongoDB reel; simulated statistics 58/60/59/2 and WITHIN_HANDCAM/5000ms | [Actual HTTP/DTO outputs](evidence/L5.78-final-quota.json), [browser API results](evidence/L5.78-final-responsive-focus.json) |
| Shared quota, real HTTP | **PASS**: 50 telemetry + 50 timeline GETs received HTTP 200; request 101 received 429 | [All admissions and rejection](evidence/L5.78-final-quota.json), [actual Network pane](evidence/L5.78-final-quota-429-network.png), [actual response](evidence/L5.78-final-quota-429-response.png) |
| Retry information | **PASS**: `retryAfterMs: 54474`, `Retry-After: 55`, CORS exposes Retry-After | [Request 101 headers/body](evidence/L5.78-final-quota.json) |
| API-loaded HW2 panel at 375px | **PASS**: innerWidth/document scrollWidth/body scrollWidth all 375; no measured horizontal text/element overflow or clipped button labels | [375px image](evidence/L5.78-final-hw2-375.png), [measurements](evidence/L5.78-final-responsive-focus.json) |
| API-loaded HW2 panel at 320px | **PASS**: all three width measurements 320; no measured horizontal text/element overflow or clipped button labels | [320px image](evidence/L5.78-final-hw2-320.png), [measurements](evidence/L5.78-final-responsive-focus.json) |
| Normal-page keyboard focus | **PASS**: six real Tab presses follow the expected controls, each with visible focus | [Focus trace](evidence/L5.78-final-responsive-focus.json), [actual 320px focus image](evidence/L5.78-final-keyboard-focus-320.png) |
| Ordinary Chrome consent preview/Cancel/Confirm | **USER CONFIRMED**, as reported in the user's milestone-closing request; not agent-observed PASS | No screenshot or raw HTTP trace from that user run is present; exact request counts are not independently established |
| Real consent-dialog Escape/focus | **NOT VERIFIED / DEFERRED**: ready sign-in is required to reach the application's consent dialog in the controlled Chrome | Component Escape/cancel tests pass in the suite; they do not replace browser evidence |
| Lighthouse Accessibility, main page | **PASS: 100/100**, target >=95; Lighthouse 13.5.0, Navigation/Mobile/Accessibility only | [Actual DevTools image](evidence/L5.78-final-lighthouse-accessibility.png), [summary](evidence/L5.78-final-lighthouse-summary.json), [actual Lighthouse report](evidence/L5.78-final-lighthouse-report.json) |
| Entire test suite | **PASS: 457 tests / 51 files** | [Test output](evidence/L5.77-final-tests.txt) |
| Lint | **PASS**, exit 0; one existing render-counter warning in `AppProvider.test.jsx` | [Lint output](evidence/L5.77-final-lint.txt) |
| Production build | **PASS**, exit 0 | [Build output](evidence/L5.77-final-build.txt), [exit statuses](evidence/L5.77-final-checks.json) |
| Tracked-file secret scan | **PASS** after reviewing the environment-template placeholder; no unresolved credential candidates, no secret values emitted | [Scope, patterns and redacted findings](evidence/L5.77-final-secret-rule-scan.json) |
| Focused project-rule scan | **PASS** for the recorded frontend patterns | [Scan scope and results](evidence/L5.77-final-secret-rule-scan.json) |
| Native registration/discovery | **PASS**: five tools registered in flag-enabled Chrome; both HW2 read tools are read-only, draft is not read-only | [Actual five-tool pane](evidence/L5.78-native-five-tools.png), [native metadata](evidence/L5.78-native-cdp-reads.json) |
| Both native HW2 read executions | **PASS, raw CDP**: assistant-initiated `WebMCP.invokeTool`, matching native invocation/response events and HTTP 200 | [Raw native calls](evidence/L5.78-native-cdp-reads.json); Console/manual evidence is separate |
| Native signed-in draft Cancel/Confirm | **NOT VERIFIED / DEFERRED**, existing Google sign-in blocker retained | [Earlier actual native UNAUTHENTICATED invocation and limitations](evidence/L5.78-native-draft-demo.md) |

## Quota setup and method

The existing backend process and its real per-`createApp` limiter remained running. The verification made no protected endpoint calls for **61,000ms**, from `2026-12-11T12:20:07.302Z` to `12:21:08.315Z` (19:20:07–19:21:08, UTC+7). This exceeds the rolling 60,000ms window. No fake clock, quota reset, server replacement, forwarded IP header or client limiter was used. Browser protected reads were postponed until after this batch and expiry.

One hundred sequential Node `fetch` GETs alternated telemetry/timeline, followed by request 101 as a real Chrome navigation to `http://127.0.0.1:3001/api/v2/reels/6b0c6bf4e13bdd6437cda036/telemetry`. Both clients used the same loopback destination/IP family and shared the actual quota. All first 100 responses were HTTP 200 with simulated success data. The batch through the rejection took 6,037ms, within one rolling window.

Chrome's actual Network response for request 101 was HTTP 429:

```json
{
  "status": "error",
  "error": {
    "code": "RATE_LIMITED",
    "message": "Too many read requests",
    "retryAfterMs": 54474
  }
}
```

Headers included `Retry-After: 55` and `Access-Control-Expose-Headers: Retry-After`. The Network image also contains Chrome's unrelated `favicon.ico` GET 404; favicon is not a protected endpoint and is not counted among the 101 protected requests. Only read requests were sent; no endorse, chat, signature, seed or fixture operation was performed.

## Browser, layout and keyboard scope

The viewport checks used real Chrome with CDP device metrics at 375x850 and 320x850 CSS pixels, not a physical mobile device. The unchanged UI loaded the selected MongoDB reel through its existing tools/client and real API. Both GETs returned 200: scalar FPS 60, sampleCount 3, FPS statistics 58/60/59/2, and WITHIN_HANDCAM with delta 5000ms. Simulation labels and interpretation limits were visible in both images.

The images span the full requested viewport width and the HW2 panel's height. Measurements include document/body widths, every visible panel element and text range's horizontal bounds, and button scroll/client sizes. HW2 buttons measured 44px tall. The native select abbreviates its long option text; the complete selected reel ID is displayed in the wrapping paragraph below it.

Keyboard checks focused the reel selector and used actual CDP Enter/Tab input. Tab order was View telemetry -> Compare timeline -> Appeal title -> Appeal body -> Request local draft -> Sign in with Google. Every recorded target matched `:focus-visible` with a solid outline. The draft form was not submitted and the sign-in control was not activated.

The signed-out controlled page could not reach the real consent dialog. The agent therefore did not observe its dialog focus, Escape, Cancel/Confirm or native post-confirm staging. In the subsequent milestone-closing request, the user confirms consent preview/Cancel/Confirm on ordinary Chrome: this is recorded as **USER CONFIRMED**, with no attached screenshots or request trace and no claim of agent-observed zero/one-GET proof. Dialog focus/Escape and signed-in native drafting remain **NOT VERIFIED / DEFERRED**. No programmatic `showModal`, fabricated request, auth injection or direct tool callback was used to manufacture evidence. `ConsentDialog.test.jsx` exercises the cancel event in jsdom as part of the green suite; that is automated component coverage only. Google sign-in is not retried or repaired in the closing task.

## Native registration and execution provenance

The historical native run used actual Chrome 158.0.8127.108 at localhost:5173 with secureContext true and the WebMCP testing flag enabled through Chrome UI. Discovery showed exactly `searchEvidenceClips`, `sendSupportMessage`, `queryEvidenceTelemetry`, `compareBanTimeline` and `draftCommunityAppeal`.

Two assistant-initiated raw native CDP `WebMCP.invokeTool` executions are preserved in [the original log](evidence/L5.78-native-cdp-reads.json): telemetry invocation `006E28961120A5BCAFC33BDF1E462ED3` returned simulated 58/60/59/2 statistics; timeline invocation `9CABD3161FD590223DDE08C4A0DD6A2E` returned WITHIN_HANDCAM/5000ms. Matching `WebMCP.toolInvoked`/`toolResponded` events and HTTP 200 establish execution, beyond discovery alone.

The four separate Console `getTools`/`executeTool` calls and readable I/O screenshots are [manual-equivalent evidence](evidence/L5.78-native-devtools-manual.json). They do not establish use of a configured Chrome DevTools MCP server or another agent harness. The later native draft invocation returned UNAUTHENTICATED with zero telemetry GETs and no draft; native transport Completed is not successful staging. Ordinary Chrome user confirmation does not complete the native draft check.

## Lighthouse and tooling observations

The actual Chrome DevTools Lighthouse panel generated the saved report for `http://localhost:5173/` at `2026-12-11T12:33:29.074Z` (19:33:29, UTC+7). Settings were Navigation, Mobile and Accessibility only, with Clear storage disabled. The report records score 1, no runtime error, no run warnings and no failed scored audits. This is the default main-page state; it is separate from the API-populated narrow-panel measurements. Manual audit items remain manual; the automated score does not establish dialog behavior.

Earlier, a separately opened WebSocket DevTools frontend stalled at [Lighthouse warming up](evidence/L5.78-final-lighthouse-transport-warmup.png). An initial hidden-window mouse-input attempt also timed out: [saved transport diagnostic](evidence/L5.78-final-responsive-transport-attempt.json). These were verification-tooling attempts, not application failures or successful measurements. Only the agent-owned development Chrome was reopened as a visible browser with its integrated DevTools automatically open. Complete keyboard Enter events then activated the actual UI controls. The successful report, measurements and screenshots above were obtained afterwards without changing application code or retrying Google sign-in.

## Automated checks and secret-scan boundary

The suite, lint and initial build were each run once with `npm.cmd test`, `npm.cmd run lint`, and `npm.cmd run build`; all exited 0. The existing lint warning concerns the test-only `dispatchOnlyRenders` counter. No product correction or refactor followed. Build is repeated before documentation commits to satisfy the repository's build-per-commit rule; tests/lint are not repeated.

The scan enumerates current Git-tracked working-tree files via `git ls-files -z`, including staged evidence in the final scan. It checks private-key markers, common provider token formats, JWTs, literal credentials, credential URLs and sensitive filenames. It emits only file/line/type metadata. The credential-URL candidate at `.env.example:4` was confirmed to contain an angle-bracket password placeholder, with no credential value printed. Ignored `.env` contents and account tokens were not inspected. Binary images are counted but not decoded; Git history is outside this requested scope. This is a pattern-based plaintext check, not a guarantee about all possible secret formats.

The project-rule scan covers the recorded production frontend JS/JSX patterns, excluding tests; Mongoose backend query sorting is outside the frontend mutating-array check. Results do not imply an exhaustive static or security audit.

## Milestone closure and deferred verification

- Ordinary Chrome consent preview/Cancel/Confirm is **USER CONFIRMED**, with missing screenshots/independent HTTP-count evidence listed in the inventory. This is distinct from automated component coverage and agent-observed browser evidence.
- Real consent-dialog focus/Escape and signed-in native draft remain **NOT VERIFIED / DEFERRED**. No Google login repair or retry is authorized in this closeout.
- Broader browser demonstrations of insufficient samples and session/abort cancellation remain **NOT VERIFIED / DEFERRED**; passing automated tests do not supply those screenshots.
- L5.77 automated checks and L5.79 evidence/limitations recording are complete. L5.80 delivery review is closed as the user-authorized HW2 milestone with these limits explicitly retained. L5.78's deferred slices stay unchecked. The tag name identifies this milestone, not universal verification success.

Application source, dependencies and data are unchanged. The closing report/inventory and WBS use separate `docs:` commits, each preceded by a successful build. The already-passing suite/lint are not rerun. Git publication follows the documentation commits: fetch/check the remote, require fast-forward main, then create an annotated `lab5-hw2-done` tag referencing this report and its limits. An existing tag must not be moved or replaced. Actual remote/tag results are verified through Git and reported to the user; no publication success is assumed in advance. No HW3 work or PDF generation is part of this milestone.
