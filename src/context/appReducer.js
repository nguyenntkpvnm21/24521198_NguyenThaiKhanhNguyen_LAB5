export const initialState = Object.freeze({
  theme: 'dark',
  activeTab: 'reels',
  evidenceList: [],
  filterTag: '',
  currentPage: 1,
  pageSize: 6,
});

export function appReducer(state, action) {
  switch (action.type) {
    case 'TOGGLE_THEME':
      return { ...state, theme: state.theme === 'dark' ? 'light' : 'dark' };
    case 'SET_TAB':
      return { ...state, activeTab: action.payload };
    case 'SET_PAGE':
      return {
        ...state,
        currentPage: Math.max(1, Math.trunc(Number(action.payload)) || 1),
      }
    case 'SET_EVIDENCE':
      return { ...state, evidenceList: action.payload, currentPage: 1 }
    case 'SET_FILTER_TAG':
      return { ...state, filterTag: action.payload, currentPage: 1 }
    default:
      return state;
  }
}