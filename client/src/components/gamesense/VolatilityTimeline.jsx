import React, { useMemo } from 'react';

export default function VolatilityTimeline({ events = [], tau = 60, tippingPointTimestamp }) {
  const series = useMemo(() => {
    const sorted = [...events].sort((a, b) => a.timestamp - b.timestamp);
    let score = 0;

    return sorted.map((e) => {
      const decay = Math.exp(-e.deltaTime / tau);
      const contribution = e.negativeEvent * e.recoveryFailure * decay;
      score += contribution;
      return { t: e.timestamp, score };
    });
  }, [events, tau]);

  const w = 320;
  const h = 70;
  const pad = 6;

  const { points, tipX } = useMemo(() => {
    if (!series.length) return { points: '', tipX: null };

    const minT = Math.min(...series.map((p) => p.t));
    const maxT = Math.max(...series.map((p) => p.t));
    const maxS = Math.max(1, ...series.map((p) => p.score));

    const x = (t) => {
      if (maxT === minT) return w / 2;
      return pad + ((t - minT) / (maxT - minT)) * (w - pad * 2);
    };

    const y = (s) => {
      // 0 at bottom, maxS at top
      const yy = h - pad - (s / maxS) * (h - pad * 2);
      return Math.max(pad, Math.min(h - pad, yy));
    };

    const pts = series.map((p) => `${x(p.t).toFixed(1)},${y(p.score).toFixed(1)}`).join(' ');

    const tip = tippingPointTimestamp != null ? x(tippingPointTimestamp) : null;

    return { points: pts, tipX: tip };
  }, [series, tippingPointTimestamp]);

  if (!series.length) {
    return <div className="gs-muted">No volatility events recorded.</div>;
  }

  return (
    <div>
      <svg width={w} height={h} className="gs-timeline">
        <polyline fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="2" points={points} />
        {tipX != null && (
          <line x1={tipX} y1={0} x2={tipX} y2={h} stroke="rgba(255, 77, 77, 0.7)" strokeWidth="2" />
        )}
      </svg>
      {tippingPointTimestamp != null ? (
        <div className="gs-timelineHint">
          Tipping point detected at t={tippingPointTimestamp}s (volatility accumulation &gt; 1).
        </div>
      ) : (
        <div className="gs-timelineHint">No tipping point detected (accumulation stayed below threshold).</div>
      )}
    </div>
  );
}
