import { expect, test } from '@playwright/test';

// A guest (not logged in) should be able to play a round and use the in-game UI
// (difficulty on the menu, inline rules, settings drawer) without an account.
test.describe('guest solo game', () => {
	test('plays a round from the landing page and sees a result', async ({ page }) => {
		await page.goto('/');
		await expect(page.getByRole('heading', { name: 'RPS' })).toBeVisible();

		// Landing CTA jumps straight into a classic match.
		await page.getByRole('button', { name: 'Quick Play - Classic' }).click();
		await expect(page).toHaveURL(/\/game$/);

		// Make a move.
		await page.getByRole('button', { name: 'Choose Rock' }).click();

		// Lands on the result screen with an outcome headline.
		await expect(page).toHaveURL(/\/game\/results/);
		await expect(page.getByRole('heading', { name: /You win!|You lose\.|Tie\./ })).toBeVisible();

		// Play again returns to the board.
		await page.getByRole('button', { name: 'Play again' }).click();
		await expect(page).toHaveURL(/\/game$/);
	});

	test('changes CPU difficulty from the menu', async ({ page }) => {
		await page.goto('/menu');
		// Difficulty lives on the "Session & Difficulty" carousel tile; jump to it.
		await page.getByRole('button', { name: 'Go to stats' }).click();
		const hard = page.getByRole('radio', { name: 'hard' });
		await expect(hard).toBeVisible();
		await hard.click();
		await expect(hard).toHaveAttribute('aria-checked', 'true');
	});

	test('opens and closes the inline rules strip', async ({ page }) => {
		await page.goto('/game');
		await page.getByRole('button', { name: 'Rules', exact: true }).click();

		const rulesText = page.getByText(/Rock beats Scissors/);
		await expect(rulesText).toBeVisible();

		await page.getByRole('button', { name: 'Close', exact: true }).click();
		await expect(rulesText).toHaveCount(0);
	});

	test('opens the settings drawer and switches tabs', async ({ page }) => {
		await page.goto('/game');
		await page.getByRole('button', { name: 'Match settings' }).click();

		await expect(page.getByRole('button', { name: 'Save', exact: true })).toBeVisible();
		await expect(page.getByRole('button', { name: 'Load', exact: true })).toBeVisible();

		await page.getByRole('tab', { name: 'Stats' }).click();
		await page.getByRole('tab', { name: 'Settings' }).click();

		await page.getByRole('button', { name: 'Close menu' }).click();
		await expect(page.getByRole('button', { name: 'Save', exact: true })).toHaveCount(0);
	});
});
