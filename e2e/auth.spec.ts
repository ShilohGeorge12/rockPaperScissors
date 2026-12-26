import { randomUUID } from 'node:crypto';

import { expect, test } from '@playwright/test';

// Shared across the tests in this file. The password is generated at run time so
// no credential literal is committed; the E2E database is fresh each run.
const USER = { username: 'e2euser', email: 'e2euser@example.com', password: 'Tk' + randomUUID().replace(/-/g, '').slice(0, 10) };

// Tests run serially (workers: 1), so register runs before login and seeds the
// account that the login test signs into.
test.describe.configure({ mode: 'serial' });

test.describe('authentication', () => {
	test('registers a new account against the real backend', async ({ page }) => {
		await page.goto('/auth');
		await page.getByRole('tab', { name: 'Register' }).click();

		await page.getByPlaceholder('Choose a username').fill(USER.username);
		await page.getByPlaceholder('you@example.com').fill(USER.email);
		await page.getByPlaceholder('At least 6 characters').fill(USER.password);
		await page.locator('button[type="submit"]').click();

		// On success the app routes into the game menu in a logged-in state.
		await expect(page).toHaveURL(/\/menu$/);
		await expect(page.getByText(USER.username, { exact: true })).toBeVisible();
	});

	test('logs in with the registered account', async ({ page }) => {
		await page.goto('/auth');
		// Login is the default tab.
		await page.getByPlaceholder('you@example.com').fill(USER.email);
		await page.getByPlaceholder('At least 6 characters').fill(USER.password);
		await page.locator('button[type="submit"]').click();

		await expect(page).toHaveURL(/\/menu$/);
		await expect(page.getByText(USER.username, { exact: true })).toBeVisible();
	});

	test('rejects a wrong password and stays on the auth page', async ({ page }) => {
		await page.goto('/auth');
		await page.getByPlaceholder('you@example.com').fill(USER.email);
		await page.getByPlaceholder('At least 6 characters').fill(`${USER.password}x`);
		await page.locator('button[type="submit"]').click();

		// Stays on the auth page; never reaches the logged-in menu.
		await expect(page).toHaveURL(/\/auth/);
		await expect(page.getByRole('heading', { name: /Welcome back/ })).toBeVisible();
	});
});
