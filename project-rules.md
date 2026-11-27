# Project Rules (Lab 5)

## Stack
- React 19 + Vite + JavaScript (no TypeScript, no Tailwind). Tests: Vitest + Testing Library (jsdom).
- State: pure `useReducer` with split contexts. Server: Express 5 + Mongoose 8 (ESM).
- Add a package only when a task needs it. Keep `mongoose@8`; add `react-router@7` only if routing is needed.

## State and rendering
- `appReducer(state, action)` is pure: no fetch, timers, DOM access, `Date.now()` or `Math.random()`.
- Two contexts: `AppStateContext` (read-only state) and `AppDispatchContext` (dispatch only).
- Derived values (filter, page slice, badge state) are computed during render. No `useEffect` + `setState` for derived data.
- `useEffect` only synchronizes external systems (fetch, observer, socket, DOM attribute, WebMCP registration) and always returns a cleanup.
- List keys are stable `_id` values, never the array index.

## Forbidden
- Class components, `ReactDOM.render`, `defaultProps`, `window.alert`.
- `<div>` in JSX (use main/section/article/header/nav/ul/li/dl/figure/form), `innerHTML`, `dangerouslySetInnerHTML`, inline `style={{}}`.
- `.sort(` (use `.toSorted()`), `key={index}`, in-place state mutation.
- `http://` in `src/` (use `VITE_*` variables or `window.location.protocol`), hex colors outside `:root` of `index.css`.
- Dead or legacy packages: react-ticker, @material-ui/core, styled-components, phosphor-react, Firebase v8 namespaced API.
- Mongoose callbacks, `useNewUrlParser`, `useUnifiedTopology`, read-modify-write counters (use `$inc`).

## Accessibility and CSS
- One `<h1>` per page, one `<main>` landmark, no skipped heading levels.
- Every `<button>` has `type="button"` (except real submit buttons); icon-only buttons have `aria-label`.
- Touch targets at least 2.75rem, visible `:focus-visible`, respect `prefers-reduced-motion`.
- CSS Modules + CSS custom properties, mobile-first, checked at 375px and 320px with no horizontal scroll.

## Real-time and agent rules
- One Pusher connection per room hook. Effect dependencies are `[roomId, dispatch]` only. Cleanup calls `unbind_all()`, `unsubscribe()` and `disconnect()`.
- Secrets live only in `.env` / `process.env`. Only `VITE_PUSHER_KEY`, `VITE_PUSHER_CLUSTER` and the public Firebase web config reach the client. Never commit `.env` or a service-account file.
- WebMCP goes through one adapter (`src/agent/webmcp.js`). Read-only tools set `readOnlyHint`. Mutating tools ask the user for confirmation before any network call. Tools are removed when the component unmounts.

## Sample data
- All telemetry and evidence data is fictional sample data and is labeled as such in the UI.
- No claims about real people. A real-world fact is used only with a cited source.

## Git workflow
- Strict 4-stage loop: Contract -> Fail Test -> Implement -> Refactor.
- Atomic Conventional Commits; never mix CSS with JSX/JS in one commit; a CSS Module commit comes before the JSX that imports it.
- Every commit builds. No rebase/reset/amend/force-push; fix forward.
- WBS updates (`TASK_DECOMPOSITION.md`) use their own `docs:` commit.
- Never prompt AI with more than 1 sub-task at a time.
- Only log real, evidenced failures in `AI_FAILURE_AUDIT.md` (capture evidence BEFORE fixing).