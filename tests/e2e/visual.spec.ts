// Visual regression for the phase 2 components. LOCAL ONLY: run with
// `npm run test:visual`; refresh baselines after an intended change with
// `npm run test:visual -- --update-snapshots`. CI skips this file because the
// baselines are rendered with this machine's fonts (playwright.config.ts).

import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 900 });
	await page.goto('/dev/gallery');
	await expect(page.locator('.qte-backend')).toHaveAttribute('data-ready', 'true');
});

const options = { maxDiffPixelRatio: 0.01 };

test('circuit diagram at the start and at the end', async ({ page }) => {
	const circuit = page.locator('.qte-circuit');
	await expect(circuit).toHaveScreenshot('circuit-start.png', options);
	await page.getByRole('slider', { name: 'Circuit position' }).focus();
	await page.keyboard.press('End');
	await expect(page.locator('.qte-circuit-status')).toContainText(
		'After H on q3 · Inverse quantum Fourier transform'
	);
	await expect(circuit).toHaveScreenshot('circuit-end.png', options);
});

test('state grid at each stage', async ({ page }) => {
	const grid = page.locator('.qte-chart', { has: page.locator('.qte-grid-frame') });
	const slider = page.getByRole('slider', { name: 'Circuit position' });
	await slider.focus();
	for (const [name, cells] of [
		['grid-1-setup', 1],
		['grid-2-superposition', 16],
		['grid-3-modexp', 16]
	] as const) {
		await page.keyboard.press('PageDown');
		await expect(page.locator('.qte-cell')).toHaveCount(cells);
		await expect(grid).toHaveScreenshot(`${name}.png`, options);
	}
	await page.keyboard.press('End');
	await expect(page.locator('[data-cell="4,7"]')).toHaveCount(1);
	await expect(grid).toHaveScreenshot('grid-4-after-iqft.png', options);
});

test('phase wheel, bars and histogram', async ({ page }) => {
	await expect(page.locator('.qte-phase-wheel')).toHaveScreenshot('phase-wheel.png', options);
	await page.getByRole('slider', { name: 'Circuit position' }).focus();
	await page.keyboard.press('End');
	const bars = page.locator('.qte-chart', { hasText: 'Counting register at this point' });
	await expect(bars).toHaveScreenshot('amplitude-bars-end.png', options);
	const histogram = page.locator('.qte-chart', { hasText: 'Measuring the counting register' });
	await expect(histogram).toHaveScreenshot('histogram-predicted.png', options);
});

test('Bloch sphere, default state', async ({ page }) => {
	const bloch = page.locator('.qte-bloch');
	await bloch.scrollIntoViewIfNeeded();
	await expect(bloch.locator('#qte-bloch-readout')).toContainText('θ = 60°');
	await expect(bloch).toHaveScreenshot('bloch-default.png', options);
});
