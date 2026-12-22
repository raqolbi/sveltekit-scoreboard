// Param matchers: [board=board] in a folder name only matches "easy" or "hard".
import { defineParams } from '@sveltejs/kit/params';
import { isBoard } from '#lib';

export const params = defineParams({
	board: (param) => (isBoard(param) ? param : undefined)
});
