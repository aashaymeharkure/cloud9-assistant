import React, { useMemo, useState } from 'react';

import { calculateDQI } from '../../services/decisionMetrics/calculateDQI';
import { calculateTBI } from '../../services/decisionMetrics/calculateTBI';
import { calculateSFI } from '../../services/decisionMetrics/calculateSFI';
import { calculateRDM } from '../../services/decisionMetrics/calculateRDM';
import { calculateDCR } from '../../services/decisionMetrics/calculateDCR';

import { generateInsight } from '../../services/InsightGenerator';

import VolatilityTimeline from './VolatilityTimeline';
import CascadeView from './CascadeView';

export default function DecisionVolatilityExplorer({
  open,
  onClose,
  variant = 'panel',
  match,
  player,
  telemetry,
}) {
  const [revealMath, setRevealMath] = useState(false);
  const [decisionId, setDecisionId] = useState(null);

  const decisions = useMemo(() => telemetry?.decisions ?? [], [telemetry?.decisions]);
  const events = useMemo(() => telemetry?.events ?? [], [telemetry?.events]);
  const assumptions = useMemo(() => telemetry?.assumptions ?? [], [telemetry?.assumptions]);

  const selectedDecision = useMemo(() => {
    if (!decisions.length) return null;
    if (!decisionId) return decisions[decisions.length - 1];
    return decisions.find((d) => d.id === decisionId) || decisions[decisions.length - 1];
  }, [decisions, decisionId]);

  const dqi = useMemo(() => {
    if (!selectedDecision) return null;
    return calculateDQI({
      probabilityOfSuccess: selectedDecision.probabilityOfSuccess,
      reward: selectedDecision.reward,
      volatility: selectedDecision.volatility,
      fragility: selectedDecision.fragility,
      pressure: selectedDecision.pressure,
    });
  }, [selectedDecision]);

  const derived = useMemo(() => {
    const tbi = calculateTBI(events);
    const sfi = calculateSFI(assumptions);

    const decisionsForRdm = decisions.map((d) => ({
      expectedValue: d.probabilityOfSuccess * d.reward,
      riskCost: d.riskCost,
      alignedWithPlan: d.alignedWithPlan,
      timestamp: d.timestamp,
    }));

    const rdm = calculateRDM(decisionsForRdm);
    const dcr = calculateDCR(decisionsForRdm);

    return { tbi, sfi, rdm, dcr };
  }, [events, assumptions, decisions]);

  const insight = useMemo(() => {
    if (!dqi) return null;

    return generateInsight(
      {
        dqi: dqi.dqiScore,
        tbi: derived.tbi.tiltScore,
        sfi: derived.sfi.fragilityScore,
        dcr: derived.dcr.consistencyRatio,
        rdm: derived.rdm.rdmScore,
      },
      { playerId: player?.id, playerNickname: player?.nickname }
    );
  }, [dqi, derived, player]);

  if (!open) return null;

  const containerClass = variant === 'panel' ? 'gs-explorer gs-explorer--panel' : 'gs-explorer gs-explorer--page';

  return (
    <aside className={containerClass}>
      <div className="gs-explorerHeader">
        <div>
          <div className="gs-explorerTitle">Decision Volatility Explorer</div>
          <div className="gs-explorerSubtitle">
            {player?.nickname} · {player?.team} {match?.map ? `· ${match.map}` : ''}
          </div>
        </div>

        {variant === 'panel' && (
          <button className="gs-close" onClick={onClose} aria-label="Close">
            ✕
          </button>
        )}
      </div>

      <div className="gs-explorerBody">
        <section className="gs-card">
          <div className="gs-sectionTitle">1. Decision Snapshot</div>

          {decisions.length ? (
            <>
              <div className="gs-row">
                <div className="gs-label">Decision</div>
                <select
                  className="gs-select"
                  value={selectedDecision?.id || ''}
                  onChange={(e) => {
                    setDecisionId(e.target.value);
                    setRevealMath(false);
                  }}
                >
                  {decisions
                    .slice()
                    .sort((a, b) => a.timestamp - b.timestamp)
                    .map((d) => (
                      <option key={d.id} value={d.id}>
                        R{d.round} · t={d.timestamp}s · {d.decisionType}
                      </option>
                    ))}
                </select>
              </div>

              <div className="gs-row">
                <div className="gs-label">Context</div>
                <div className="gs-value">{selectedDecision?.contextSummary || '—'}</div>
              </div>
            </>
          ) : (
            <div className="gs-muted">No decisions recorded for this player in the fixture.</div>
          )}
        </section>

        <section className="gs-card">
          <div className="gs-sectionTitle">2. Formula Visualization (DQI)</div>
          <div className="gs-sectionHint">Expected Value → Risk Penalty → Final DQI (no outcome analysis).</div>

          {!dqi ? (
            <div className="gs-muted">No decision selected.</div>
          ) : (
            <div className="gs-formula">
              <div className="gs-formulaStep">
                <div className="gs-formulaLabel">Expected Value</div>
                <div className="gs-formulaValue">{revealMath ? dqi.supportingData.expectedValue.toFixed(2) : '—'}</div>
              </div>
              <div className="gs-formulaOp">−</div>
              <div className="gs-formulaStep">
                <div className="gs-formulaLabel">Risk Penalty</div>
                <div className="gs-formulaValue">{revealMath ? dqi.supportingData.riskPenalty.toFixed(2) : '—'}</div>
              </div>
              <div className="gs-formulaOp">=</div>
              <div className="gs-formulaStep gs-formulaStep--final">
                <div className="gs-formulaLabel">DQI</div>
                <div className="gs-formulaValue">{revealMath ? dqi.dqiScore.toFixed(2) : '—'}</div>
              </div>

              <div className="gs-formulaActions">
                <button className="gs-button" onClick={() => setRevealMath((v) => !v)}>
                  {revealMath ? 'Hide numbers' : 'Reveal math'}
                </button>
                <div className="gs-muted">{dqi.interpretation}</div>
              </div>
            </div>
          )}
        </section>

        <section className="gs-card">
          <div className="gs-sectionTitle">3. Volatility Timeline</div>
          <div className="gs-sectionHint">Line = volatility accumulation; marker = tipping point.</div>
          <VolatilityTimeline events={events} tippingPointTimestamp={derived.tbi.tippingPointTimestamp} />
        </section>

        <section className="gs-card">
          <div className="gs-sectionTitle">4. Cascade View</div>
          <div className="gs-sectionHint">Trigger → Volatility → Risk breach → Strategy failure</div>
          <CascadeView
            snapshot={{
              dqiScore: dqi?.dqiScore ?? 0,
              tiltScore: derived.tbi.tiltScore,
              fragilityScore: derived.sfi.fragilityScore,
            }}
          />
        </section>

        <section className="gs-card">
          <div className="gs-sectionTitle">5. Coach Verdict</div>

          {insight ? (
            <>
              <div className="gs-verdict">{insight.insight}</div>
              <div className="gs-row">
                <div className="gs-label">Triggered by</div>
                <div className="gs-value">{insight.triggeredBy.join(', ')}</div>
              </div>
              <div className="gs-row">
                <div className="gs-label">Evidence</div>
                <div className="gs-value">{insight.evidence}</div>
              </div>
              <div className="gs-action">Action: {insight.recommendation}</div>
            </>
          ) : (
            <div className="gs-muted">No collapse rule triggered in this window. Keep recovery windows open and avoid unscheduled contests.</div>
          )}
        </section>
      </div>
    </aside>
  );
}
