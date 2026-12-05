// Milestone M5: module 6 in a real browser.

import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const MODULE = '/projects/quantum-threat-explorer/shrinking-the-haystack';

test('prerendered HTML has the lesson and the starting state', async ({ request }) => {
	const html = await (await request.get(MODULE)).text();
	expect(html).toContain('What this means for the board');
	expect(html.split('<math').length - 1).toBeGreaterThanOrEqual(20);
	expect(html).toContain('the peak is at 6');
	expect(html).toContain('It is not AES.');
});

test('iterating to the best point, measuring the key, then overshooting', async ({ page }) => {
	const errors: string[] = [];
	page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
	page.on('pageerror', (e) => errors.push(e.message));
	await page.goto(MODULE);
	// Wait for hydration: an input changed before it is lost.
	await page.waitForLoadState('networkidle');
	const readouts = page.locator('.qte-readouts');
	await expect(readouts).toContainText('1.56%');

	await page.getByRole('button', { name: 'One more iteration' }).click();
	await expect(readouts).toContainText('13.5%');
	await page.getByRole('button', { name: 'Jump to the best' }).click();
	await expect(readouts).toContainText('99.7%');
	await expect(page.locator('.qte-rotation')).toContainText('almost straight up');

	// 99.7% per run: a wrong key would need astronomically bad luck twice over.
	for (let i = 0; i < 3 && !(await page.locator('.qte-found').count()); i++) {
		await page.getByRole('button', { name: 'Measure, then check the key' }).click();
	}
	await expect(page.locator('.qte-found')).toContainText('Measured key 101101');

	await page.getByRole('slider', { name: /Grover iterations/ }).fill('9');
	await expect(readouts).toContainText('47.5%');
	await expect(page.locator('.qte-overshoot')).toContainText('Past the best point');
	expect(errors).toEqual([]);
});

test('a 12-bit key: 50 iterations instead of 2,048 guesses, drawn with Canvas', async ({
	page
}) => {
	await page.goto(MODULE);
	// Wait for hydration: an input changed before it is lost.
	await page.waitForLoadState('networkidle');
	await page.getByLabel('Key size').selectOption('12');
	await page.getByRole('button', { name: 'Jump to the best' }).click();
	const readouts = page.locator('.qte-readouts');
	await expect(readouts).toContainText('>99.9%');
	await expect(readouts).toContainText('50');
	await expect(readouts).toContainText('2,048');
	await expect(page.locator('.qte-grover canvas')).toHaveCount(1);
});

test('no serious accessibility violations', async ({ page }) => {
	await page.goto(MODULE);
	// Wait for hydration: an input changed before it is lost.
	await page.waitForLoadState('networkidle');
	await page.getByRole('button', { name: 'Jump to the best' }).click();
	const results = await new AxeBuilder({ page })
		.withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
		.analyze();
	const serious = results.violations.filter(
		(v) => v.impact === 'serious' || v.impact === 'critical'
	);
	expect(serious.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
});
