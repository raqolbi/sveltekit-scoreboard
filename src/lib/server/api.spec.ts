import { describe, expect, it, vi } from 'vitest';
import { addScore, ApiError, topScores } from './api';

// The real address comes from the environment; tests use a made-up one.
vi.mock('$app/env/private', () => ({ SCOREBOARD_API_URL: 'http://api.test' }));

/** A stand-in for fetch that records the request and answers with `body`. */
function fakeFetch(status: number, body: unknown) {
	const calls: Request[] = [];
	const fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
		calls.push(new Request(input, init));
		return Response.json(body, { status });
	};
	return { fetch: fetch as typeof globalThis.fetch, calls };
}

const score = {
	id: 1,
	player: 'Rama',
	board: 'easy',
	moves: 12,
	seconds: 40,
	createdAt: '2026-12-01T10:00:00Z'
};

describe('topScores', () => {
	it('asks for one board with a limit and returns the scores', async () => {
		const { fetch, calls } = fakeFetch(200, { board: 'easy', scores: [score] });

		const scores = await topScores(fetch, 'easy', 5);

		expect(scores).toEqual([score]);
		expect(calls[0].method).toBe('GET');
		expect(calls[0].url).toBe('http://api.test/scores?board=easy&limit=5');
	});
});

describe('addScore', () => {
	it('sends the score as JSON', async () => {
		const { fetch, calls } = fakeFetch(201, score);
		const input = { player: 'Rama', board: 'easy' as const, moves: 12, seconds: 40 };

		const saved = await addScore(fetch, input);

		expect(saved).toEqual(score);
		expect(calls[0].method).toBe('POST');
		expect(calls[0].headers.get('content-type')).toBe('application/json');
		expect(await calls[0].json()).toEqual(input);
	});

	it('turns an error answer into an ApiError with status and field', async () => {
		const { fetch } = fakeFetch(422, {
			error: 'player: must be at most 20 characters',
			field: 'player',
			requestId: 'abc'
		});

		const result = addScore(fetch, { player: 'x'.repeat(21), board: 'easy', moves: 12, seconds: 40 });

		await expect(result).rejects.toThrow(ApiError);
		await expect(result).rejects.toMatchObject({ status: 422, field: 'player' });
	});

	it('reports an API that cannot be reached as 503', async () => {
		const fetch = (async () => {
			throw new TypeError('fetch failed');
		}) as typeof globalThis.fetch;

		await expect(topScores(fetch, 'hard')).rejects.toMatchObject({ status: 503 });
	});
});
