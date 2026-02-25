const http = require('http');

const PORT = process.env.PORT || 3001;

function getJson(path) {
    return new Promise((resolve, reject) => {
        http.get(
            {
                hostname: '127.0.0.1',
                port: PORT,
                path,
                headers: { Accept: 'application/json' },
            },
            (res) => {
                let body = '';
                res.on('data', (chunk) => (body += chunk));
                res.on('end', () => {
                    try {
                        const json = JSON.parse(body || '{}');
                        resolve({ status: res.statusCode, json });
                    } catch (e) {
                        reject(new Error(`Non-JSON response for ${path}: ${body.slice(0, 120)}`));
                    }
                });
            }
        ).on('error', reject);
    });
}

(async () => {
    try {
        console.log('Testing GET /api/matches...');
        const matchesRes = await getJson('/api/matches');
        console.log('Status:', matchesRes.status);

        const matchId = matchesRes.json?.matches?.[0]?.id;
        console.log('First matchId:', matchId);

        console.log('\nTesting GET /api/match/:id...');
        const matchRes = await getJson(`/api/match/${matchId}`);
        console.log('Status:', matchRes.status);

        const playerId = matchRes.json?.match?.players?.[0]?.id;
        console.log('First playerId:', playerId);

        console.log('\nTesting GET /api/player/:id?matchId=...');
        const playerRes = await getJson(`/api/player/${playerId}?matchId=${encodeURIComponent(matchId)}`);
        console.log('Status:', playerRes.status);

        console.log('\nOK');
    } catch (e) {
        console.error('FAILED:', e.message);
    }
})();
