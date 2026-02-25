const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 4101;

app.use(cors());
app.use(express.json());

// --- Static / historical dataset only (no external APIs, no randomness) ---
const DATA_PATH = path.join(__dirname, 'data', 'gridHistoricalFixture.json');
const db = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));

function toSeriesNode(match) {
  return {
    id: match.id,
    title: match.title,
    tournament: match.tournament,
    startTimeScheduled: match.startTimeScheduled,
    format: match.format,
    map: match.map,
    teams: match.teams,
  };
}

function allPlayers() {
  const byId = new Map();

  for (const m of db.matches) {
    for (const p of m.players) {
      if (!byId.has(p.id)) byId.set(p.id, p);
    }
  }

  return [...byId.values()];
}

// --- ROUTES ---

app.get('/', (req, res) => {
  res.send('GameSense OS Backend is Running');
});

// Matches (preferred endpoint for GameSense OS)
app.get('/api/matches', (req, res) => {
  res.json({
    matches: db.matches.map(toSeriesNode),
    meta: db.meta,
  });
});

// Legacy-ish shape kept for local runner smoke tests.
app.get('/api/matches/today', (req, res) => {
  const nodes = db.matches.map(toSeriesNode);

  res.json({
    allSeries: {
      totalCount: nodes.length,
      edges: nodes.map((node) => ({ node })),
    },
    meta: db.meta,
    isFallback: true,
  });
});

// Full match payload (players + telemetry)
app.get('/api/match/:id', (req, res) => {
  const match = db.matches.find((m) => m.id === req.params.id);
  if (!match) return res.status(404).json({ error: 'Match not found' });

  res.json({ match });
});

// Players list
app.get('/api/players', (req, res) => {
  const players = allPlayers();

  res.json({
    players: {
      edges: players.map((p) => ({
        node: {
          id: p.id,
          nickname: p.nickname,
          team: p.team,
          role: p.role,
        },
      })),
    },
    meta: db.meta,
    isFallback: true,
  });
});

// Player telemetry (optionally scoped to a match)
app.get('/api/player/:id', (req, res) => {
  const playerId = req.params.id;
  const matchId = req.query.matchId;

  const matches = matchId ? db.matches.filter((m) => m.id === matchId) : db.matches;

  for (const m of matches) {
    const player = m.players.find((p) => p.id === playerId);
    if (!player) continue;

    const telemetry = m.playerTelemetry?.[playerId] || { decisions: [], events: [], assumptions: [] };

    return res.json({
      matchId: m.id,
      player,
      telemetry,
    });
  }

  return res.status(404).json({ error: 'Player not found' });
});

if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

module.exports = app;
