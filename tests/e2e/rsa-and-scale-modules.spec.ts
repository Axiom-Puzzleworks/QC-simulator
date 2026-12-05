// Milestone M6: modules 0, 1, 2 and 7 in a real browser.

import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const EXPLORER = '/projects/quantum-threat-explorer';
const PAGES = [
	'why-you-are-here',
	'locks-made-of-numbers',
	'your-own-tiny-rsa-key',
	'the-scale-wall'
];

test('prerendered HTML has each lesson and its default numbers', async ({ request }) => {
	const html = async (slug: string) => (await request.get(`${EXPLORER}/${slug}`)).text();
	for (const slug of PAGES) expect(await html(slug)).toContain('What this means for the board');
	expect(await html('why-you-are-here')).toContain('5 years after your earliest assumed arrival');
	expect(await html('locks-made-of-numbers')).toContain('617');
	const m2 = await html('your-own-tiny-rsa-key');
	expect(m2).toContain('343 = 22 × 15 + 13');
	expect(m2).toContain('3 × 3 = 9 = 1 mod 8');
	const m7 = await html('the-scale-wall');
	expect(m7).toContain('256 MB');
	expect(m7).toContain('You are here: 4 KB');
	expect(m7).not.toContain('TBC');
	expect(m7).toContain('disallow them after 2035');
});

test('module 0: a longer shelf life is exposed, a shorter one is not', async ({ page }) => {
	await page.goto(`${EXPLORER}/why-you-are-here`);
	const summary = page.locator('.qte-chart-summary');
	await expect(summary).toContainText('At risk');
	await page.getByLabel('How long the data must stay secret').fill('2');
	await expect(summary).toContainText('Not exposed under these assumptions');
});

test('module 1: splitting the product by trial division', async ({ page }) => {
	await page.goto(`${EXPLORER}/locks-made-of-numbers`);
	await page.getByLabel('First prime').selectOption('11');
	await page.getByLabel('Second prime').selectOption('13');
	await expect(page.locator('.qte-product')).toHaveText('143');
	await page.getByRole('button', { name: 'Now split 143 back' }).click();
	await expect(page.locator('.qte-reverse')).toContainText(
		'Found after 10 divisions: 143 = 11 × 13.'
	);
});

test('module 2: build a key, then encrypt 2 by hand', async ({ page }) => {
	const errors: string[] = [];
	page.on('pageerror', (e) => errors.push(e.message));
	await page.goto(`${EXPLORER}/your-own-tiny-rsa-key`);
	await expect(page.locator('.qte-key-panel')).toContainText('3 × 3 = 9 = 1 mod 8');
	const answer = page.getByLabel(/What is C\?/);
	await answer.fill('5');
	await page.getByRole('button', { name: 'Check' }).click();
	await expect(page.locator('.qte-exercise')).toContainText('Not quite');
	await answer.fill('8');
	await page.getByRole('button', { name: 'Check' }).click();
	await expect(page.locator('.qte-exercise')).toContainText('Right.');

	// A different key: p = 5, q = 11 gives N = 55, phi = 40, and e = 3 gives d = 27.
	await page.getByLabel('Prime p').selectOption('5');
	await page.getByLabel('Prime q').selectOption('11');
	await expect(page.locator('.qte-key-panel')).toContainText('N = 5 × 11');
	await expect(page.locator('.qte-key-panel')).toContainText('55');
	await expect(page.locator('.qte-key-panel')).toContainText('3 × 27 = 81 = 1 mod 40');
	expect(errors).toEqual([]);
});

test('module 7: the final check produces a summary', async ({ page }) => {
	await page.goto(`${EXPLORER}/the-scale-wall`);
	const quiz = page.locator('.qte-final');
	const right = [
		'Multiplying two large primes is easy',
		'Interference: wrong answers cancel',
		'Halves its effective strength',
		'Every extra qubit doubles the memory',
		'Data that must stay secret for many years'
	];
	for (const label of right) await quiz.getByLabel(new RegExp(label)).check();
	await quiz.getByRole('button', { name: 'Check my answers' }).click();
	await expect(quiz).toContainText('You scored 5 of 5.');
	await expect(quiz.locator('pre')).toContainText('ML-KEM');
});

test('module 7: the 24-qubit experiment is gated, then runs in a worker', async ({ page }) => {
	await page.goto(`${EXPLORER}/the-scale-wall`);
	const build = page.getByRole('button', { name: 'Build 24 qubits' });
	await expect(build).toBeDisabled();
	await page.getByLabel('I understand this tab may pause').check();
	await build.click();
	const status = page.locator('[data-stress-status]');
	await expect(status).toHaveAttribute('data-stress-status', 'done', { timeout: 30_000 });
	await expect(status).toContainText('256 MB of memory');
	await expect(status).toContainText('1 in 16,777,216');
});

for (const slug of PAGES) {
	test(`no serious accessibility violations: ${slug}`, async ({ page }) => {
		await page.goto(`${EXPLORER}/${slug}`);
		const results = await new AxeBuilder({ page })
			.withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
			.analyze();
		const serious = results.violations.filter((v) =>
			['serious', 'critical'].includes(v.impact ?? '')
		);
		expect(serious, JSON.stringify(serious.map((v) => [v.id, v.nodes[0]?.target]))).toEqual([]);
	});
}
