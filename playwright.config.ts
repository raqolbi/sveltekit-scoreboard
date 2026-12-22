import { defineConfig } from '@playwright/test';

export default defineConfig({
	testDir: 'tests',
	testMatch: '**/*.e2e.ts',
	use: { baseURL: 'http://localhost:4173' },
	// Results in the terminal, plus an HTML report in playwright-report/
	// (`npx playwright show-report` opens it; GitHub keeps it when a test fails).
	reporter: [['list'], ['html', { open: 'never' }]],
	// Two servers: the fake API, then the built site pointed at it.
	webServer: [
		{
			command: 'node tests/fake-api.ts',
			url: 'http://127.0.0.1:8099/scores?board=easy',
			env: { PORT: '8099' }
		},
		{
			command: 'npm run build && node build',
			port: 4173,
			env: {
				PORT: '4173',
				ORIGIN: 'http://localhost:4173',
				SCOREBOARD_API_URL: 'http://127.0.0.1:8099'
			}
		}
	]
});
