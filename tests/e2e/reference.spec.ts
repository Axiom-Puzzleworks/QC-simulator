// Reference screenshots for the Cowork visuals session: what is already built,
// so its designs refine the real components instead of starting from nothing.
// LOCAL ONLY. Run `npm run visuals:references` to refresh visuals/reference/
// after a visible change. These are captures, not assertions.

import { expect, test, type Locator, type Page } from '@playwright/test';

const OUT = 'visuals/reference';
const EXPLORER = '/projects/quantum-threat-explorer';

async function shot(target: Locator | Page, name: string): Promise<void> {
	await target.screenshot({ path: `${OUT}/${name}.png` });
}

/** Measure in module 5 until the outcome is one that succeeds (4, 8 or 12). */
async function measureSuccess(page: Page): Promise<void> {
	const panel = page.locator('.qte-measure');
	for (let i = 0; i < 80; i++) {
		const before = Number(await panel.getAttribute('data-measurements'));
		await page.getByRole('button', { name: /^Measure( again)?$/ }).click();
		await expect(panel).toHaveAttribute('data-measurements', String(before + 1));
		const x = Number(
			(await page.locator('.qte-measured').textContent())?.match(/measured (\d+)/)?.[1]
		);
		if (x !== 0) return;
	}
}

test.describe('desktop, 1280 wide', () => {
	test.use({ viewport: { width: 1280, height: 900 } });

	test('pages and layout', async ({ page }) => {
		await page.goto(EXPLORER);
		await shot(page, 'page-landing');
		await shot(page.locator('.standin-masthead'), 'site-masthead-local-stand-in');
		await page.goto(`${EXPLORER}/why-you-are-here`);
		await shot(page, 'page-module');
	});

	test('modules 0, 1 and 2 components', async ({ page }) => {
		await page.goto(`${EXPLORER}/why-you-are-here`);
		await shot(page.locator('.qte-hndl'), 'm0-hndl-timeline');
		await page.goto(`${EXPLORER}/locks-made-of-numbers`);
		await page.getByRole('button', { name: 'Now split 15 back' }).click();
		await shot(page.locator('.qte-machine'), 'm1-prime-machine');
		await page.goto(`${EXPLORER}/your-own-tiny-rsa-key`);
		await shot(page.locator('.qte-key-panel'), 'm2-key-panel');
		await shot(page.locator('.qte-ladder-wrap'), 'm2-euclid-ladder');
		await shot(page.locator('.qte-dial').first(), 'm2-clock-dial');
	});

	test('module 7 components', async ({ page }) => {
		await page.goto(`${EXPLORER}/the-scale-wall`);
		await shot(
			page.locator('.qte-chart', { hasText: 'The memory mountain' }),
			'm7-memory-mountain'
		);
		await shot(page.locator('.qte-estimates'), 'm7-estimates-timeline');
		await shot(page.locator('.qte-board-card'), 'm7-board-card');
	});

	test('module 5 components', async ({ page }) => {
		await page.goto(`${EXPLORER}/breaking-the-key`);
		await expect(page.locator('.qte-params')).toHaveAttribute('data-backend', 'worker');
		await shot(page.locator('.qte-stages'), 'm5-stage-strip');
		const grid = page.locator('.qte-chart', { has: page.locator('.qte-grid-frame') });
		const next = (t: string) => page.getByRole('button', { name: `Next: ${t}` }).click();
		await shot(grid, 'm5-state-grid-1-setup');
		await next('Superposition');
		await shot(grid, 'm5-state-grid-2-superposition');
		await next('Modular exponentiation');
		await shot(grid, 'm5-state-grid-3-modexp');
		await next('Inverse QFT');
		await shot(grid, 'm5-state-grid-4-after-iqft');
		await shot(page.locator('.qte-circuit'), 'm5-circuit');
		await shot(page.locator('.qte-phase-wheel'), 'phase-wheel');
		await next('Measure');
		await measureSuccess(page);
		await shot(
			page.locator('.qte-chart', { hasText: 'What a measurement can give' }),
			'm5-histogram'
		);
		await next('Continued fractions');
		await shot(page.locator('.qte-cases'), 'm5-continued-fractions');
		await next('Factors');
		await shot(page.locator('.qte-walkthrough .panel'), 'm5-factors');
		await next('Private key');
		await shot(page.locator('.qte-walkthrough .panel'), 'm5-private-key');
	});

	test('modules 3 and 4 components', async ({ page }) => {
		await page.goto(`${EXPLORER}/meet-the-qubit`);
		await shot(page.locator('.qte-bloch'), 'm3-bloch-sphere');
		await page.getByRole('button', { name: 'Opposite' }).click();
		await shot(page.locator('.qte-interference'), 'm3-interference');
		await page.getByRole('button', { name: 'Measure 100 pairs' }).click();
		await shot(page.locator('.qte-entangle'), 'm3-entanglement');

		await page.goto(`${EXPLORER}/building-circuits`);
		await page.getByRole('button', { name: 'Make an entangled pair' }).click();
		const gate = (label: string) =>
			page
				.locator('.qte-palette button')
				.filter({ has: page.locator('.visually-hidden', { hasText: new RegExp(`^${label}:`) }) });
		await gate('H').click();
		await page.locator('[data-wire="0"]').click();
		await gate('CNOT').click();
		await page.locator('[data-wire="0"]').click();
		await page.locator('[data-wire="1"]').click();
		await shot(page.locator('.qte-playground'), 'm4-gate-playground');
	});

	test('module 6 components', async ({ page }) => {
		await page.goto(`${EXPLORER}/shrinking-the-haystack`);
		await page.getByRole('button', { name: 'Jump to the best' }).click();
		await shot(page.locator('.qte-grover-charts .qte-chart'), 'm6-amplitude-bars');
		await shot(page.locator('.qte-rotation'), 'm6-rotation');
		await shot(page.locator('.qte-effective'), 'm6-effective-bits');
		await shot(page.locator('.qte-grover-setup'), 'm6-toy-cipher-pairs');
	});

	test('the live Axiom-verity.com masthead, for context (skipped if unreachable)', async ({
		page
	}) => {
		try {
			await page.goto('https://axiom-verity.com/', { timeout: 20_000 });
			const header = page.locator('header').first();
			await header.waitFor({ timeout: 10_000 });
			await shot(header, 'site-masthead-live-axiom-verity');
		} catch {
			test.skip(true, 'axiom-verity.com was not reachable');
		}
	});
});

test.describe('phone, 375 wide', () => {
	test.use({ viewport: { width: 375, height: 812 } });

	test('modules 5 and 4 on a phone', async ({ page }) => {
		await page.goto(`${EXPLORER}/breaking-the-key`);
		await expect(page.locator('.qte-params')).toHaveAttribute('data-backend', 'worker');
		await page.locator('.qte-walkthrough').scrollIntoViewIfNeeded();
		await shot(page, 'mobile-m5-walkthrough');
		const step = page.getByRole('button', { name: 'Next stage' });
		for (let i = 0; i < 4; i++) await step.click();
		await measureSuccess(page);
		await shot(
			page.locator('.qte-chart', { hasText: 'What a measurement can give' }),
			'mobile-m5-histogram'
		);
		await step.click();
		await shot(page.locator('.qte-cases'), 'mobile-m5-continued-fractions');
		await page.goto(`${EXPLORER}/building-circuits`);
		await page.locator('.qte-playground').scrollIntoViewIfNeeded();
		await shot(page, 'mobile-m4-playground');
		await page.goto(`${EXPLORER}/why-you-are-here`);
		await shot(page.locator('.qte-hndl'), 'mobile-m0-hndl-timeline');
		await page.goto(`${EXPLORER}/the-scale-wall`);
		await shot(
			page.locator('.qte-chart', { hasText: 'The memory mountain' }),
			'mobile-m7-memory-mountain'
		);
	});
});
