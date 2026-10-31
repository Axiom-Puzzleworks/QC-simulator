import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { EXPLORER_PATH, modulePath, modules } from '../../src/lib/quantum/modules';

const paths = [EXPLORER_PATH, ...modules.map((m) => modulePath(m.slug))];

for (const path of paths) {
	test.describe(path, () => {
		test('prerendered HTML contains the heading before any JavaScript runs', async ({
			request
		}) => {
			const response = await request.get(path);
			expect(response.status()).toBe(200);
			const html = await response.text();
			expect(html).toMatch(/<h1[^>]*>[^<]+/);
			expect(html).toContain('Simulated on your device');
		});

		test('makes no request to any other host and logs no errors', async ({ page, baseURL }) => {
			const origin = new URL(baseURL!).origin;
			const foreign: string[] = [];
			const errors: string[] = [];
			page.on('request', (r) => {
				const url = r.url();
				if (!url.startsWith(origin) && !url.startsWith('data:')) foreign.push(url);
			});
			// Content-security-policy violations and hydration failures surface here.
			page.on('console', (m) => {
				if (m.type() === 'error') errors.push(m.text());
			});
			page.on('pageerror', (e) => errors.push(e.message));
			await page.goto(path);
			await page.waitForLoadState('networkidle');
			expect(foreign).toEqual([]);
			expect(errors).toEqual([]);
		});

		test('has no serious or critical accessibility violations', async ({ page }) => {
			await page.goto(path);
			const results = await new AxeBuilder({ page })
				.withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
				.analyze();
			const serious = results.violations.filter(
				(v) => v.impact === 'serious' || v.impact === 'critical'
			);
			expect(serious.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
		});
	});
}

test('the local root redirects to the explorer, at the same path as on the live site', async ({
	page
}) => {
	await page.goto('/');
	await expect(page).toHaveURL(new RegExp(`${EXPLORER_PATH}$`));
	await expect(page.locator('h1')).toContainText('RSA key');
});

test('explorer styles are scoped: nothing outside .qte picks up explorer tokens', async ({
	page
}) => {
	await page.goto(EXPLORER_PATH);
	const outside = await page.evaluate(() =>
		getComputedStyle(document.body).getPropertyValue('--qte-motion-fast').trim()
	);
	const inside = await page.evaluate(() =>
		getComputedStyle(document.querySelector('.qte')!).getPropertyValue('--qte-motion-fast').trim()
	);
	expect(outside).toBe('');
	expect(inside).not.toBe('');
});

test('unknown paths return the 404 page', async ({ page }) => {
	const response = await page.goto('/no-such-page');
	expect(response?.status()).toBe(404);
});
