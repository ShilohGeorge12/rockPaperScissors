import { defineConfig, devices } from '@playwright/test';

// Ports chosen to avoid colliding with the normal dev servers (backend 5000,
// frontend 8078). The global setup boots a real backend process wired to an
// isolated local MongoDB, so E2E never touches the live database.
export const FRONTEND_PORT = 8079;
export const BACKEND_PORT = 5055;
export const BASE_URL = `http://localhost:${FRONTEND_PORT}`;

export default defineConfig({
	testDir: './e2e',
	// Servers and a shared DB make parallel specs racy; keep it serial.
	fullyParallel: false,
	workers: 1,
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 1 : 0,
	reporter: [['list'], ['html', { open: 'never', outputFolder: 'playwright-report' }]],
	timeout: 30000,
	expect: { timeout: 7000 },
	// Boots Mongo + backend + frontend, returns a teardown that stops them all.
	globalSetup: './e2e/global-setup.ts',
	use: {
		baseURL: BASE_URL,
		trace: 'on-first-retry',
		screenshot: 'only-on-failure',
		// Disable the menu carousel's continuous float (and other looping
		// animations) so elements are stable for Playwright's actionability checks.
		reducedMotion: 'reduce',
	},
	projects: [
		{ name: 'chromium', use: { ...devices['Desktop Chrome'] } },
	],
});
