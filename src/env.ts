// The environment variables the site reads. SvelteKit checks them when the
// server starts, and makes them available from $app/env/private.
import { building } from '$app/env';
import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	SCOREBOARD_API_URL: {
		description: 'Address of the Go scoreboard API, for example http://127.0.0.1:8080',
		schema: (value) => {
			// `npm run build` needs no API; the server that runs the build does.
			if (!value && building) return '';
			if (!value) throw new Error('SCOREBOARD_API_URL is required');
			const url = new URL(value); // throws on anything that is not an address
			if (url.protocol !== 'http:' && url.protocol !== 'https:') {
				throw new Error('SCOREBOARD_API_URL must start with http:// or https://');
			}
			return url.origin;
		}
	}
});
