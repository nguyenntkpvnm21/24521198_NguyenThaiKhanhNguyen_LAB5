import { paginate } from '../utils/paginate.js';
import EvidenceCard from './EvidenceCard.jsx';
import styles from './EvidenceGrid.module.css';

export default function EvidenceGrid({
  clips,
  page,
  pageSize = 6,
  onPageChange = () => {},
}) {
  // Pure derivation in the render pass: no effects, no sliced-array state.
  const { totalPages, page: safePage, visibleItems } = paginate(clips, page, pageSize);

  return (
    <section className={styles.evidence} aria-labelledby="evidence-heading">
      <h2 id="evidence-heading">Evidence clips</h2>
      {visibleItems.length === 0 ? (
        <p>No clips to show.</p>
      ) : (
        <ul className={styles.grid}>
          {visibleItems.map((clip) => (
            <li key={clip._id}>
              <EvidenceCard clip={clip} />
            </li>
          ))}
        </ul>
      )}
      <nav className={styles.pager} aria-label="Evidence pages">
        <button
          type="button"
          className={styles.pagerButton}
          disabled={safePage <= 1}
          onClick={() => onPageChange(safePage - 1)}
        >
          Previous page
        </button>
        <p>{`Page ${safePage} of ${totalPages}`}</p>
        <button
          type="button"
          className={styles.pagerButton}
          disabled={safePage >= totalPages}
          onClick={() => onPageChange(safePage + 1)}
        >
          Next page
        </button>
      </nav>
    </section>
  );
}