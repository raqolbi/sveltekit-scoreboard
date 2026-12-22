// The only code that talks to the Go scoreboard API. It runs on the server
// only: the folder name `server` makes SvelteKit refuse to send it to the
// browser, so the API's address never leaves the server.

import type { Board, Score } from '#lib';

// The Go API from the "Go from Scratch" series, running on your computer.
// Part 15 moves this address into a setting.
export const API_URL = 'http://localhost:8080';

type Fetch = typeof fetch;

/** The best scores of one board, best first. */
export async function topScores(fetch: Fetch, board: Board, limit = 10): Promise<Score[]> {
	const url = new URL('/scores', API_URL);
	url.searchParams.set('board', board);
	url.searchParams.set('limit', String(limit));

	const response = await fetch(url);
	if (!response.ok) {
		throw new Error(`The scoreboard answered ${response.status}.`);
	}
	const body = (await response.json()) as { scores: Score[] };
	return body.scores;
}
