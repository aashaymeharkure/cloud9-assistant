export function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

// DQI is naturally centered around 0. This maps it into a 0..1 band for aggregation.
export function normalizeDqiScore(dqiScore) {
  // Assumption: practical range around [-1, 1] for our reward/penalty scales.
  return clamp((clamp(dqiScore, -1, 1) + 1) / 2, 0, 1);
}

export function pressureStateFromValue(pressure) {
  if (pressure >= 0.75) return { label: 'High', color: '#ff4d4d' };
  if (pressure >= 0.45) return { label: 'Rising', color: '#ffcc00' };
  return { label: 'Low', color: '#00faa0' };
}

export function volatilityStateFromTbi(tiltScore) {
  if (tiltScore > 1) return { label: 'High volatility', color: '#ff4d4d', pulseMs: 650 };
  if (tiltScore > 0.65) return { label: 'Wobbling', color: '#ffcc00', pulseMs: 1100 };
  return { label: 'Stable', color: '#00faa0', pulseMs: 1600 };
}

export function stabilityTierColor(tier) {
  if (tier === 'Stable') return '#00faa0';
  if (tier === 'Strained') return '#ffcc00';
  return '#ff4d4d';
}
