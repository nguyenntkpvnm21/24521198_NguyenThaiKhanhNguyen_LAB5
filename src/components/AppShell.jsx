import styles from '../App.module.css';
import { useAppState } from '../context/appContexts.js';
import { SAMPLE_DATA_NOTICE } from '../data/evidenceClips.js';
import EvidenceDashboard from './EvidenceDashboard.jsx';
import { SAMPLE_REELS } from '../data/sampleReels.js';
import ReelsFeed from './ReelsFeed.jsx';
import ThemeToggle from './ThemeToggle.jsx';

export default function AppShell() {
  const { theme } = useAppState();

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
      <ReelsFeed reels={SAMPLE_REELS} />
    </main>
  );
}