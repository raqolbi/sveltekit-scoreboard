// Hooks run on the server. `handleError` sees every error before the error
// page is drawn.
import type { HandleServerError } from '@sveltejs/kit/hooks';

export const handleError: HandleServerError = ({ kind, error, event }) => {
	// Errors from error(404, ...) and the like are expected; they keep their own
	// status and message. Anything else is a bug: log it, show only a general message.
	if (kind === 'unknown') {
		console.error(
			JSON.stringify({
				time: new Date().toISOString(),
				msg: 'error',
				path: event.url.pathname,
				error: error instanceof Error ? (error.stack ?? error.message) : String(error)
			})
		);
	}
};
