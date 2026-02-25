// Decision Volatility Accumulation (aka Tilt Build-up Index / TBI)
// Purpose: Detect compounding instability from clustered negative events.
// Note: Kept as a volatility accumulation signal (no psychology inference).

export function calculateTBI(events, tau = 60) {
  let tiltScore = 0;
  let tippingPointTimestamp = null;

  events.forEach((e) => {
    const decay = Math.exp(-e.deltaTime / tau);
    const contribution = e.negativeEvent * e.recoveryFailure * decay;
    tiltScore += contribution;

    if (!tippingPointTimestamp && tiltScore > 1) {
      tippingPointTimestamp = e.timestamp;
    }
  });

  return {
    tiltScore,
    riskLevel: tiltScore > 1 ? 'High volatility' : 'Stable',
    tippingPointTimestamp,
  };
}
