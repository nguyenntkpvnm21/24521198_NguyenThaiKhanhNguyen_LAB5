export function getFpsStatus(fps) {
  if (!Number.isFinite(fps)) return 'DESYNC';
  if (fps >= 59.4) return 'NOMINAL';
  if (fps >= 55) return 'MARGINAL';
  return 'DESYNC';
}
