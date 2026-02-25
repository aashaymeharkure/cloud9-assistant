// GameSense Stability Indicator (GSI)
// Aggregates core deterministic metrics into a single stability score.

export function calculateGSI({ dqi, sfi, rdm, tbi, dcr }) {
  const safeSfi = Math.max(0.0001, sfi);
  const safeTbi = Math.max(0.0001, tbi);

  const score =
    0.3 * dqi +
    0.2 * (1 / safeSfi) +
    0.2 * rdm +
    0.2 * (1 / safeTbi) +
    0.1 * dcr;

  return {
    gameSenseScore: Math.min(100, Math.max(0, score * 100)),
    tier: score > 0.7 ? 'Stable' : score > 0.4 ? 'Strained' : 'Collapsing',
    confidenceInterval: '±8%',
  };
}
