// Decision Consistency Ratio (DCR)
// Purpose: Measure adherence to the pre-defined plan.

export function calculateDCR(decisions) {
  const aligned = decisions.filter((d) => d.alignedWithPlan).length;

  return {
    consistencyRatio: decisions.length ? aligned / decisions.length : 0,
    abandonmentTimestamp:
      decisions.length && aligned / decisions.length < 0.5
        ? decisions.find((d) => !d.alignedWithPlan)?.timestamp
        : null,
  };
}
