import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';

import { getMatches, getMatch } from '../services/api';
import DecisionVolatilityExplorer from '../components/gamesense/DecisionVolatilityExplorer';

import { calculateDQI } from '../services/decisionMetrics/calculateDQI';
import { calculateTBI } from '../services/decisionMetrics/calculateTBI';
import { calculateSFI } from '../services/decisionMetrics/calculateSFI';
import { calculateRDM } from '../services/decisionMetrics/calculateRDM';
import { calculateDCR } from '../services/decisionMetrics/calculateDCR';
import { calculateGSI } from '../services/GameSenseScore';
import { normalizeDqiScore } from '../utils/metricTransforms';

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

export default function PlayerPage() {
  const { id } = useParams();
  const [search] = useSearchParams();
  const matchIdFromQuery = search.get('matchId');

  const [match, setMatch] = useState(null);

  useEffect(() => {
    (async () => {
      let matchId = matchIdFromQuery;

      if (!matchId) {
        const { matches } = await getMatches();
        matchId = matches?.[0]?.id;
      }

      if (!matchId) return;
      const full = await getMatch(matchId);
      setMatch(full.match);
    })().catch((e) => console.error(e));
  }, [matchIdFromQuery]);

  const computed = useMemo(() => {
    if (!match) return null;
    const player = match.players?.find((p) => p.id === id);
    const telemetry = match.playerTelemetry?.[id] || { decisions: [], events: [], assumptions: [] };
    if (!player) return null;
    return computePlayerMetrics(player, telemetry);
  }, [match, id]);

  if (!match || !computed) {
    return <div className="gs-loading">Loading player…</div>;
  }

  return (
    <div className="gs-page">
      <header className="gs-header">
        <div>
          <div className="gs-title">Decision Volatility Explorer</div>
          <div className="gs-subtitle">{computed.player.nickname}</div>
        </div>
        <nav className="gs-nav">
          <Link to="/dashboard" className="gs-navLink">Dashboard</Link>
          <Link to={`/match/${match.id}`} className="gs-navLink">Macro review</Link>
        </nav>
      </header>

      <main className="gs-main">
        <DecisionVolatilityExplorer
          open
          variant="page"
          match={match}
          player={computed.player}
          telemetry={computed.telemetry}
          metrics={computed}
        />
      </main>
    </div>
  );
}
