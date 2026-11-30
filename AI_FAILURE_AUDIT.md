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