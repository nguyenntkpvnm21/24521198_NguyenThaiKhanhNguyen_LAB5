import ReelCard from './ReelCard.jsx';
import styles from './Reels.module.css';

const TICKER_TEXT =
  'Sample data: fictional reels for a coursework demo. No real players or footage.';

export default function ReelsFeed({ reels, onEndorse }) {
  return (
    <section aria-labelledby="reels-heading">
      <h2 id="reels-heading">Evidence reels</h2>
      <p className={styles.ticker}>
        <span className={styles.tickerTrack}>
          <span className={styles.tickerItem}>{TICKER_TEXT}</span>
          <span className={styles.tickerItem} aria-hidden="true">
            {TICKER_TEXT}
          </span>
        </span>
      </p>
      {reels.length === 0 ? (
        <p>No reels to show.</p>
      ) : (
        <section className={styles.feed} aria-label="Reel feed" tabIndex={0}>
          {reels.map((reel) => (
        <ReelCard key={reel._id} reel={reel} onEndorse={onEndorse} />
          ))}
        </section>
      )}
    </section>
  );
}