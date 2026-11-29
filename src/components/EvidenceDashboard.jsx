import { useAppDispatch, useAppState } from '../context/appContexts.js';
import EvidenceGrid from './EvidenceGrid.jsx';

export default function EvidenceDashboard() {
  const { evidenceList, filterTag, currentPage, pageSize } = useAppState();
  const dispatch = useAppDispatch();

  const clips = filterTag
    ? evidenceList.filter((clip) => clip.tag === filterTag)
    : evidenceList;

  return (
    <EvidenceGrid
      clips={clips}
      page={currentPage}
      pageSize={pageSize}
      onPageChange={(page) => dispatch({ type: 'SET_PAGE', payload: page })}
    />
  );
}