import { asPageError, topScores } from '#lib/server/api.js';
import { getPlayer } from '#lib/server/player.js';
import type { PageServerLoad } from './$types';

const LIMITS = [10, 25, 50, 100];

export const load: PageServerLoad = async ({ params, url, fetch, cookies }) => {
	// params.board can only be 'easy' or 'hard', thanks to the matcher in src/params.ts.

	// ?limit=25 shows more rows. Anything else falls back to 10.
	const asked = Number(url.searchParams.get('limit'));
	const limit = LIMITS.includes(asked) ? asked : 10;

	const scores = await topScores(fetch, params.board, limit).catch(asPageError);
	return { board: params.board, limit, limits: LIMITS, scores, player: getPlayer(cookies) };
};
