// Module 5: the Shor walkthrough's captions, panels and lesson, rendered on the
// server exactly as the prerender does.

import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { createKey } from '../../../src/lib/quantum/algorithms/rsa-toy.ts';
import {
	SHOR_PRESETS,
	buildOrderFindingCircuit,
	postProcess,
	runOrderFinding
} from '../../../src/lib/quantum/algorithms/shor.ts';
import { FAILURE_TEXT } from '../../../src/lib/quantum/lessons/shor/failures.ts';
import { STAGE_TITLES, narrate } from '../../../src/lib/quantum/lessons/shor/narration.ts';
import ContinuedFractionLadder from '../../../src/lib/quantum/lessons/shor/ContinuedFractionLadder.svelte';
import FactorPanel from '../../../src/lib/quantum/lessons/shor/FactorPanel.svelte';
import KeyPanel from '../../../src/lib/quantum/lessons/shor/KeyPanel.svelte';
import OrderTable from '../../../src/lib/quantum/lessons/shor/OrderTable.svelte';
import PeriodCases from '../../../src/lib/quantum/lessons/shor/PeriodCases.svelte';
import { runCircuit } from '../../../src/lib/quantum/core/circuit.ts';
import { marginalFrom } from '../../../src/lib/quantum/worker/engine.ts';
import ShorWalkthrough from '../../../src/lib/quantum/lessons/shor/ShorWalkthrough.svelte';
import Lesson from '../../../src/lib/quantum/lessons/breaking-the-key.svx';

const spec = SHOR_PRESETS.rsa15;
const text = (html: string): string =>
	html
		.replace(/<!--[\s\S]*?-->/g, '')
		.replace(/<[^>]+>/g, ' ')
		.replace(/\s+/g, ' ')
		// Tags became spaces above; punctuation straight after a tag had none.
		.replace(/ ([,.])/g, '$1');

describe('stage captions follow the actual parameters', () => {
	const dist15 = runOrderFinding(spec).distribution;

	it('has eight stages, four quantum and four classical', () => {
		expect(STAGE_TITLES).toHaveLength(8);
		expect(STAGE_TITLES[4]).toBe('Measure');
	});

	it('describes the N = 15, a = 7 rhythm and peaks', () => {
		expect(narrate(1, spec, dist15)).toContain('all 16 values');
		expect(narrate(2, spec, dist15)).toContain('repeats 1, 7, 4, 13');
		expect(narrate(3, spec, dist15)).toContain('only counting values 0, 4, 8, 12 survive');
		for (let s = 0; s < 8; s++) expect(narrate(s, spec, dist15).length).toBeGreaterThan(40);
	});

	it('stays true for another base and for N = 21', () => {
		const p14 = { ...spec, a: 14 };
		const d14 = runOrderFinding(p14).distribution;
		expect(narrate(2, p14, d14)).toContain('repeats 1, 14');
		expect(narrate(3, p14, d14)).toContain('0, 8 survive');
		const d21 = runOrderFinding(SHOR_PRESETS.rsa21).distribution;
		const caption = narrate(3, SHOR_PRESETS.rsa21, d21);
		expect(caption).toContain('171');
		expect(caption).toContain('sharp but not perfect');
	});

	it('explains every failure in plain English', () => {
		for (const f of Object.values(FAILURE_TEXT)) {
			expect(f.title).toMatch(/^This run failed/);
			expect(f.body.length).toBeGreaterThan(40);
		}
	});
});

describe('Shor panels render the specification numbers', () => {
	it('ladder for a measurement of 8: 1/2, then the multiple 4', () => {
		const body = text(
			render(ContinuedFractionLadder, { props: { outcome: postProcess(8, spec), params: spec } })
				.body
		);
		expect(body).toContain('8/16 = 0.5000');
		expect(body).toContain('7^2 mod 15 = 4, not 1. Try the next multiple, 4.');
		expect(body).toContain('7^4 mod 15 = 1, which is 1. The period is 4.');
		expect(body).toContain('Period found: r = 4, as a multiple');
	});

	it('ladder for a measurement of 0: an honest failure', () => {
		const body = text(
			render(ContinuedFractionLadder, { props: { outcome: postProcess(0, spec), params: spec } })
				.body
		);
		expect(body).toContain('This run failed: the measurement was 0.');
	});

	it('factors: gcd(3, 15) = 3 and gcd(5, 15) = 5', () => {
		const body = text(
			render(FactorPanel, { props: { outcome: postProcess(4, spec), params: spec } }).body
		);
		expect(body).toContain('7^2 mod 15 = 4');
		expect(body).toContain('gcd(4 − 1, 15) = gcd(3, 15) = 3');
		expect(body).toContain('gcd(4 + 1, 15) = gcd(5, 15) = 5');
		expect(body).toContain('15 = 3 × 5');
	});

	it('factors with a = 14: the trivial-root failure', () => {
		const p14 = { ...spec, a: 14 };
		const body = text(
			render(FactorPanel, { props: { outcome: postProcess(8, p14), params: p14 } }).body
		);
		expect(body).toContain('That is 15 − 1, which is −1 modulo 15.');
		expect(body).toContain('This run failed: the factors came out as 1 and N.');
	});

	it('key: phi = 8, d = 3, and 13^3 mod 15 = 7', () => {
		const body = text(
			render(KeyPanel, {
				props: { factors: [3, 5], key: createKey(3, 5, 3), message: 7, ciphertext: 13 }
			}).body
		);
		expect(body).toContain('φ(15) = (3 − 1) × (5 − 1) = 8');
		expect(body).toContain('d = 3');
		expect(body).toContain('13^3 mod 15 = 7');
		expect(body).toContain('The lock is open.');
	});

	it('order table: every base, with a = 14 failing', () => {
		const body = text(
			render(OrderTable, { props: { N: 15, selected: 7, onselect: () => {} } }).body
		);
		expect(body).toContain('Fails: trivial factors');
		expect(body).toContain('In use');
		expect(body.match(/Use a = /g)).toHaveLength(6);
	});
});

describe('from a measurement to the period: every case at once', () => {
	it('shows the four outcomes, their checks and both success rates', () => {
		const circuit = buildOrderFindingCircuit(spec);
		const distribution = marginalFrom(runCircuit(circuit).state.probabilities(), circuit.counting);
		const body = text(
			render(PeriodCases, {
				props: { params: spec, distribution, measured: 4, onselect: () => {} }
			}).body
		);
		expect(body).toContain('This run measured 4');
		expect(body).toContain('4/16 = 0.25');
		expect(body).toContain('7⁴ = 1 · passes');
		expect(body).toContain('7² ≠ 1 · fails');
		expect(body).toContain('multiple r = 4 · passes');
		expect(body).toContain('via the multiple');
		expect(body).toContain('no information; try again');
		expect(body).toContain('Success rate 75% with the multiple check, 50% without.');
	});
});

describe('module 5 on the server', () => {
	it('the walkthrough opens on stage 1 with the real state', () => {
		const { body } = render(ShorWalkthrough, { props: {} });
		expect(body.split('data-cell=').length - 1).toBe(1);
		expect(body).toContain('data-cell="0,1"');
		expect(text(body)).toContain('Stage 1 of 8 · Setup');
		expect(text(body)).toContain('the target register is set to 1');
	});

	it('the lesson contains its board summary, MathML maths, self-check and takeaway', () => {
		const { body } = render(Lesson, { props: {} });
		const plain = text(body);
		expect(plain).toContain('What this means for the board');
		expect(plain).toContain('What this means for you');
		expect(plain).toContain('Check your understanding');
		expect(body.split('<math').length - 1).toBeGreaterThan(20);
		expect(body).toContain('display="block"');
		expect(body).not.toContain('\\(');
	});
});
