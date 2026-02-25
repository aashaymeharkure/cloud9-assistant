// Strategy Fragility Index (SFI++)
// Purpose: Measure how easily a strategy collapses once assumptions fail.

export function calculateSFI(assumptions) {
  let fragilityScore = 0;
  const singlePointFailures = [];

  assumptions.forEach((a) => {
    const impact = a.assumptionWeight * a.failureProbability * a.cascadeFactor;
    fragilityScore += impact;

    if (impact > 0.4) {
      singlePointFailures.push(a.name);
    }
  });

  return {
    fragilityScore,
    singlePointFailures,
    coachRecommendation:
      fragilityScore > 1
        ? 'Reduce reliance on single-point assumptions'
        : 'Strategy resilient under current conditions',
  };
}
