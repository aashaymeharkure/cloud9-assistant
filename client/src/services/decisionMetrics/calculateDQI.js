// Decision Quality Index (DQI)
// Purpose: Evaluate whether a decision was mathematically sound given game context and pressure.
// Deterministic + auditable.

export function calculateDQI({
  probabilityOfSuccess,
  reward,
  volatility,
  fragility,
  pressure,
}) {
  const expectedValue = probabilityOfSuccess * reward;
  const riskPenalty = volatility * fragility * pressure;
  const dqiScore = expectedValue - riskPenalty;

  return {
    dqiScore,
    interpretation:
      dqiScore > 0
        ? 'Mathematically favorable under pressure'
        : 'High-risk decision amplified by pressure',
    supportingData: {
      expectedValue,
      riskPenalty,
    },
  };
}
