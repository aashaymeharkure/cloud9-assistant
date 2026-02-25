// Insight generation rules:
// - Insights must cite metrics
// - Must be player-specific (player passed via context)
// - Must be actionable

export function generateInsight(metrics, context = {}) {
  const playerLabel = context.playerNickname || context.playerId || 'Player';

  if (metrics.tbi > 1 && metrics.dqi < 0) {
    return {
      insight: `${playerLabel}: decision quality collapsed following a volatility spike`,
      triggeredBy: ['TBI', 'DQI'],
      evidence: 'Low-EV decisions clustered within short recovery windows',
      recommendation: 'Delay contests and stabilize economy for 40 seconds',
    };
  }

  if (metrics.sfi > 1) {
    return {
      insight: `${playerLabel}: strategy failed via single-point assumptions`,
      triggeredBy: ['SFI'],
      evidence: 'One assumption carried outsized cascade impact in the fragility model',
      recommendation: 'Add a second, low-commitment fallback route to remove single-point failure',
    };
  }

  if (metrics.dcr < 0.5) {
    return {
      insight: `${playerLabel}: plan adherence broke during a pressure window`,
      triggeredBy: ['DCR'],
      evidence: 'Decision sequence diverged from the intended macro plan',
      recommendation: 'Re-anchor to the first objective timing; avoid unscheduled contests for one cycle',
    };
  }

  return null;
}
