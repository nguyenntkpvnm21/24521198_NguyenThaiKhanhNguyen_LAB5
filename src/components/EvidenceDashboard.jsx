import { useAppDispatch, useAppState } from '../context/appContexts.js';
import { filterClips } from '../lib/filterClips.js';
import EvidenceFilters from './EvidenceFilters.jsx';
import EvidenceGrid from './EvidenceGrid.jsx';

export default function EvidenceDashboard() {
  const { evidenceList, filterTag, filterStage, currentPage, pageSize } =
    useAppState();
  const dispatch = useAppDispatch();

  const clips = filterClips(evidenceList, {
    tag: filterTag,
    stage: filterStage,
  });

  return (
    <>
      <EvidenceFilters
        clips={evidenceList}
        tag={filterTag}
        stage={filterStage}
        onTagChange={(tag) => dispatch({ type: 'SET_FILTER_TAG', payload: tag })}
        onStageChange={(stage) =>
          dispatch({ type: 'SET_FILTER_STAGE', payload: stage })
        }
      />
      <EvidenceGrid
        clips={clips}
        page={currentPage}
        pageSize={pageSize}
        onPageChange={(page) => dispatch({ type: 'SET_PAGE', payload: page })}
      />
    </>
  );
}
