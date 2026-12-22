// See https://svelte.dev/docs/kit/types#app.d.ts
declare global {
	namespace App {
		// Every error also has `status` and `message`.
		interface Error {
			/** Shown on the error page, so a player can quote it. */
			requestId?: string;
		}
		interface Locals {
			requestId: string;
		}
		// interface PageData {}
		// interface PageState {}
		// interface Platform {}
	}
}

export {};
