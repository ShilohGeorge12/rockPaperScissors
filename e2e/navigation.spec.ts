import { expect, test } from '@playwright/test';

// Smoke: every top-level route mounts and shows its landmark heading without
// throwing (no blank screen / error boundary).
const routes: { path: string; landmark: RegExp }[] = [
	{ path: '/', landmark: /^RPS$/ },
	{ path: '/time-attack', landmark: /Time Attack/ },
	{ path: '/multiplayer', landmark: /Multiplayer/ },
	{ path: '/tournament', landmark: /Tournaments/ },
	{ path: '/achievements', landmark: /Achievements/ },
	{ path: '/auth', landmark: /Welcome Back/ },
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
