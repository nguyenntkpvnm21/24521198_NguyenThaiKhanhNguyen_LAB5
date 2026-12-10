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
