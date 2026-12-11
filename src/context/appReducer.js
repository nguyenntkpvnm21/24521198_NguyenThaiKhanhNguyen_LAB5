import { SIMULATION_LABEL } from '../lib/draftContract.js';

export const initialState = Object.freeze({
  theme: 'dark',
  activeTab: 'reels',
  evidenceList: [],
  filterTag: '',
  filterStage: '',
  currentPage: 1,
  pageSize: 6,
  activeRoom: 'evidence-discussion',
  messages: [],
  appealDraft: null,
});

export function appReducer(state, action) {
  switch (action.type) {
    case 'STAGE_APPEAL_DRAFT': {
      const { reelId, title, body, ownerUid } = action.payload;
      return { ...state, appealDraft: {
        reelId, title, body, simulated: true, simulationLabel: SIMULATION_LABEL, ownerUid,
      } };
    }
    case 'CLEAR_APPEAL_DRAFT':
      return { ...state, appealDraft: null };
    case 'TOGGLE_THEME':
      return { ...state, theme: state.theme === 'dark' ? 'light' : 'dark' };
    case 'SET_TAB':
      return { ...state, activeTab: action.payload };
    case 'SET_PAGE':
      return {
        ...state,
        currentPage: Math.max(1, Math.trunc(Number(action.payload)) || 1),
      };
    case 'SET_EVIDENCE':
      return { ...state, evidenceList: action.payload, currentPage: 1 };
    case 'SET_FILTER_TAG':
      return { ...state, filterTag: action.payload, currentPage: 1 };
    case 'SET_FILTER_STAGE':
      return { ...state, filterStage: action.payload, currentPage: 1 };
    case 'SET_ROOM':
      return { ...state, activeRoom: action.payload, messages: [] };
    case 'ADD_MESSAGE':
      if (state.messages.some((m) => m._id === action.payload._id)) return state;
      return { ...state, messages: [...state.messages, action.payload] };
    case 'SET_MESSAGES': {
      // Keep live messages that arrived before the history response
      const loaded = new Set(action.payload.map((m) => m._id));
      const live = state.messages.filter((m) => !loaded.has(m._id));
      return { ...state, messages: [...action.payload, ...live] };
    }
    default:
      return state;
  }
}
