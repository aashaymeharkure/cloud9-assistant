import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import { getMatch } from '../services/api';
import { calculateSFI } from '../services/decisionMetrics/calculateSFI';

export default function MatchPage() {
  const { id } = useParams();
  const [match, setMatch] = useState(null);

  useEffect(() => {
    (async () => {
      const full = await getMatch(id);
      setMatch(full.match);
    })().catch((e) => console.error(e));
  }, [id]);

  const sfi = useMemo(() => {
    const assumptions = match?.macroReview?.strategyAssumptions || [];
    return calculateSFI(assumptions);
  }, [match]);

  if (!match) {
    return <div className="gs-loading">Loading match…</div>;
  }

  return (
    <div className="gs-page">
      <header className="gs-header">
        <div>
          <div className="gs-title">Macro Review</div>
          <div className="gs-subtitle">
            {match.teams?.[0]?.baseInfo?.name} vs {match.teams?.[1]?.baseInfo?.name} · {match.map}
          </div>
        </div>
        <nav className="gs-nav">
          <Link to="/dashboard" className="gs-navLink">Dashboard</Link>
        </nav>
      </header>

      <main className="gs-main">
        <section className="gs-card">
          <div className="gs-sectionTitle">Strategy Fragility (SFI++)</div>
          <div className="gs-sectionHint">This is not an outcome review. It measures how easily the plan collapses once assumptions fail.</div>

          <div className="gs-macroRow">
            <div className="gs-macroLabel">Coach recommendation</div>
            <div className="gs-macroValue">{sfi.coachRecommendation}</div>
          </div>

          <div className="gs-macroRow">
            <div className="gs-macroLabel">Single-point failures</div>
            <div className="gs-macroValue">
              {sfi.singlePointFailures.length ? (
                <ul className="gs-list">
                  {sfi.singlePointFailures.map((n) => (
                    <li key={n}>{n}</li>
                  ))}
                </ul>
              ) : (
                <div className="gs-muted">None flagged above threshold.</div>
              )}
            </div>
          </div>

          <div className="gs-macroRow">
            <div className="gs-macroLabel">Assumptions reviewed</div>
            <div className="gs-macroValue">
              <ul className="gs-list">
                {(match.macroReview?.strategyAssumptions || []).map((a) => (
                  <li key={a.name}>{a.name}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
