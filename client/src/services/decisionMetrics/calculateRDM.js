// Risk Discipline Metric (RDM)
// Purpose: Quantify how often risk taken was mathematically justified (EV > cost).

export function calculateRDM(decisions) {
  const safeRisk = decisions.filter((d) => d.expectedValue > d.riskCost).length;

  return {
    rdmScore: decisions.length ? safeRisk / decisions.length : 0,
    disciplineTier:
      decisions.length && safeRisk / decisions.length > 0.7
        ? 'Disciplined'
        : 'Pressure-reactive risk profile',
  };
}
