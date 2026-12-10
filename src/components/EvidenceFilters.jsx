import { getFilterOptions } from '../lib/filterClips.js';
import styles from './EvidenceFilters.module.css';

function FilterGroup({ label, options, value, onChange }) {
  return (
    <fieldset className={styles.group}>
      <legend className={styles.legend}>{label}</legend>
      <ul className={styles.options}>
        {['', ...options].map((option) => (
          <li key={option || 'all'}>
            <button
              type="button"
              className={styles.option}
              aria-pressed={value === option}
              onClick={() => onChange(option)}
            >
              {option || 'All'}
            </button>
          </li>
        ))}
      </ul>
    </fieldset>
  );
}

export default function EvidenceFilters({
  clips,
  tag,
  stage,
  onTagChange,
  onStageChange,
}) {
  return (
    <section className={styles.filters} aria-label="Evidence filters">
      <FilterGroup
        label="Tag"
        options={getFilterOptions(clips, 'tag')}
        value={tag}
        onChange={onTagChange}
      />
      <FilterGroup
        label="Stage"
        options={getFilterOptions(clips, 'stage')}
        value={stage}
        onChange={onStageChange}
      />
    </section>
  );
}
