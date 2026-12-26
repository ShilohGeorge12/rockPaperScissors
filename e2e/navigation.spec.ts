import { expect, test } from '@playwright/test';

// Smoke: every top-level route mounts and shows its landmark heading without
// throwing (no blank screen / error boundary).
const routes: { path: string; landmark: RegExp }[] = [
	{ path: '/', landmark: /^RPS$/ },
	{ path: '/menu', landmark: /Game Menu/ },
	{ path: '/time-attack', landmark: /Time Attack/ },
	{ path: '/multiplayer', landmark: /Multiplayer/ },
	{ path: '/tournament', landmark: /Tournaments/ },
	{ path: '/achievements', landmark: /Achievements/ },
	{ path: '/auth', landmark: /Welcome back/ },
];

for (const { path, landmark } of routes) {
	test(`route ${path} mounts`, async ({ page }) => {
		const errors: string[] = [];
		page.on('pageerror', (e) => errors.push(e.message));

		await page.goto(path);
		await expect(page.getByRole('heading', { name: landmark })).toBeVisible();
		expect(errors, `uncaught errors on ${path}`).toEqual([]);
	});
}

test('game route mounts with a playable board', async ({ page }) => {
	await page.goto('/game');
	await expect(page.getByRole('button', { name: 'Choose Rock' })).toBeVisible();
	await expect(page.getByRole('button', { name: 'Choose Paper' })).toBeVisible();
	await expect(page.getByRole('button', { name: 'Choose Scissors' })).toBeVisible();
});

test('landing routes into the game menu hub', async ({ page }) => {
	await page.goto('/');
	await page.getByRole('button', { name: 'Enter Game Menu' }).click();
	await expect(page).toHaveURL(/\/menu$/);
	await expect(page.getByRole('heading', { name: 'Game Menu' })).toBeVisible();
});

test('menu starts a classic match via the mode picker', async ({ page }) => {
	await page.goto('/menu');
	// Classic is the default centred tile in the carousel.
	await page.getByRole('button', { name: 'Play Classic' }).click();
	// The match-length modal appears; confirm to start.
	await expect(page.getByRole('dialog', { name: /Choose match length/ })).toBeVisible();
	await page.getByRole('button', { name: /Start match/ }).click();
	await expect(page).toHaveURL(/\/game$/);
});

test('menu carousel rotates to the next mode', async ({ page }) => {
	await page.goto('/menu');
	await page.getByRole('button', { name: 'Next mode' }).click();
	// After one step, Time Attack is centred and its Start button is actionable.
	await expect(page.getByRole('button', { name: 'Start' })).toBeVisible();
});
