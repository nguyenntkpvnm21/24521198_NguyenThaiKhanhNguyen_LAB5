import { memo } from 'react';
import { useAppDispatch } from '../context/appContexts.js';

function ThemeToggle({ theme }) {
  const dispatch = useAppDispatch();
  return (
    <button
      type="button"
      aria-pressed={theme === 'light'}
      onClick={() => dispatch({ type: 'TOGGLE_THEME' })}
    >
      Light theme
    </button>
  );
}

export default memo(ThemeToggle);