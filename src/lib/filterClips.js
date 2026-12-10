export function filterClips(clips, { tag = '', stage = '' } = {}) {
  return clips.filter(
    (clip) => (!tag || clip.tag === tag) && (!stage || clip.stage === stage),
  );
}

export function getFilterOptions(clips, key) {
  return [...new Set(clips.map((clip) => clip[key]).filter(Boolean))].toSorted();
}
