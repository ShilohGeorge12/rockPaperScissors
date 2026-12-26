import { expect, test } from '@playwright/test';

// The 60-second finish screen is time-gated, so this covers the reachable part:
// idle -> playing, and that a move registers (score/rounds react).
test.describe('time attack', () => {
	test('starts a run and registers a move', async ({ page }) => {
		await page.goto('/time-attack');
		await expect(page.getByRole('heading', { name: /Time Attack/ })).toBeVisible();

		await page.getByRole('button', { name: /Start Game/ }).click();

		// Playing state: the move buttons are present.
		const rock = page.getByRole('button', { name: 'Rock', exact: true });
		await expect(rock).toBeVisible();

		// Make a move; a CPU move / result flashes briefly afterwards.
		await rock.click();
		await expect(page.getByText('CPU played:')).toBeVisible();
	});

	test('returns to the main menu from idle', async ({ page }) => {
		await page.goto('/time-attack');
		await page.getByRole('button', { name: /Back to Main Menu/ }).click();
		await expect(page).toHaveURL(/\/$/);
	});
});
