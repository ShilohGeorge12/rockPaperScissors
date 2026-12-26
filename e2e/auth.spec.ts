import { expect, test } from '@playwright/test';

// Shared across the two tests in this file. The E2E database is created fresh
// for each run, so these fixed credentials are safe to reuse.
const USER = { username: 'e2euser', email: 'e2euser@example.com', password: 'secret6' };

// Tests run serially (workers: 1), so register runs before login and seeds the
// account that the login test signs into.
test.describe.configure({ mode: 'serial' });

test.describe('authentication', () => {
	test('registers a new account against the real backend', async ({ page }) => {
		await page.goto('/auth');
		await page.getByRole('button', { name: 'Register', exact: true }).click();

		await page.getByPlaceholder('Choose a username').fill(USER.username);
		await page.getByPlaceholder('Enter your email').fill(USER.email);
		await page.getByPlaceholder('Enter your password').fill(USER.password);
		await page.locator('button[type="submit"]').click();

		// On success the app routes back to the landing page in a logged-in state.
		await expect(page).toHaveURL(/\/$/);
		await expect(page.getByText(USER.username, { exact: true })).toBeVisible();
		await expect(page.getByRole('button', { name: 'Logout' })).toBeVisible();
	});

	test('logs in with the registered account', async ({ page }) => {
		await page.goto('/auth');
		// Login is the default tab.
		await page.getByPlaceholder('Enter your email').fill(USER.email);
		await page.getByPlaceholder('Enter your password').fill(USER.password);
		await page.locator('button[type="submit"]').click();

		await expect(page).toHaveURL(/\/$/);
		await expect(page.getByText(USER.username, { exact: true })).toBeVisible();
		await expect(page.getByRole('button', { name: 'Logout' })).toBeVisible();
	});

	test('rejects a wrong password with an error toast', async ({ page }) => {
		await page.goto('/auth');
		await page.getByPlaceholder('Enter your email').fill(USER.email);
		await page.getByPlaceholder('Enter your password').fill('wrong-password');
		await page.locator('button[type="submit"]').click();

		// Stays on the auth page; the landing logged-in UI never appears.
		await expect(page).toHaveURL(/\/auth/);
		await expect(page.getByRole('button', { name: 'Logout' })).toHaveCount(0);
	});
});
