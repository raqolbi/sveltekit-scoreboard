import { isBoard, MAX_PLAYER_LENGTH } from '#lib';
import { addScore, ApiError } from '#lib/server/api.js';
import { getPlayer, setPlayer } from '#lib/server/player.js';
import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = ({ cookies }) => {
	return { player: getPlayer(cookies) };
};

export const actions = {
	// <form method="POST" action="?/submit"> in the win dialog sends the score here.
	submit: async ({ request, cookies, fetch }) => {
		const form = await request.formData();
		const player = String(form.get('player') ?? '').trim();
		const board = String(form.get('board') ?? '');
		const moves = Number(form.get('moves'));
		const seconds = Number(form.get('seconds'));

		// Quick checks so a mistake is shown without a trip to the API.
		// The API checks everything again: it trusts nobody, not even this site.
		if (player === '') {
			return fail(400, { player, field: 'player', message: 'Please enter your name.' });
		}
		// [...player] counts characters the way the API does, so one emoji is one character.
		if ([...player].length > MAX_PLAYER_LENGTH) {
			return fail(400, {
				player,
				field: 'player',
				message: `Your name can be at most ${MAX_PLAYER_LENGTH} characters.`
			});
		}
		if (!isBoard(board) || !Number.isInteger(moves) || !Number.isInteger(seconds)) {
			return fail(400, { player, field: undefined, message: 'This score is not valid.' });
		}

		try {
			const saved = await addScore(fetch, { player, board, moves, seconds });
			setPlayer(cookies, player);
			return { saved };
		} catch (err) {
			if (err instanceof ApiError) {
				// 422 and 400 come with a message about one field; 429 means "slow down";
				// 503 means the API is not reachable. All of them go back to the form.
				const status = err.status >= 500 ? 503 : err.status;
				return fail(status, { player, field: err.field, message: friendlyMessage(err) });
			}
			throw err;
		}
	}
} satisfies Actions;

// The API speaks to programmers ("player: must be at most 20 characters").
// A player only needs to know what to fix.
function friendlyMessage(err: ApiError): string {
	if (err.field === 'player') return `Your name ${err.message.replace(/^player: /, '')}.`;
	if (err.status === 429) return 'You sent many scores in a short time. Wait a minute and try again.';
	if (err.status >= 500) return 'The scoreboard is not reachable right now. Try again in a moment.';
	return 'This score could not be saved.';
}
