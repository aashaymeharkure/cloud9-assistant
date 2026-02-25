import React, { useMemo, useState } from 'react';

const DEFAULT_EXPLANATIONS = {
  trigger: 'Negative event occurred (observable). This is the starting condition for volatility accumulation.',
  volatility: 'Volatility accumulation grew because recovery windows were short and failures clustered.',
  risk: 'Risk discipline broke when risk penalty outweighed expected value (DQI < 0).',
  strategy: 'The plan became fragile because multiple assumptions shared a cascade path (SFI++ high).',
};

export default function CascadeView({ snapshot }) {
  const [selected, setSelected] = useState('trigger');

  const nodes = useMemo(() => {
    const dqiNegative = snapshot?.dqiScore < 0;
    const highVol = snapshot?.tiltScore > 1;
    const fragile = snapshot?.fragilityScore > 1;

    return [
      { key: 'trigger', label: 'Trigger', active: true },
      { key: 'volatility', label: 'Volatility', active: highVol },
      { key: 'risk', label: 'Risk breach', active: dqiNegative },
      { key: 'strategy', label: 'Strategy failure', active: fragile },
    ];
  }, [snapshot]);

  return (
    <div className="gs-cascade">
      <div className="gs-cascadeNodes">
        {nodes.map((n, idx) => (
          <React.Fragment key={n.key}>
            <button
              className={`gs-cascadeNode ${selected === n.key ? 'is-selected' : ''} ${n.active ? 'is-active' : ''}`}
              onClick={() => setSelected(n.key)}
            >
              {n.label}
            </button>
            {idx !== nodes.length - 1 && <div className="gs-cascadeArrow">→</div>}
          </React.Fragment>
        ))}
      </div>
      <div className="gs-cascadeExplain">{DEFAULT_EXPLANATIONS[selected]}</div>
    </div>
  );
}
