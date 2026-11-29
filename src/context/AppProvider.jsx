import { useEffect, useReducer } from 'react';
import { AppDispatchContext, AppStateContext } from './appContexts.js';
import { appReducer, initialState } from './appReducer.js';

function createState(overrides) {
  return { ...initialState, ...overrides };
}

export default function AppProvider({ children, initialOverrides }) {
  const [state, dispatch] = useReducer(
    appReducer,
    initialOverrides,
    createState,
  );

  useEffect(() => {
    document.documentElement.dataset.theme = state.theme;
  }, [state.theme]);

  return (
    <AppStateContext.Provider value={state}>
      <AppDispatchContext.Provider value={dispatch}>
        {children}
      </AppDispatchContext.Provider>
    </AppStateContext.Provider>
  );
}