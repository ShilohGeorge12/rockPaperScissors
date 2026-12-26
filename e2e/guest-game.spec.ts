import { expect, test } from '@playwright/test';

// A guest (not logged in) should be able to play a full round and navigate the
// in-game UI (difficulty, rules modal, settings drawer) without an account.
test.describe('guest solo game', () => {
	test('plays a round from the landing page and sees a result', async ({ page }) => {
		await page.goto('/');
		await expect(page.getByRole('heading', { name: 'RPS' })).toBeVisible();

		await page.getByText('Classic Game').click();
		await expect(page).toHaveURL(/\/game$/);

		// Make a move.
		await page.getByRole('button', { name: 'Choose Rock' }).click();

		// Lands on the result screen with an outcome.
		await expect(page).toHaveURL(/\/game\/results/);
		await expect(page.getByText('You Picked')).toBeVisible();
		await expect(page.getByText(/You Win!|House Wins!|Tie Game!/)).toBeVisible();

		// Play again returns to the board.
		await page.getByRole('button', { name: 'Play Again' }).click();
		await expect(page).toHaveURL(/\/game$/);
	});

	test('changes difficulty from the in-game picker', async ({ page }) => {
		await page.goto('/game');
		await page.getByRole('button', { name: /Difficulty:/ }).click();
		await page.getByRole('button', { name: /Hard/ }).click();
		await expect(page.getByRole('button', { name: /Difficulty: Hard/ })).toBeVisible();
	});

	test('opens and closes the rules modal', async ({ page }) => {
		await page.goto('/game');
		await page.getByRole('button', { name: 'Rules', exact: true }).click();

		// Scope assertions to the portal (#modal); getByText is case-insensitive,
		// so an unscoped 'RULES' would also match the top-bar "Rules" button.
		const modalHeading = page.locator('#modal').getByText('RULES', { exact: true });
		await expect(modalHeading).toBeVisible();

		// Close via the X button (the portal's only button).
		await page.locator('#modal button').click();
		await expect(modalHeading).toHaveCount(0);
	});

	test('opens the settings drawer and switches tabs', async ({ page }) => {
		await page.goto('/game');
		await page.getByRole('button', { name: 'Open menu' }).click();

		await expect(page.getByRole('button', { name: '💾 Save' })).toBeVisible();
		await expect(page.getByRole('button', { name: '📂 Load' })).toBeVisible();

		await page.getByRole('button', { name: 'Stats', exact: true }).click();
		await page.getByRole('button', { name: 'Settings', exact: true }).click();

		await page.getByRole('button', { name: 'Close', exact: true }).click();
		await expect(page.getByRole('button', { name: '💾 Save' })).toHaveCount(0);
	});
});
