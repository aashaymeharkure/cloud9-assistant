import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import { getMatches, getMatch } from '../services/api';
import { calculateDQI } from '../services/decisionMetrics/calculateDQI';
import { calculateTBI } from '../services/decisionMetrics/calculateTBI';
import { calculateSFI } from '../services/decisionMetrics/calculateSFI';
import { calculateRDM } from '../services/decisionMetrics/calculateRDM';
import { calculateDCR } from '../services/decisionMetrics/calculateDCR';
import { calculateGSI } from '../services/GameSenseScore';

import StabilityIndicator from '../components/gamesense/StabilityIndicator';
import PlayerNodes from '../components/gamesense/PlayerNodes';
import DecisionVolatilityExplorer from '../components/gamesense/DecisionVolatilityExplorer';

import {
  normalizeDqiScore,
  pressureStateFromValue,
  clamp,
} from '../utils/metricTransforms';

function computePlayerMetrics(player, telemetry) {
  const decisions = telemetry?.decisions || [];
  const events = telemetry?.events || [];
  const assumptions = telemetry?.assumptions || [];

  const lastDecision = decisions[decisions.length - 1];
  const dqiRes = lastDecision
    ? calculateDQI({
        probabilityOfSuccess: lastDecision.probabilityOfSuccess,
        reward: lastDecision.reward,
        volatility: lastDecision.volatility,
        fragility: lastDecision.fragility,
        pressure: lastDecision.pressure,
      })
    : { dqiScore: 0, supportingData: { expectedValue: 0, riskPenalty: 0 } };

  const decisionsForRdm = decisions.map((d) => ({
    expectedValue: d.probabilityOfSuccess * d.reward,
    riskCost: d.riskCost,
    alignedWithPlan: d.alignedWithPlan,
    timestamp: d.timestamp,
  }));

  const tbiRes = calculateTBI(events);
  const sfiRes = calculateSFI(assumptions);
  const rdmRes = calculateRDM(decisionsForRdm);
  const dcrRes = calculateDCR(decisionsForRdm);

  // Pass normalized DQI; keep raw SFI/TBI (they are designed to cross 1 at "unsafe").
  const gsiRes = calculateGSI({
    dqi: normalizeDqiScore(dqiRes.dqiScore),
    sfi: Math.max(0.0001, sfiRes.fragilityScore),
    rdm: rdmRes.rdmScore,
    tbi: Math.max(0.0001, tbiRes.tiltScore),
    dcr: dcrRes.consistencyRatio,
  });

  return {
    player,
    telemetry,
    lastDecision,
    dqi: dqiRes,
    tbi: tbiRes,
    sfi: sfiRes,
    rdm: rdmRes,
    dcr: dcrRes,
    gsi: gsiRes,
  };
}

export default function Dashboard() {
  const [matchId, setMatchId] = useState(null);
  const [match, setMatch] = useState(null);
  const [selectedPlayerId, setSelectedPlayerId] = useState(null);

  useEffect(() => {
    (async () => {
      const { matches } = await getMatches();
      const first = matches?.[0];
      if (!first) return;

      setMatchId(first.id);
      const full = await getMatch(first.id);
      setMatch(full.match);
    })().catch((e) => console.error(e));
  }, []);

  const metricsByPlayerId = useMemo(() => {
    if (!match) return {};

    const out = {};
    for (const p of match.players || []) {
      const telemetry = match.playerTelemetry?.[p.id] || { decisions: [], events: [], assumptions: [] };
      out[p.id] = computePlayerMetrics(p, telemetry);
    }
    return out;
  }, [match]);

  const matchStability = useMemo(() => {
    const rows = Object.values(metricsByPlayerId);
    if (!rows.length) return { tier: 'Stable', confidenceInterval: '±8%' };

    const avg = rows.reduce((acc, r) => acc + (r.gsi.gameSenseScore || 0), 0) / rows.length;

    const tier = avg > 70 ? 'Stable' : avg > 40 ? 'Strained' : 'Collapsing';

    return {
      tier,
      confidenceInterval: '±8%',
      // keep numeric internal; do NOT display on dashboard per UX rules
      _score: clamp(avg, 0, 100),
    };
  }, [metricsByPlayerId]);

  const pressureState = useMemo(() => {
    const rows = Object.values(metricsByPlayerId);
    const pressures = rows
      .map((r) => r.lastDecision?.pressure)
      .filter((v) => typeof v === 'number');

    if (!pressures.length) return pressureStateFromValue(0);
    const avg = pressures.reduce((a, b) => a + b, 0) / pressures.length;
    return pressureStateFromValue(avg);
  }, [metricsByPlayerId]);

  const selected = selectedPlayerId ? metricsByPlayerId[selectedPlayerId] : null;

  if (!match) {
    return <div className="gs-loading">Loading GameSense OS…</div>;
  }

  return (
    <div className="gs-dashboard">
      <header className="gs-header">
        <div>
          <div className="gs-title">GameSense OS</div>
          <div className="gs-subtitle">Decision Volatility Intelligence</div>
        </div>
        <nav className="gs-nav">
          <Link to="/dashboard" className="gs-navLink">Dashboard</Link>
          {matchId && (
            <Link to={`/match/${matchId}`} className="gs-navLink">Macro review</Link>
          )}
        </nav>
      </header>

      <main className="gs-main">
        <section className="gs-context">
          <div className="gs-contextRow">
            <div className="gs-contextLabel">Match</div>
            <div className="gs-contextValue">
              {match.teams?.[0]?.baseInfo?.name} vs {match.teams?.[1]?.baseInfo?.name}
            </div>
          </div>
          <div className="gs-contextRow">
            <div className="gs-contextLabel">Context</div>
            <div className="gs-contextValue">
              {match.title?.nameShortened} · {match.tournament?.nameShortened} · {match.map}
            </div>
          </div>

          <div className="gs-indicators">
            <StabilityIndicator tier={matchStability.tier} confidence={matchStability.confidenceInterval} />
            <div className="gs-pressure">
              <div className="gs-pressureLabel">Live pressure state</div>
              <div className="gs-pressureValue" style={{ color: pressureState.color }}>
                {pressureState.label}
              </div>
            </div>
          </div>
        </section>

        <section className="gs-nodes">
          <div className="gs-sectionTitle">Players</div>
          <div className="gs-sectionHint">Click a node to open the Decision Volatility Explorer.</div>

          <PlayerNodes
            players={match.players}
            metricsByPlayerId={metricsByPlayerId}
            onSelectPlayer={(id) => setSelectedPlayerId(id)}
          />
        </section>
      </main>

      <DecisionVolatilityExplorer
        open={Boolean(selected)}
        variant="panel"
        match={match}
        player={selected?.player}
        telemetry={selected?.telemetry}
        metrics={selected}
        onClose={() => setSelectedPlayerId(null)}
      />
    </div>
  );
}
