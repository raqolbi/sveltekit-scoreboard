// The player's name, kept in a cookie so the form can fill it in next time.
import type { Cookies } from '@sveltejs/kit';
import { MAX_PLAYER_LENGTH } from '#lib';

const COOKIE = 'player';

export function getPlayer(cookies: Cookies): string {
	return [...(cookies.get(COOKIE) ?? '')].slice(0, MAX_PLAYER_LENGTH).join('');
}

export function setPlayer(cookies: Cookies, player: string) {
	cookies.set(COOKIE, player, {
		path: '/',
		maxAge: 60 * 60 * 24 * 365, // one year, in seconds
		httpOnly: true, // page scripts can't read it; only the server needs it
		sameSite: 'lax'
		// `secure` is on by default, except on http://localhost during development.
	});
}
