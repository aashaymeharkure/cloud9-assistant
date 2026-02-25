async function fetchJson(path) {
  const res = await fetch(path, { headers: { Accept: 'application/json' } });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`${path} failed: ${res.status} ${text.slice(0, 120)}`);
  }
  return res.json();
}

export function getMatches() {
  return fetchJson('/api/matches');
}

export function getMatch(matchId) {
  return fetchJson(`/api/match/${encodeURIComponent(matchId)}`);
}

export function getPlayer(playerId, matchId) {
  const q = matchId ? `?matchId=${encodeURIComponent(matchId)}` : '';
  return fetchJson(`/api/player/${encodeURIComponent(playerId)}${q}`);
}
