import { expect, test, type Page } from '@playwright/test';

/** Plays a whole easy game: first learns every card, then clicks the pairs. */
async function winEasyGame(page: Page) {
	await page.getByRole('button', { name: 'Play' }).click();
	const cards = page.getByRole('button', { name: /^Card \d+/ });
	await expect(cards).toHaveCount(16);

	const seen = new Map<string, number[]>();
	const emojiOf = async (i: number) => {
		const label = (await cards.nth(i).getAttribute('aria-label')) ?? '';
		return label.split(', ')[1];
	};

	// Look at the cards two at a time and remember where each picture is.
	for (let i = 0; i < 16; i += 2) {
		await cards.nth(i).click();
		await cards.nth(i + 1).click();
		const a = await emojiOf(i);
		const b = await emojiOf(i + 1);
		seen.set(a, [...(seen.get(a) ?? []), i]);
		seen.set(b, [...(seen.get(b) ?? []), i + 1]);
		if (a !== b) {
			// Wait for the wrong pair to turn back before the next click.
			await expect(cards.nth(i)).toHaveAttribute('aria-label', `Card ${i + 1}, face down`);
		}
	}

	// Now every position is known: click the pairs that are still face down.
	for (const [first, second] of seen.values()) {
		const label = (await cards.nth(first).getAttribute('aria-label')) ?? '';
		if (label.endsWith('matched')) continue;
		await cards.nth(first).click();
		await cards.nth(second).click();
	}

	await expect(page.getByRole('dialog', { name: 'You won!' })).toBeVisible();
}

test('the home page shows both boards', async ({ page }) => {
	await page.goto('/');
	await expect(page.getByRole('heading', { level: 1, name: 'Memory Match' })).toBeVisible();
	await expect(page.getByRole('cell', { name: 'Ada' })).toBeVisible();
	// The hard board streams in after the first HTML.
	await expect(page.getByRole('cell', { name: 'Linus' })).toBeVisible();
});

test('an unknown board is a 404', async ({ page }) => {
	const response = await page.goto('/scores/medium');
	expect(response?.status()).toBe(404);
	await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
});

test('a won game can be saved and shows up on the board', async ({ page }) => {
	await page.goto('/play');
	await winEasyGame(page);

	const dialog = page.getByRole('dialog');
	await dialog.getByLabel('Your name for the scoreboard').fill('Tester');
	await dialog.getByRole('button', { name: 'Save score' }).click();
	await expect(dialog.getByRole('status')).toContainText('Saved!');

	await dialog.getByRole('link', { name: 'See the easy board' }).click();
	await expect(page).toHaveURL('/scores/easy');
	await expect(page.getByRole('cell', { name: 'Tester' })).toBeVisible();

	// The name is remembered in a cookie for the next game.
	await page.goto('/play');
	await winEasyGame(page);
	await expect(page.getByLabel('Your name for the scoreboard')).toHaveValue('Tester');
});

test('a refusal from the API is shown next to the name', async ({ page }) => {
	await page.goto('/play');
	await winEasyGame(page);

	const dialog = page.getByRole('dialog');
	await dialog.getByLabel('Your name for the scoreboard').fill('Taken');
	await dialog.getByRole('button', { name: 'Save score' }).click();
	await expect(dialog.getByRole('alert')).toHaveText('Your name is not allowed.');
	await expect(dialog.getByLabel('Your name for the scoreboard')).toHaveAttribute(
		'aria-invalid',
		'true'
	);
});

test('the CSV download has a header row', async ({ request }) => {
	const response = await request.get('/scores/easy.csv');
	expect(response.headers()['content-type']).toContain('text/csv');
	expect((await response.text()).split('\r\n')[0]).toBe('rank,player,moves,seconds,date');
});
