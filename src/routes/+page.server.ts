import { asPageError, topScores } from '#lib/server/api.js';
import { getPlayer } from '#lib/server/player.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ fetch, cookies }) => {
	// Start both requests at once. The easy board is awaited, so it is in the first
	// HTML; the hard board is returned as a promise and streams in when it is ready.
	const hard = topScores(fetch, 'hard', 5);
	hard.catch(() => {}); // its error is shown on the page, so don't report it twice

	const easy = await topScores(fetch, 'easy', 5).catch(asPageError);

	return { easy, hard, player: getPlayer(cookies) };
};
