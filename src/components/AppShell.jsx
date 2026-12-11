import styles from '../App.module.css';
import { useAppState } from '../context/appContexts.js';
import { SAMPLE_DATA_NOTICE } from '../data/evidenceClips.js';
import useAgentTools from '../hooks/useAgentTools.js';
import ConsentDialog from './ConsentDialog.jsx';
import AppealDraft from './AppealDraft.jsx';
import EvidenceDashboard from './EvidenceDashboard.jsx';
import ReelsSection from './ReelsSection.jsx';
import ThemeToggle from './ThemeToggle.jsx';
import ChatRoom from './ChatRoom.jsx';

export default function AppShell() {
  const { theme } = useAppState();
  const { consentRequest, answerConsent, appealDraft, draftError, executeHw2Tool } = useAgentTools();

  return (
    <main className={styles.shell}>
      <header className={styles.header}>
        <h1 className={styles.title}>Evidence dashboard (sample data)</h1>
        <ThemeToggle theme={theme} />
      </header>
      <p role="note" className={styles.notice}>
        {SAMPLE_DATA_NOTICE}
      </p>
      <EvidenceDashboard />
      <ReelsSection executeHw2Tool={executeHw2Tool} />
      <ChatRoom />
      {draftError && (
        <p role="alert">
          {draftError.message}
          {draftError.retryAfterMs ? ` Try again after ${Math.ceil(draftError.retryAfterMs / 1000)} seconds.` : ''}
        </p>
      )}
      <AppealDraft draft={appealDraft} />
      <ConsentDialog request={consentRequest} onAnswer={answerConsent} />
    </main>
  );
}
