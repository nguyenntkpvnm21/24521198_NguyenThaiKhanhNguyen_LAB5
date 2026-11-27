# Work Breakdown Structure (Lab 5)

## Phase 0B: Project foundation
- [x] L5.1: Scaffold Vite + React 19 project with Vitest and oxlint
- [x] L5.2: Project rules (docs)
- [x] L5.3: WBS and AI failure audit template (docs)
- [x] L5.4: Design tokens and reset (CSS only)
- [x] L5.5: Import global styles in main.jsx
- [x] L5.6: Create the GitHub remote and push

## Exercise 0.1: Pure reducer and split context
- [ ] L5.7: Contract for appReducer and the two contexts
- [ ] L5.8: Fail tests for appReducer
- [ ] L5.9: appReducer and AppProvider
- [ ] L5.10: Fail test for the theme toggle and theme sync
- [ ] L5.11: ThemeToggle and dataset.theme effect

## Exercise 0.2: Derived pagination and responsive layout
- [ ] L5.12: Fail tests for EvidenceGrid pagination
- [ ] L5.13: EvidenceGrid with derived totalPages and visibleItems
- [ ] L5.14: Responsive layout with 100dvh and @container (CSS only)

## Sprint 1: Dashboard shell
- [ ] L5.15: Wire AppProvider and EvidenceGrid into the shell
- [ ] L5.16: Verification (Profiler, lint, build) and tag lab5-sprint1-done

* Tasks for later blocks (Exercises 1.x, 2.x, 3.x, Sprints 2-3, Homeworks) are added at the start of each block.
* RULE: Never prompt AI with more than 1 sub-task at a time.
* RULE: A task is ticked in the next docs commit after it is finished.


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