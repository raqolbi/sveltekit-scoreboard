// What the scoreboard API sends and accepts. Used on the server and in the
// browser, so nothing secret goes in this file.

export const BOARDS = ['easy', 'hard'] as const;
export type Board = (typeof BOARDS)[number];

/** The same limit the Go API checks; the form uses it too. */
export const MAX_PLAYER_LENGTH = 20;

/** One saved score, exactly as GET /scores returns it. */
export type Score = {
	id: number;
	player: string;
	board: Board;
	moves: number;
	seconds: number;
	createdAt: string;
};

export function isBoard(value: string): value is Board {
	return (BOARDS as readonly string[]).includes(value);
}
