// Server rendering of the module 0, 1, 2 and 7 components: the prerendered
// HTML must already carry the default numbers, before any script runs.

import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import glossary from '../../../src/lib/quantum/content/glossary.json';
import Term from '../../../src/lib/quantum/lessons/components/Term.svelte';
import EuclidLadder from '../../../src/lib/quantum/lessons/rsa/EuclidLadder.svelte';
import KeyBuilder from '../../../src/lib/quantum/lessons/rsa/KeyBuilder.svelte';
import PrimeMachine from '../../../src/lib/quantum/lessons/rsa/PrimeMachine.svelte';
import BoardActions from '../../../src/lib/quantum/lessons/scale/BoardActions.svelte';
import EstimatesPanel from '../../../src/lib/quantum/lessons/scale/EstimatesPanel.svelte';
import HndlTimeline from '../../../src/lib/quantum/lessons/scale/HndlTimeline.svelte';
import MemoryMountain from '../../../src/lib/quantum/lessons/scale/MemoryMountain.svelte';

describe('module 1 and 2 components', () => {
	it('the prime machine starts on 3 x 5 = 15 and scales to 617 digits', () => {
		const { body } = render(PrimeMachine);
		expect(body).toContain('>15</output>');
		expect(body).toContain('617');
		expect(body).toContain('2 × 10<sup>308</sup>');
	});

	it('the Euclid ladder for e = 3, phi = 8 has four rungs and gives d = 3', () => {
		const { body } = render(EuclidLadder, { props: { e: 3, phi: 8 } });
		// Four rungs, stepped through from the first.
		expect(body.match(/<li/g)).toHaveLength(4);
		expect(body).toContain('Step 1 of 4');
		expect(body).toContain('quotient 2');
		expect(body).toContain('Next step');
	});

	it('the key builder shows the brief’s key and working', () => {
		const { body } = render(KeyBuilder);
		// The public half shows only N and e; the factors are in the private half.
		const pub = body.slice(body.indexOf('Public key'), body.indexOf('Private key'));
		expect(pub).toContain('>15</dd>');
		expect(pub).not.toContain('3 × 5');
		expect(body).toContain('N = 3 × 5');
		expect(body).toContain('(p − 1)(q − 1) = 2 × 4');
		expect(body).toContain('3 × 3 = 9 = 1 mod 8');
		expect(body).toContain('That is a coincidence of the toy');
		expect(body).toContain('7³ = 343 = 22 × 15 + 13');
		expect(body).toContain('4 × 7 = 28 = 13');
	});
});

describe('module 0 and 7 components', () => {
	it('the timeline opens at risk, with arrival as an assumption', () => {
		const { body } = render(HndlTimeline);
		expect(body).toContain('At risk');
		// The verdict is announced as the reader moves the handles.
		expect(body).toMatch(/aria-live="polite">At risk/);
		expect(body).toContain('uncertain');
		expect(body).toContain('not a forecast');
	});

	it('the timeline offers example data in module 7', () => {
		const { body } = render(HndlTimeline, {
			props: { presets: [{ label: 'Mortgage records', years: 25 }] }
		});
		expect(body).toContain('Mortgage records: 25 yr');
	});

	it('the memory mountain carries the scaling table', () => {
		const { body } = render(MemoryMountain);
		for (const text of ['4 KB', '256 MB', '4 PB', 'You are here: 4 KB', '6,144 qubits']) {
			expect(body).toContain(text);
		}
		expect(body).toContain('beyond any');
		expect(body).toContain('physical memory');
		expect(body).toContain('30-qubit simulation');
		expect(body).toContain('A leading supercomputer');
		expect(body).toContain('El Capitan, about 6 PB');
		expect(body).toContain('about 10⁵⁰');
	});

	it('estimates show cited ranges, and the board card names the standards', () => {
		const panel = render(EstimatesPanel).body;
		for (const text of [
			'about 1,400 to 6,200',
			'about 1 million to 20 million',
			'about 8 hours to 5 days'
		]) {
			expect(panel).toContain(text);
		}
		expect(panel).toContain('Last reviewed: 4 December 2026');
		expect(panel).toContain('How to factor 2048 bit RSA integers');
		expect(panel).not.toContain('TBC');
		const card = render(BoardActions).body;
		expect(card).toContain('ML-KEM');
		expect(card).toContain('ML-DSA');
	});
});

describe('glossary', () => {
	it('every term has a unique id and a definition', () => {
		const ids = glossary.terms.map((t) => t.id);
		expect(new Set(ids).size).toBe(ids.length);
		for (const t of glossary.terms) expect(t.definition.length).toBeGreaterThan(20);
	});

	it('renders the definition into the page, described by the term', () => {
		const { body } = render(Term, { props: { id: 'qubit' } });
		expect(body).toContain('role="tooltip"');
		expect(body).toContain('aria-describedby');
		expect(body).toContain('A quantum bit.');
	});
});
