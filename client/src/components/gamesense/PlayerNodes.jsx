import React from 'react';
import { Link } from 'react-router-dom';

import { volatilityStateFromTbi } from '../../utils/metricTransforms';

export default function PlayerNodes({ players = [], metricsByPlayerId = {}, onSelectPlayer }) {
  const teams = players.reduce((acc, p) => {
    acc[p.team] = acc[p.team] || [];
    acc[p.team].push(p);
    return acc;
  }, {});

  return (
    <div className="gs-teams">
      {Object.entries(teams).map(([teamName, teamPlayers]) => (
        <div key={teamName} className="gs-team">
          <div className="gs-teamName">{teamName}</div>
          <div className="gs-nodeGrid">
            {teamPlayers.map((p) => {
              const tbi = metricsByPlayerId[p.id]?.tbi?.tiltScore ?? 0;
              const state = volatilityStateFromTbi(tbi);

              return (
                <div
                  key={p.id}
                  className="gs-node"
                  role="button"
                  tabIndex={0}
                  onClick={() => onSelectPlayer?.(p.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') onSelectPlayer?.(p.id);
                  }}
                  style={{
                    borderColor: state.color,
                  }}
                >
                  <span
                    className="gs-nodePulse"
                    style={{
                      background: state.color,
                      animationDuration: `${state.pulseMs}ms`,
                    }}
                  />
                  <span className="gs-nodeCore" style={{ background: state.color }} />

                  <span className="gs-nodeLabel">{p.nickname}</span>
                  <span className="gs-nodeSubLabel">{state.label}</span>

                  <span className="gs-nodeLinks">
                    <Link to={`/player/${p.id}`} className="gs-nodeLink" onClick={(e) => e.stopPropagation()}>
                      Open
                    </Link>
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
