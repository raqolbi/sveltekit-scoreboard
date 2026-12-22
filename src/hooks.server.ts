// Hooks run on the server for every request. `handle` wraps each request,
// `handleFetch` each call the server makes with `fetch`, and `handleError`
// every unexpected error.
import { building } from '$app/env';
import { SCOREBOARD_API_URL } from '$app/env/private';
import type { Handle, HandleFetch, HandleServerError } from '@sveltejs/kit/hooks';

const validRequestId = /^[A-Za-z0-9._-]{8,64}$/;

export const handle: Handle = async ({ event, resolve }) => {
	// Keep the ID a proxy in front may have set, or make one.
	const incoming = event.request.headers.get('x-request-id') ?? '';
	event.locals.requestId = validRequestId.test(incoming) ? incoming : crypto.randomUUID();

	const start = performance.now();
	const response = await resolve(event);

	response.headers.set('x-request-id', event.locals.requestId);
	response.headers.set('x-content-type-options', 'nosniff');
	response.headers.set('referrer-policy', 'strict-origin-when-cross-origin');
	response.headers.set('x-frame-options', 'DENY');

	// `npm run build` also runs this to prerender pages; those need no log line.
	if (building) return response;

	console.log(
		JSON.stringify({
			time: new Date().toISOString(),
			msg: 'request',
			method: event.request.method,
			path: event.url.pathname,
			status: response.status,
			ms: Math.round(performance.now() - start),
			requestId: event.locals.requestId
		})
	);
	return response;
};

export const handleFetch: HandleFetch = async ({ event, request, fetch }) => {
	// Calls to the Go API carry the same request ID, so one ID finds the log
	// lines of both servers, and the player's own address, so the API's limit
	// on scores per address applies per player and not to the whole site.
	if (new URL(request.url).origin === SCOREBOARD_API_URL) {
		request.headers.set('x-request-id', event.locals.requestId);
		request.headers.set('x-forwarded-for', event.getClientAddress());
	}
	return fetch(request);
};

export const handleError: HandleServerError = ({ kind, error, event }) => {
	// Errors from error(404, ...) and the like are expected; they keep their own
	// status and message. Anything else is a bug: log it, show only a general message.
	if (kind === 'unknown') {
		console.error(
			JSON.stringify({
				time: new Date().toISOString(),
				msg: 'error',
				path: event.url.pathname,
				error: error instanceof Error ? (error.stack ?? error.message) : String(error),
				requestId: event.locals.requestId
			})
		);
	}
	return { requestId: event.locals.requestId };
};
