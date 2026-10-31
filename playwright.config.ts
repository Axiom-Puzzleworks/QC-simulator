import { defineConfig, devices } from '@playwright/test';

// End-to-end tests run against the production static build served by
// `vite preview`, so they exercise exactly what Render will serve.
export default defineConfig({
	testDir: 'tests/e2e',
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	// One retry everywhere: a test that passes on retry is reported as "flaky" by
	// name rather than silently, and a real failure still fails twice. Locally the
	// suite often runs under load (the pre-push hook, a Cowork session).
	retries: 1,
	reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
	use: {
		baseURL: 'http://localhost:4173',
		trace: 'on-first-retry'
	},
	webServer: {
		command: 'npm run build && npm run preview -- --port 4173 --strictPort',
		port: 4173,
		reuseExistingServer: !process.env.CI,
		timeout: 180_000
	},
	projects: [
		{
			name: 'chromium',
			testIgnore: /(visual|reference)\.spec\.ts/,
			use: { ...devices['Desktop Chrome'] }
		},
		{
			// Screenshot comparison. Local only (npm run test:visual): font
			// rendering differs between Windows and the Linux CI runner, so the
			// committed baselines are for this machine. Reduced motion makes the
			// charts settle instantly, so screenshots are stable.
			name: 'visual',
			testMatch: /visual\.spec\.ts/,
			use: { ...devices['Desktop Chrome'], reducedMotion: 'reduce' }
		},
		{
			// Reference screenshots for the Cowork session (npm run visuals:references).
			// Local only: writes visuals/reference/*.png and asserts nothing.
			name: 'reference',
			testMatch: /reference\.spec\.ts/,
			use: { ...devices['Desktop Chrome'], reducedMotion: 'reduce' }
		}
	]
});
