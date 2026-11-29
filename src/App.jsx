import AppShell from './components/AppShell.jsx';
import AppProvider from './context/AppProvider.jsx';
import { EVIDENCE_CLIPS } from './data/evidenceClips.js';

const INITIAL_OVERRIDES = { evidenceList: EVIDENCE_CLIPS };

export default function App() {
  return (
    <AppProvider initialOverrides={INITIAL_OVERRIDES}>
      <AppShell />
    </AppProvider>
  );
}