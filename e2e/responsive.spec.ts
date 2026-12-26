import { expect, test } from '@playwright/test';

// Guards the responsive work: at a narrow phone width the page itself must not
// scroll sideways (wide content scrolls inside its own container instead).
const phone = { width: 375, height: 812 };

const routes = ['/', '/menu', '/game', '/game/results', '/time-attack', '/multiplayer', '/tournament', '/achievements', '/auth'];

test.use({ viewport: phone });

for (const path of routes) {
	test(`no horizontal page overflow at 375px on ${path}`, async ({ page }) => {
		await page.goto(path);
		// Let lazy chunks and layout settle.
		await page.waitForTimeout(400);
		const overflow = await page.evaluate(() => {
			const el = document.documentElement;
			return { scrollWidth: el.scrollWidth, innerWidth: window.innerWidth };
		});
		// Allow a 1px rounding tolerance.
		expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth + 1);
	});
}
