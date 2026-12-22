// A small stand-in for the Go scoreboard API, for the end-to-end tests.
// It keeps scores in memory and answers like the real API, so the tests need
// no Go and no database. Run it with: node tests/fake-api.ts
import { createServer } from 'node:http';

type Score = {
	id: number;
	player: string;
	board: string;
	moves: number;
	seconds: number;
	createdAt: string;
};

const PORT = Number(process.env.PORT ?? 8099);
const scores: Score[] = [
	{ id: 1, player: 'Ada', board: 'easy', moves: 14, seconds: 52, createdAt: '2026-12-01T10:00:00Z' },
	{ id: 2, player: 'Linus', board: 'hard', moves: 40, seconds: 150, createdAt: '2026-12-01T11:00:00Z' }
];

function send(res: import('node:http').ServerResponse, status: number, body: unknown) {
	res.writeHead(status, { 'content-type': 'application/json' });
	res.end(JSON.stringify(body));
}

createServer(async (req, res) => {
	const url = new URL(req.url ?? '/', `http://localhost:${PORT}`);

	if (req.method === 'GET' && url.pathname === '/scores') {
		const board = url.searchParams.get('board') ?? '';
		const limit = Number(url.searchParams.get('limit') ?? 10);
		if (board !== 'easy' && board !== 'hard') {
			return send(res, 400, { error: 'board must be "easy" or "hard"', field: 'board' });
		}
		const top = scores
			.filter((s) => s.board === board)
			.sort((a, b) => a.moves - b.moves || a.seconds - b.seconds || a.id - b.id)
			.slice(0, limit);
		return send(res, 200, { board, scores: top });
	}

	if (req.method === 'POST' && url.pathname === '/scores') {
		let text = '';
		for await (const chunk of req) text += chunk;
		const input = JSON.parse(text);
		const player = String(input.player ?? '').trim();
		if ([...player].length > 20) {
			return send(res, 422, { error: 'player: must be at most 20 characters', field: 'player' });
		}
		// A name the tests use to see how the site shows a refusal from the API.
		if (player === 'Taken') {
			return send(res, 422, { error: 'player: is not allowed', field: 'player' });
		}
		const score = { ...input, player, id: scores.length + 1, createdAt: new Date().toISOString() };
		scores.push(score);
		return send(res, 201, score);
	}

	send(res, 404, { error: 'not found' });
}).listen(PORT, '127.0.0.1', () => console.log(`fake API on http://127.0.0.1:${PORT}`));
