const MAX_RESULTS = 10;

export function createSearchEvidenceClipsTool(getClips) {
  return {
    name: 'searchEvidenceClips',
    description:
      'Search the fictional sample evidence clips by title text and/or tag. Returns at most 10 clips.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Text to look for in the clip title.' },
        tag: { type: 'string', description: 'Exact clip tag, for example player-a.' },
      },
    },
    annotations: { readOnlyHint: true },
    async execute(input) {
      const { query = '', tag = '' } = input ?? {};
      if (typeof query !== 'string' || typeof tag !== 'string') {
        throw new Error('query and tag must be strings');
      }
      const wantedText = query.trim().toLowerCase();
      const wantedTag = tag.trim().toLowerCase();
      const clips = getClips()
        .filter(
          (clip) =>
            (!wantedText || clip.title.toLowerCase().includes(wantedText)) &&
            (!wantedTag || clip.tag.toLowerCase() === wantedTag),
        )
        .slice(0, MAX_RESULTS)
        .map(({ _id, title, tag: clipTag, stage }) => ({ _id, title, tag: clipTag, stage }));
      return { clips };
    },
  };
}