// Phase 7 accessibility audit (docs/IMPLEMENTATION_PLAN.md, phase 7 task 3).
//
// 1. Keyboard pass: on every page, Tab through every stop. Each one must have
//    an accessible name and must look different when focused (an outline, a
//    ring, a shadow or a colour change on it or inside it).
// 2. Axe in the interactive states the first-load scan cannot see: each stage
//    of module 5, a solved playground, Grover past its peak, the finished
//    Euclid ladder, the final check, and the phone layouts.

import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { EXPLORER_PATH, modulePath, modules } from '../../src/lib/quantum/modules';

const paths = [EXPLORER_PATH, ...modules.map((m) => modulePath(m.slug))];

async function serious(page: Page): Promise<string[]> {
	const results = await new AxeBuilder({ page })
		.withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
		.analyze();
	return results.violations
		.filter((v) => v.impact === 'serious' || v.impact === 'critical')
		.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`);
}

/** Tab through the page; report stops with no name or no visible focus change. */
async function keyboardPass(page: Page): Promise<{ stops: number; problems: string[] }> {
	await page.evaluate(() => {
		(document.activeElement as HTMLElement | null)?.blur();
		window.scrollTo(0, 0);
	});
	const problems: string[] = [];
	const seen = new Set<string>();
	let stops = 0;
	for (let i = 0; i < 400; i++) {
		await page.keyboard.press('Tab');
		const result = await page.evaluate(() => {
			const el = document.activeElement as HTMLElement | SVGElement | null;
			if (!el || el === document.body) return { done: true } as const;
			const props = [
				'outline-style',
				'outline-width',
				'outline-color',
				'box-shadow',
				'stroke',
				'stroke-width',
				'background-color',
				'border-color',
				'fill',
				'color',
				'text-decoration-line'
			];
			const signature = (): string => {
				const parts: string[] = [];
				for (const node of [el, ...el.querySelectorAll('*')].slice(0, 60)) {
					const cs = getComputedStyle(node);
					parts.push(props.map((p) => cs.getPropertyValue(p)).join(';'));
				}
				return parts.join('|');
			};
			const focused = signature();
			const path: string[] = [];
			for (let n: Element | null = el; n && n !== document.body; n = n.parentElement) {
				const index = n.parentElement ? [...n.parentElement.children].indexOf(n) : 0;
				path.push(`${n.tagName}:${index}`);
			}
			const key = path.join('<');
			const name =
				el.getAttribute('aria-label') ??
				(el.getAttribute('aria-labelledby')
					? document.getElementById(el.getAttribute('aria-labelledby')!)?.textContent
					: null) ??
				(el instanceof HTMLInputElement && el.labels?.length ? el.labels[0].textContent : null) ??
				el.textContent;
			// A range input draws its focus ring on the thumb, which computed styles
			// cannot see: it is compared as pixels instead, below.
			const range = el instanceof HTMLInputElement && el.type === 'range';
			if (range) el.setAttribute('data-audit-range', key);
			el.blur();
			const blurred = signature();
			el.focus();
			const desc = `${el.tagName.toLowerCase()}${el.getAttribute('role') ? `[role=${el.getAttribute('role')}]` : ''} "${(name ?? '').trim().slice(0, 40)}"`;
			return {
				done: false,
				key,
				desc,
				range,
				named: !!name?.trim(),
				visible: focused !== blurred
			} as const;
		});
		if (result.done) break;
		if (seen.has(result.key)) break; // wrapped round to the start
		seen.add(result.key);
		stops++;
		if (!result.named) problems.push(`no accessible name: ${result.desc}`);
		if (result.range) {
			const input = page.locator(`[data-audit-range="${result.key}"]`);
			const focused = await input.screenshot({ animations: 'disabled' });
			await input.evaluate((el) => (el as HTMLElement).blur());
			const blurred = await input.screenshot({ animations: 'disabled' });
			await input.evaluate((el) => (el as HTMLElement).focus());
			if (focused.equals(blurred)) problems.push(`no visible focus: ${result.desc}`);
		} else if (!result.visible) problems.push(`no visible focus: ${result.desc}`);
	}
	return { stops, problems };
}

for (const path of paths) {
	test(`keyboard pass: ${path}`, async ({ page }) => {
		test.setTimeout(60_000);
		await page.goto(path);
		const { stops, problems } = await keyboardPass(page);
		expect(stops).toBeGreaterThan(3);
		expect(problems).toEqual([]);
	});
}

test.describe('axe in interactive states', () => {
	// Scan settled states: mid-transition colours are not what a reader sees.
	test.use({ reducedMotion: 'reduce' });

	test('module 5, every stage', async ({ page }) => {
		test.setTimeout(90_000);
		await page.goto(modulePath('breaking-the-key'));
		await expect(page.locator('.qte-params')).toHaveAttribute('data-backend', 'worker');
		const next = (t: string) => page.getByRole('button', { name: `Next: ${t}` }).click();
		for (const t of ['Superposition', 'Modular exponentiation', 'Inverse QFT', 'Measure']) {
			await next(t);
			expect(await serious(page)).toEqual([]);
		}
		// Measure until the run succeeds: a measurement of 0 locks the later stages.
		for (let i = 0; i < 40; i++) {
			await page.getByRole('button', { name: /^Measure( again)?$/ }).click();
			const status = page.locator('.qte-measured');
			await expect(status).toContainText('You measured');
			const x = Number((await status.textContent())?.match(/measured (\d+)/)?.[1]);
			if (x !== 0) break;
		}
		expect(await serious(page)).toEqual([]);
		for (const t of ['Continued fractions', 'Factors', 'Private key']) {
			await next(t);
			expect(await serious(page)).toEqual([]);
		}
	});

	test('module 4 solved, and module 2 ladder finished', async ({ page }) => {
		await page.goto(modulePath('building-circuits'));
		await page.getByRole('button', { name: 'Make an entangled pair' }).click();
		await page.getByRole('button', { name: /^H:/ }).click();
		await page.locator('[data-wire="0"]').click();
		await page.getByRole('button', { name: /^CNOT:/ }).click();
		await page.locator('[data-wire="0"]').click();
		await page.locator('[data-wire="1"]').click();
		await expect(page.locator('.qte-solved')).toBeVisible();
		expect(await serious(page)).toEqual([]);

		await page.goto(modulePath('your-own-tiny-rsa-key'));
		for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Next step' }).click();
		await expect(page.locator('.qte-ladder-result')).toBeVisible();
		await page.getByRole('button', { name: 'Decrypt' }).click();
		expect(await serious(page)).toEqual([]);
	});

	test('module 6 past the peak, and module 7 final check answered', async ({ page }) => {
		await page.goto(modulePath('shrinking-the-haystack'));
		await page.getByRole('slider', { name: 'Grover iterations' }).fill('9');
		await page.getByRole('button', { name: 'Measure, then check the key' }).click();
		expect(await serious(page)).toEqual([]);

		await page.goto(modulePath('the-scale-wall'));
		const quiz = page.locator('.qte-final');
		for (const fieldset of await quiz.locator('fieldset').all()) {
			await fieldset.locator('input').first().check();
		}
		await quiz.getByRole('button', { name: 'Check my answers' }).click();
		expect(await serious(page)).toEqual([]);
	});

	test.describe('on a phone', () => {
		test.use({ viewport: { width: 375, height: 812 } });
		for (const path of paths) {
			test(`phone: ${path}`, async ({ page }) => {
				await page.goto(path);
				expect(await serious(page)).toEqual([]);
				// Nothing may push the page sideways on a phone.
				const overflow = await page.evaluate(
					() => document.documentElement.scrollWidth - document.documentElement.clientWidth
				);
				expect(overflow).toBeLessThanOrEqual(0);
			});
		}
	});
});
