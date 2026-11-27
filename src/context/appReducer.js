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
    default:
      return state;
  }
}