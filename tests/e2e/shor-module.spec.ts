// Milestone M3: module 5 end to end. Open the module, step through all eight
// stages, measure, and reach the decryption of 7. Measurements are genuinely
// random, so loops measure until the outcome a test needs appears; each has a
// bound far beyond any realistic run of bad luck.

import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const MODULE = '/projects/quantum-threat-explorer/breaking-the-key';

async function open(page: Page): Promise<string[]> {
	const errors: string[] = [];
	page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
	page.on('pageerror', (e) => errors.push(e.message));
	await page.goto(MODULE);
	await expect(page.locator('.qte-params')).toHaveAttribute('data-backend', 'worker');
	return errors;
}

const next = (page: Page, title: string) =>
	page.getByRole('button', { name: `Next: ${title}` }).click();
const stageButton = (page: Page, title: string) =>
	page.getByRole('navigation', { name: "Stages of Shor's algorithm" }).getByRole('button', {
		name: title
	});

/** Measure until the outcome satisfies `accept`. Returns the measured value. */
async function measureUntil(page: Page, accept: (x: number) => boolean): Promise<number> {
	const panel = page.locator('.qte-measure');
	const status = page.locator('.qte-measured');
	for (let attempt = 0; attempt < 80; attempt++) {
		// The measurement returns from the worker asynchronously: wait until the
		// count advances, so the status read is this measurement, not the last.
		const before = Number(await panel.getAttribute('data-measurements'));
		await page.getByRole('button', { name: /^Measure( again)?$/ }).click();
		await expect(panel).toHaveAttribute('data-measurements', String(before + 1));
		const match = (await status.textContent())?.match(/measured (\d+)/);
		const x = Number(match?.[1]);
		if (accept(x)) return x;
	}
	throw new Error('No acceptable measurement in 80 attempts');
}

test('the prerendered page contains the lesson, its maths and stage 1 before JavaScript', async ({
	request
}) => {
	const html = await (await request.get(MODULE)).text();
	expect(html).toContain('What this means for the board');
	expect(html.split('<math').length - 1).toBeGreaterThan(20);
	expect(html).toContain('Stage 1 of 8');
	expect(html.split('data-cell=').length - 1).toBe(1);
});

test('full journey: superposition to decryption of 7', async ({ page }) => {
	const errors = await open(page);
	await expect(page.locator('[data-cell="0,1"]')).toHaveCount(1);

	await next(page, 'Superposition');
	await expect(page.locator('.qte-cell')).toHaveCount(16);
	await next(page, 'Modular exponentiation');
	await expect(page.locator('[data-cell="3,13"]')).toHaveCount(1);
	await next(page, 'Inverse QFT');
	await expect(page.locator('[data-cell="4,7"]')).toHaveCount(1);
	await expect(page.locator('.qte-narration')).toContainText('0, 4, 8, 12 survive');
	await next(page, 'Measure');

	// Any of 4, 8 or 12 succeeds; 0 is the honest failure tested separately.
	await measureUntil(page, (x) => x !== 0);
	await next(page, 'Continued fractions');
	await expect(page.locator('.qte-result')).toContainText('Period found: r = 4');
	await next(page, 'Factors');
	await expect(page.locator('.qte-reveal')).toContainText('15 = 3 × 5');
	await next(page, 'Private key');
	await expect(page.locator('.qte-unlocked')).toContainText('The message was 7.');
	await expect(page.locator('.qte-unlocked')).toContainText('d = 3, is the real one');
	expect(errors).toEqual([]);
});

test('measuring 0 fails honestly, keeps later stages locked, and offers a retry', async ({
	page
}) => {
	await open(page);
	await stageButton(page, 'Measure').click();
	await measureUntil(page, (x) => x === 0);
	await next(page, 'Continued fractions');
	await expect(page.locator('.qte-failure')).toContainText(
		'This run failed: the measurement was 0.'
	);
	await expect(page.getByRole('button', { name: 'Next: Factors' })).toBeDisabled();
	await expect(stageButton(page, 'Factors')).toBeDisabled();
	await page.getByRole('button', { name: 'Run the circuit again' }).click();
	await expect(page.locator('.qte-ladder li').first()).toContainText('Measured');
});

test('base 14 always fails with the trivial factors', async ({ page }) => {
	await open(page);
	await page.locator('summary', { hasText: 'Change the base a' }).click();
	await page.getByRole('button', { name: 'Use a = 14' }).click();
	await expect(page.locator('.qte-params')).toContainText('a = 14');
	await stageButton(page, 'Measure').click();
	await measureUntil(page, (x) => x === 8);
	await next(page, 'Continued fractions');
	await next(page, 'Factors');
	await expect(page.locator('.qte-failure')).toContainText('the factors came out as 1 and N');
	await expect(page.getByRole('button', { name: 'Next: Private key' })).toBeDisabled();
});

test('running it 100 times reports both acceptance rules', async ({ page }) => {
	await open(page);
	await page.locator('summary', { hasText: 'Run it 100 times' }).click();
	await page.getByRole('button', { name: 'Run it 100 times' }).click();
	const table = page.locator('.qte-batch table');
	await expect(table).toContainText('Also try multiples of the period');
	await expect(table).toContainText('75.0%');
	await expect(table).toContainText('50.0%');
	await expect(table).toContainText('of 100');
});

test('the final stage has no serious accessibility violations', async ({ page }) => {
	// Scan the settled state: the stage strip's 300 ms colour fade is not what a reader sees.
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await open(page);
	await stageButton(page, 'Measure').click();
	await measureUntil(page, (x) => x !== 0);
	await next(page, 'Continued fractions');
	await next(page, 'Factors');
	await next(page, 'Private key');
	const results = await new AxeBuilder({ page })
		.withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
		.analyze();
	const serious = results.violations.filter(
		(v) => v.impact === 'serious' || v.impact === 'critical'
	);
	expect(serious.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
});
