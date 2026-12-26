import { expect, test } from '@playwright/test';

// The 60-second finish screen is time-gated, so this covers the reachable part:
// idle -> playing, and that a move registers (the last-move feedback appears).
test.describe('time attack', () => {
	test('starts a run and registers a move', async ({ page }) => {
		await page.goto('/time-attack');
		await expect(page.getByRole('heading', { name: /Time Attack/ })).toBeVisible();

		await page.getByRole('button', { name: 'Start', exact: true }).click();

		// Playing state: the move buttons are present.
		const rock = page.getByRole('button', { name: 'Choose Rock' });
		await expect(rock).toBeVisible();

		// Make a move; the last-move feedback pill appears regardless of outcome.
		await rock.click();
		await expect(page.getByTestId('ta-last-move')).toBeVisible();
	});

	test('returns to the menu from idle', async ({ page }) => {
		await page.goto('/time-attack');
		await page.getByRole('button', { name: 'Go back' }).click();
		await expect(page).toHaveURL(/\/menu$/);
	});
});
