import React from 'react';
import { stabilityTierColor } from '../../utils/metricTransforms';

export default function StabilityIndicator({ tier, confidence }) {
  const color = stabilityTierColor(tier);

  return (
    <div className="gs-stability" style={{ borderColor: color }}>
      <div className="gs-stabilityLabel">GameSense Stability</div>
      <div className="gs-stabilityTier" style={{ color }}>
        {tier}
      </div>
      <div className="gs-stabilityConfidence">Confidence: {confidence}</div>
    </div>
  );
}
