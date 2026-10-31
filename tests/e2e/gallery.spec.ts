// Milestone M2: the gallery scrubs the N = 15 circuit from setup to the
// four-peak distribution, with the simulation running in a Web Worker.

import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const GALLERY = '/dev/gallery';

async function openGallery(page: Page): Promise<string[]> {
	const errors: string[] = [];
	page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
	page.on('pageerror', (e) => errors.push(e.message));
	await page.goto(GALLERY);
	await expect(page.locator('.qte-backend')).toHaveAttribute('data-backend', 'worker');
	await expect(page.locator('.qte-backend')).toHaveAttribute('data-ready', 'true');
	return errors;
}

const litCells = (page: Page) => page.locator('.qte-cell');
const playhead = (page: Page) => page.getByRole('slider', { name: 'Circuit position' });

test('the prerendered gallery already shows the opening state before JavaScript', async ({
	request
}) => {
	const html = await (await request.get(GALLERY)).text();
	expect(html.split('data-cell=').length - 1).toBe(1);
	expect(html).toContain('1 of 256 cells have probability');
	expect(html).toContain('aria-valuenow="-1"');
});

test('moves the simulation into a Web Worker and scrubs stage by stage', async ({ page }) => {
	const errors = await openGallery(page);
	await expect(litCells(page)).toHaveCount(1);

	await playhead(page).focus();
	await page.keyboard.press('PageDown'); // setup: X on q4
	await expect(page.locator('[data-cell="0,1"]')).toHaveCount(1);
	await expect(litCells(page)).toHaveCount(1);

	await page.keyboard.press('PageDown'); // superposition
	await expect(litCells(page)).toHaveCount(16);
	for (const x of [0, 5, 15]) await expect(page.locator(`[data-cell="${x},1"]`)).toHaveCount(1);

	await page.keyboard.press('PageDown'); // modular exponentiation: the staircase
	for (const [x, y] of [
		[0, 1],
		[1, 7],
		[2, 4],
		[3, 13],
		[4, 1]
	]) {
		await expect(page.locator(`[data-cell="${x},${y}"]`)).toHaveCount(1);
	}

	await page.keyboard.press('End'); // after the inverse QFT: the four peaks
	await expect(playhead(page)).toHaveAttribute('aria-valuenow', '20');
	await expect(litCells(page)).toHaveCount(16);
	for (const x of [0, 4, 8, 12]) {
		for (const y of [1, 4, 7, 13]) {
			await expect(page.locator(`[data-cell="${x},${y}"]`)).toHaveCount(1);
		}
	}

	await page.keyboard.press('Home');
	await expect(playhead(page)).toHaveAttribute('aria-valuenow', '-1');
	await page.keyboard.press('ArrowRight');
	await expect(playhead(page)).toHaveAttribute('aria-valuenow', '0');
	expect(errors).toEqual([]);
});

test('dragging across the circuit moves the playhead', async ({ page }) => {
	await openGallery(page);
	// The wires scroll beneath a fixed label gutter: drag within the visible part.
	const box = (await page.locator('.qte-circuit-scroll').boundingBox())!;
	await page.mouse.move(box.x + 30, box.y + box.height / 2);
	await page.mouse.down();
	// Past the right edge: the playhead clamps at the end, and the pointer is captured.
	await page.mouse.move(box.x + box.width + 400, box.y + box.height / 2, { steps: 8 });
	await page.mouse.up();
	await expect(playhead(page)).toHaveAttribute('aria-valuenow', '20');
	await expect(litCells(page)).toHaveCount(16);
});

test('measuring samples the four peaks and tallies them', async ({ page }) => {
	await openGallery(page);
	await page.getByRole('button', { name: 'Measure 100 times' }).click();
	const histogram = page
		.locator('.qte-chart', { hasText: 'Measuring the counting register' })
		.locator('.qte-chart-summary');
	await expect(histogram).toContainText('After 100 measurements');
	await page.getByRole('button', { name: 'Measure once' }).click();
	await expect(histogram).toContainText('After 101 measurements');
	await expect(histogram).not.toContainText(' 1 seen');
});

test('switching to the 15-qubit N = 21 circuit uses the worker and the Canvas grid', async ({
	page
}) => {
	const errors = await openGallery(page);
	await page.getByRole('combobox', { name: 'Circuit' }).selectOption('rsa21');
	await expect(page.locator('.qte-circuit-title')).toContainText('N = 21');
	await expect(page.locator('.qte-backend')).toHaveAttribute('data-ready', 'true');
	await expect(page.locator('.qte-grid-frame canvas')).toHaveCount(1);
	await playhead(page).focus();
	await page.keyboard.press('End');
	await expect(page.locator('.qte-circuit-status')).toContainText(
		'After H on q9 · Inverse quantum Fourier transform'
	);
	expect(errors).toEqual([]);
});

test('the grid reads out cells from the keyboard', async ({ page }) => {
	await openGallery(page);
	await playhead(page).focus();
	await page.keyboard.press('End');
	// Wait for the final frame before reading the grid.
	await expect(page.locator('.qte-circuit-status')).toContainText('Inverse quantum');
	await expect(page.locator('[data-cell="4,13"]')).toHaveCount(1);
	await page.getByRole('application', { name: /Joint state/ }).focus();
	// The first key press lands on the most probable cell (counting 0, target 1).
	await page.keyboard.press('ArrowRight');
	for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowRight');
	const tip = page.locator('.qte-grid-wrap .qte-tip');
	await expect(tip).toContainText('Counting 4, target 1');
	await expect(tip).toContainText('1/16');
	await page.keyboard.press('PageDown');
	await expect(tip).toContainText('Counting 4, target 5');
	await page.keyboard.press('Escape');
	await expect(tip).toHaveCount(0);
});

test('has no serious or critical accessibility violations', async ({ page }) => {
	await openGallery(page);
	const results = await new AxeBuilder({ page })
		.withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
		.analyze();
	const serious = results.violations.filter(
		(v) => v.impact === 'serious' || v.impact === 'critical'
	);
	expect(serious.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
});
