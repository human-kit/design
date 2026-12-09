import { defineConfig, devices } from '@playwright/test';

const PORT = 4317;

// The docs' dev server, on the loopback only: the tests drive the registry's parts in a page.
export default defineConfig({
	testDir: 'e2e',
	testMatch: '**/*.e2e.ts',
	fullyParallel: true,
	retries: process.env.CI ? 1 : 0,
	reporter: process.env.CI ? 'github' : 'list',
	use: { baseURL: `http://127.0.0.1:${PORT}` },
	projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
	webServer: {
		command: `pnpm exec vite dev --host 127.0.0.1 --port ${PORT} --strictPort`,
		url: `http://127.0.0.1:${PORT}/lab/overlays`,
		reuseExistingServer: !process.env.CI,
		timeout: 120_000
	}
});
