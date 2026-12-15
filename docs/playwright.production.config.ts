import { defineConfig, devices } from '@playwright/test';

const PORT = Number(process.env.E2E_PORT ?? 4318);

// The production build, served by `vite preview` on the loopback only. The dev server serves one
// file per module, so a fault of the build itself (chunks that import each other, a module
// evaluated in another order) shows only here.
export default defineConfig({
	testDir: 'e2e',
	testMatch: '**/*.prod.ts',
	fullyParallel: true,
	retries: process.env.CI ? 1 : 0,
	reporter: process.env.CI ? 'github' : 'list',
	use: { baseURL: `http://127.0.0.1:${PORT}` },
	projects: [
		{ name: 'desktop', use: { ...devices['Desktop Chrome'] } },
		{
			name: 'phone',
			use: {
				...devices['Desktop Chrome'],
				viewport: { width: 390, height: 844 },
				hasTouch: true,
				isMobile: true,
				userAgent: devices['Pixel 7'].userAgent
			}
		}
	],
	webServer: {
		command: `pnpm exec vite build && pnpm exec vite preview --host 127.0.0.1 --port ${PORT} --strictPort`,
		url: `http://127.0.0.1:${PORT}/`,
		reuseExistingServer: !process.env.CI,
		timeout: 600_000
	}
});
