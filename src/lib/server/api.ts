// The only code that talks to the Go scoreboard API. It runs on the server
// only: the folder name `server` makes SvelteKit refuse to send it to the
// browser, so the API's address never leaves the server.

import { error } from '@sveltejs/kit';
import type { Board, Score } from '#lib';

/** An answer from the API that is not a success, with its message and field. */
export class ApiError extends Error {
	readonly status: number;
	readonly field?: string;

	constructor(status: number, message: string, field?: string, options?: ErrorOptions) {
		super(message, options);
		this.name = 'ApiError';
		this.status = status;
		this.field = field;
	}
}

// The Go API from the "Go from Scratch" series, running on your computer.
// Part 15 moves this address into a setting.
export const API_URL = 'http://localhost:8080';

type Fetch = typeof fetch;

/** The best scores of one board, best first. */
export async function topScores(fetch: Fetch, board: Board, limit = 10): Promise<Score[]> {
	const url = new URL('/scores', API_URL);
	url.searchParams.set('board', board);
	url.searchParams.set('limit', String(limit));

	const body = await call(fetch, url, { method: 'GET' });
	return (body as { scores: Score[] }).scores;
}

/** Saves a score. The API checks it; a refusal becomes an ApiError. */
export async function addScore(
	fetch: Fetch,
	score: { player: string; board: Board; moves: number; seconds: number }
): Promise<Score> {
	const body = await call(fetch, new URL('/scores', API_URL), {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify(score)
	});
	return body as Score;
}

async function call(fetch: Fetch, url: URL, init: RequestInit): Promise<unknown> {
	let response: Response;
	try {
		response = await fetch(url, { ...init, signal: AbortSignal.timeout(5000) });
	} catch (cause) {
		// The API is down, unreachable or too slow.
		throw new ApiError(503, 'The scoreboard is not reachable right now.', undefined, { cause });
	}
	const body: unknown = await response.json().catch(() => ({}));
	if (!response.ok) {
		// The Go API answers errors as {"error": "...", "field": "..."}.
		const { error: message, field } = body as { error?: string; field?: string };
		throw new ApiError(response.status, message ?? `The scoreboard answered ${response.status}.`, field);
	}
	return body;
}

/**
 * Turns a failed API call into the error page SvelteKit should show. An API
 * that is down becomes a 503 with a message a player can understand; any
 * other problem is a bug and is passed on as it is.
 */
export function asPageError(cause: unknown): never {
	if (cause instanceof ApiError) {
		error(cause.status >= 500 ? 503 : cause.status, cause.message);
	}
	throw cause;
}
