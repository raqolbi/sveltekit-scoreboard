import { toCsv } from '#lib/csv.js';
import { asPageError, topScores } from '#lib/server/api.js';
import type { RequestHandler } from './$types';

// GET /scores/easy.csv: the top 100 of a board as a spreadsheet file.
export const GET: RequestHandler = async ({ params, fetch }) => {
	const scores = await topScores(fetch, params.board, 100).catch(asPageError);

	const csv = toCsv([
		['rank', 'player', 'moves', 'seconds', 'date'],
		...scores.map((s, i) => [String(i + 1), s.player, String(s.moves), String(s.seconds), s.createdAt])
	]);

	return new Response(csv, {
		headers: {
			'content-type': 'text/csv; charset=utf-8',
			'content-disposition': `attachment; filename="scores-${params.board}.csv"`
		}
	});
};
