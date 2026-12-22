import { topScores } from '#lib/server/api.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ fetch }) => {
	// Start both requests at once and wait for both.
	const [easy, hard] = await Promise.all([topScores(fetch, 'easy', 5), topScores(fetch, 'hard', 5)]);
	return { easy, hard };
};
