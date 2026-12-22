import { isBoard } from '#lib';
import { addScore, ApiError } from '#lib/server/api.js';
import { fail } from '@sveltejs/kit';
import type { Actions } from './$types';

export const actions = {
	// <form method="POST" action="?/submit"> in the win dialog sends the score here.
	submit: async ({ request, fetch }) => {
		const form = await request.formData();
		const player = String(form.get('player') ?? '').trim();
		const board = String(form.get('board') ?? '');
		const moves = Number(form.get('moves'));
		const seconds = Number(form.get('seconds'));

		if (!isBoard(board)) {
			return fail(400, { message: 'This score is not valid.' });
		}

		try {
			const saved = await addScore(fetch, { player, board, moves, seconds });
			return { saved };
		} catch (err) {
			if (err instanceof ApiError) {
				const status = err.status >= 500 ? 503 : err.status;
				return fail(status, { message: err.message });
			}
			throw err;
		}
	}
} satisfies Actions;
