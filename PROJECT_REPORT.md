# ARTEMIS 2.0 — Intelligent Draft Assistant (Commander Mode)
Hackathon Submission Report (Category 3: AI Drafting Assistant / Draft Predictor — League of Legends)

## 1) Executive summary
ARTEMIS 2.0 is a real-time League of Legends drafting assistant designed for professional coaching staff. It simulates a high-pressure pick/ban environment and continuously updates:
- Predicted win probability for the current draft state
- Explainable AI-style factor breakdown (SHAP-like contributions)
- “Next pick / ban” recommendations tailored by role and draft context
- A “Strategic Time Machine” to rewind and replay draft decisions

The system is intentionally demo-stable: it uses official GRID endpoints when available, but always falls back to deterministic demo data so the experience remains functional during judging.

## 2) The problem we solve
During draft, coaches must decide quickly with incomplete information. ARTEMIS converts draft-in-progress signals into actionable guidance:
- What’s our best next pick (and why)?
- What bans give the highest leverage?
- How does each decision change win probability?
- What alternative paths were stronger (time machine rewind)?

## 3) Key differentiators (why this is not “just another dashboard”)
### A) Live win probability + XAI factors
ARTEMIS continuously recomputes a win probability after each pick/ban and explains the change via factor contributions (synergy, counterpicks, tempo, ban leverage). This mimics an XAI workflow without hiding the reasoning.

### B) Turn-by-turn draft simulation
The PREP mode supports iterative drafting where each action updates recommendations and the probability meter immediately.

### C) Strategic Time Machine
A timeline slider allows rewinding to earlier draft steps to compare alternative decisions—highly effective in demos because it makes “what-if” tangible.

### D) Exportable strategy artifact
Coaches can export the current draft + analysis + recommendations as a JSON file (shareable strategy snapshot).

### E) Voice command MVP
A voice widget (SpeechRecognition if supported) enables fast mode switching (LIVE/PREP/HISTORICAL), improving “war room” realism.

## 4) System architecture
The project is a monorepo:
- `client/`: React + Vite (custom neon/dark UI)
- `server/`: Node.js + Express (API + demo AI)

### Frontend (React/Vite)
The UI is a three-column “Commander Mode” layout:
- Left: Command center (team chemistry + coach notes / selectors)
- Center: Live interaction (draft board + win probability + XAI)
- Right: Strategy deck (draft controls + recommendations + export)

### Backend (Express)
The backend provides:
- Demo-safe endpoints for match schedule/predictions/momentum
- Category 3 LoL draft endpoints:
  - `POST /api/artemis/draft/predict`
  - `POST /api/artemis/draft/recommend`
- Optional GRID GraphQL access with fallback

### Proxy-based networking (stable ports)
The frontend calls `/api/...` and Vite proxies to the backend. This avoids hardcoded ports and CORS issues.

## 5) Data sources (GRID) + fallback strategy
### GRID
- Central data GraphQL: organizations, tournaments, teams, players, series
- Statistics feed GraphQL: match/team/player statistics

### Reality of hackathon judging environments
GRID may be unauthorized/unavailable at runtime. The project is designed to:
- Attempt GRID requests
- If they fail, return deterministic fallback demo responses

This ensures the demo remains fully functional and interactive.

## 6) “AI” / modeling approach (demo-stable but extensible)
ARTEMIS uses a deterministic heuristic model to:
- Produce a win probability in [0.15, 0.85]
- Produce SHAP-like factor contributions (synergy/counters/tempo/bans)
- Produce ranked recommendations per role with types (Synergy/Counter/Comfort)

This is intentionally engineered for:
- Real-time responsiveness
- Explainability
- Demo stability

It is designed to be replaceable with a trained model later (XGBoost/NN), while keeping the same API contract.

## 7) Core features implemented
### PREP Mode — LoL Draft Simulator (Category 3)
- Pick/Ban board (5 picks + 5 bans per side)
- Role-based recommendations (TOP/JUNGLE/MID/ADC/SUPPORT/FLEX)
- Live win probability thermometer
- SHAP-like factor list explaining the probability
- Strategic Time Machine (timeline slider)
- Export strategy snapshot (JSON)

### LIVE Mode — War Room demo widgets
- Match schedule (with fallback)
- Match prediction card (demo)
- Momentum tracker (demo)
- Historical trend graph (demo)

### HISTORICAL Mode — VOD review demo screen
- Mock match list
- Mistake timeline
- Coaching takeaways

## 8) API endpoints
### Drafting Assistant (LoL)
- `POST /api/artemis/draft/predict`
  - Input: `{ bluePicks, redPicks, blueBans, redBans }`
  - Output: `{ winProbability, shapValues }`

- `POST /api/artemis/draft/recommend`
  - Input: `{ role, side, bluePicks, redPicks }`
  - Output: `[{ name, score, type, role, reasoning, side }]`

### Core / supporting endpoints
- `GET /api/matches/today`
- `POST /api/predict`
- `GET /api/match/momentum`
- `GET /api/players/chemistry`
- `GET /api/tournaments` (GRID + fallback)
- `GET /api/players` (GRID + fallback)

## 9) Local setup & run instructions (recommended for judges)
### Requirements
- Node.js
- npm

### One-command run
From repo root:
- Run `run-local.cmd`

This starts:
- Frontend: http://localhost:4100/
- Backend: http://localhost:4101/

### Logs
- `server.out.log`, `server.err.log`
- `client.out.log`, `client.err.log`

## 10) Suggested demo flow (3 minutes)
### 0:00–0:30 — Hook
Open PREP mode and show the draft board, win probability meter, and XAI panel.

### 0:30–1:30 — Turn-by-turn reaction
Select a role and click a recommendation to apply a pick/ban.
- Win probability updates immediately
- SHAP-like factors explain why

### 1:30–2:15 — Time Machine
Use the slider to rewind to an earlier state.
Show how alternative decisions change win probability.

### 2:15–2:45 — Export strategy
Export the current strategy snapshot (JSON) as a shareable artifact.

### 2:45–3:00 — Voice command (optional)
Use voice widget: “switch to live” / “switch to prep”.

## 11) Design/UX principles
- High-contrast dark theme with neon accents
- 3-column “war room” layout
- Real-time feedback (probability meter + updated recommendations)
- Minimal clicks to iterate draft decisions

## 12) Known limitations (transparent)
- Draft order is simplified for demo speed (not full tournament draft order yet).
- The draft model is heuristic/deterministic (demo-safe); replaceable with trained ML.
- Live GRID data may be restricted; fallback data is used when unauthorized.

## 13) Roadmap (post-hackathon)
- True LoL draft order (20-step) and role constraints per slot
- Champion pool learning from GRID match history
- Trained win-probability model (XGBoost) + true SHAP explanations
- Opponent-specific pick probability distributions
- Drag-and-drop picks/bans
- PDF/image export for strategy tables

## 14) Repo notes (what to look at)
- Backend:
  - `server/index.js` (draft endpoints + fallback)
- Frontend:
  - `client/src/App.jsx` (mode routing + draft engine wiring)
  - `client/src/components/lol/*` (LoL drafting UI)
  - `client/src/components/warroom/WarRoomLayout.jsx` (Commander Mode HUD + voice)

---
If you want, I can also generate a shorter “judge-facing” version (1 page) or a speaking script for the interview.