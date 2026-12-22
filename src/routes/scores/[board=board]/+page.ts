import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => {
	// params.board can only be 'easy' or 'hard': the matcher in src/params.ts
	// lets nothing else through, and TypeScript knows that from the matcher.
	return { board: params.board };
};
