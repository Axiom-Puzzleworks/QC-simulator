// Milestone M4: modules 3 and 4 in a real browser.

import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const QUBIT = '/projects/quantum-threat-explorer/meet-the-qubit';
const CIRCUITS = '/projects/quantum-threat-explorer/building-circuits';

function watchErrors(page: Page): string[] {
	const errors: string[] = [];
	page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
	page.on('pageerror', (e) => errors.push(e.message));
	return errors;
}

async function seriousViolations(page: Page): Promise<string[]> {
	const results = await new AxeBuilder({ page })
		.withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
		.analyze();
	return results.violations
		.filter((v) => v.impact === 'serious' || v.impact === 'critical')
		.map((v) => `${v.id}: ${v.help}`);
}

test.describe('module 3: meet the qubit', () => {
	test('prerendered HTML has the lesson, its maths and the starting states', async ({
		request
	}) => {
		const html = await (await request.get(QUBIT)).text();
		expect(html).toContain('What this means for the board');
		expect(html.split('<math').length - 1).toBeGreaterThanOrEqual(15);
		expect(html).toContain('P(0) = 75.0%, P(1) = 25.0%');
		expect(html).toContain('In step: the paths add up');
	});

	test('the Bloch sphere responds to presets, keys, dragging and measurement', async ({ page }) => {
		const errors = watchErrors(page);
		await page.goto(QUBIT);
		// Wait for hydration: an input changed before it is lost.
		await page.waitForLoadState('networkidle');
		const readout = page.locator('#qte-bloch-readout');

		await page.getByRole('button', { name: '|1⟩' }).click();
		await expect(readout).toContainText('P(0) = 0%, P(1) = 100%');

		await page.getByRole('application', { name: /Qubit state/ }).focus();
		// Up turns theta 15 degrees at a time: six presses from |1> reach the equator.
		for (let i = 0; i < 6; i++) await page.keyboard.press('ArrowUp');
		await expect(readout).toContainText('θ = 90°');

		// Drag the handle up to the top of the sphere: towards |0>.
		const svg = page.locator('.qte-bloch-frame svg');
		const box = (await svg.boundingBox())!;
		await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
		await page.mouse.down();
		await page.mouse.move(box.x + box.width / 2, box.y + box.height * 0.16, { steps: 6 });
		await page.mouse.up();
		const p0 = Number((await readout.textContent())!.match(/P\(0\) = ([\d.]+)%/)![1]);
		expect(p0).toBeGreaterThan(90);

		await page.getByRole('button', { name: '|+⟩' }).click();
		await page.getByRole('button', { name: 'Measure', exact: true }).click();
		await expect(page.locator('.qte-measure-result')).toContainText('measuring destroyed the mix');
		await expect(readout).toContainText('100%');
		await page.getByRole('button', { name: 'Restore' }).click();
		await expect(readout).toContainText('P(0) = 50.0%');
		await page.getByRole('button', { name: 'Measure 100 copies' }).click();
		await expect(page.locator('.qte-measure-result')).toContainText('100 identical copies');
		expect(errors).toEqual([]);
	});

	test('interference: opposite phases cancel outcome 0 completely', async ({ page }) => {
		await page.goto(QUBIT);
		// Wait for hydration: an input changed before it is lost.
		await page.waitForLoadState('networkidle');
		await page.getByRole('slider', { name: /Delay one path/ }).fill('180');
		await expect(page.locator('.qte-verdict')).toContainText('the two paths cancel');
		await page.getByRole('button', { name: 'In step' }).click();
		await expect(page.locator('.qte-verdict')).toContainText('every time');
	});

	test('entanglement: the pair always agrees; independent coins do not', async ({ page }) => {
		await page.goto(QUBIT);
		// Wait for hydration: an input changed before it is lost.
		await page.waitForLoadState('networkidle');
		// The buttons work only once the page's code has loaded; under a busy full run a
		// first click can otherwise land on the prerendered HTML and do nothing.
		await page.waitForLoadState('networkidle');
		await page.getByRole('button', { name: 'Measure 100 pairs' }).click();
		await expect(page.locator('.qte-entangle-result')).toContainText('agreed in 100 of 100');
		await page.getByRole('button', { name: 'Two independent coins' }).click();
		await page.getByRole('button', { name: 'Measure 100 pairs' }).click();
		await expect(page.locator('.qte-entangle-result')).toContainText('about half');
	});

	test('no serious accessibility violations', async ({ page }) => {
		await page.goto(QUBIT);
		// Wait for hydration: an input changed before it is lost.
		await page.waitForLoadState('networkidle');
		await page.getByRole('button', { name: 'Measure 100 pairs' }).click();
		expect(await seriousViolations(page)).toEqual([]);
	});
});

test.describe('module 4: building circuits', () => {
	const gate = (page: Page, label: string) =>
		page
			.locator('.qte-palette button')
			.filter({ has: page.locator('.visually-hidden', { hasText: new RegExp(`^${label}:`) }) });
	const wire = (page: Page, w: number) => page.locator(`[data-wire="${w}"]`);
	const solved = (page: Page) => page.locator('.qte-solved');

	test('the three tasks, by choosing a gate then a wire', async ({ page }) => {
		const errors = watchErrors(page);
		await page.goto(CIRCUITS);
		// Wait for hydration: an input changed before it is lost.
		await page.waitForLoadState('networkidle');

		await gate(page, 'H').click();
		await wire(page, 0).click();
		await expect(solved(page)).toBeVisible();

		await page.getByRole('button', { name: 'Make an entangled pair' }).click();
		await gate(page, 'H').click();
		await wire(page, 0).click();
		await gate(page, 'CNOT').click();
		await expect(page.locator('.qte-prompt')).toContainText('choose the control wire');
		await wire(page, 0).click();
		await expect(page.locator('.qte-prompt')).toContainText('now choose the target wire');
		await wire(page, 1).click();
		await expect(solved(page)).toBeVisible();
		await expect(page.getByRole('list', { name: 'Steps' })).toContainText('CNOT from q0 to q1');

		await page.getByRole('button', { name: 'Undo' }).click();
		await expect(solved(page)).toHaveCount(0);
		await page.getByRole('button', { name: 'Redo' }).click();
		await expect(solved(page)).toBeVisible();
		expect(errors).toEqual([]);
	});

	test('dragging gates onto wires', async ({ page }) => {
		// A native drag cannot scroll the page, so palette and wires must both be on screen.
		await page.setViewportSize({ width: 1280, height: 1100 });
		await page.goto(CIRCUITS);
		// Wait for hydration: an input changed before it is lost.
		await page.waitForLoadState('networkidle');
		await page.getByRole('button', { name: 'Always measure 11' }).click();
		// Centred, so a sticky site masthead cannot cover the palette.
		await page.locator('.qte-palette').evaluate((el) => el.scrollIntoView({ block: 'center' }));
		await gate(page, 'X').dragTo(wire(page, 0));
		await expect(page.getByRole('list', { name: 'Steps' })).toContainText('X on q0');
		await page.locator('.qte-palette').evaluate((el) => el.scrollIntoView({ block: 'center' }));
		await gate(page, 'X').dragTo(wire(page, 1));
		await expect(solved(page)).toBeVisible();
	});

	test('free play on four qubits, scrubbing back through the circuit', async ({ page }) => {
		await page.goto(CIRCUITS);
		// Wait for hydration: an input changed before it is lost.
		await page.waitForLoadState('networkidle');
		await page.getByRole('button', { name: 'Free play' }).click();
		await page.getByRole('button', { name: 'More qubits' }).click();
		await expect(page.locator('.qte-qubits')).toContainText('4 qubits');
		await gate(page, 'X').click();
		await wire(page, 3).click();
		await gate(page, 'H').click();
		await wire(page, 0).click();
		await expect(page.locator('.qte-chart-summary').last()).toContainText(
			'16 basis states, 2 with'
		);
		await page.getByRole('slider', { name: 'Circuit position' }).focus();
		await page.keyboard.press('Home');
		await expect(page.locator('.qte-chart-summary').last()).toContainText('Largest: |0000⟩ 100%');
	});

	test('no serious accessibility violations', async ({ page }) => {
		await page.goto(CIRCUITS);
		// Wait for hydration: an input changed before it is lost.
		await page.waitForLoadState('networkidle');
		await gate(page, 'H').click();
		await wire(page, 0).click();
		expect(await seriousViolations(page)).toEqual([]);
	});
});
