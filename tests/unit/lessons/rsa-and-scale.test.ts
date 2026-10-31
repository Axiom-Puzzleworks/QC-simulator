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
		expect(body).toContain('3 × 10<sup>308</sup>');
	});

	it('the Euclid ladder for e = 3, phi = 8 has four rungs and gives d = 3', () => {
		const { body } = render(EuclidLadder, { props: { e: 3, phi: 8 } });
		expect(body.match(/<tr>/g)).toHaveLength(5);
		expect(body).toContain('3 × 3 − 8 × 1 = 1');
		expect(body).toContain('d = 3');
	});

	it('the key builder shows the brief’s key and working', () => {
		const { body } = render(KeyBuilder);
		expect(body).toContain('N = 3 × 5 = 15');
		expect(body).toContain('φ(N) = (3 − 1) × (5 − 1) = 8');
		expect(body).toContain('343 = 22 × 15 + 13');
		expect(body).toContain('e and d happen to be equal');
		expect(body).toContain('4 × 7 = 28 → 13');
	});
});

describe('module 0 and 7 components', () => {
	it('the timeline opens at risk, with arrival as an assumption', () => {
		const { body } = render(HndlTimeline);
		expect(body).toContain('At risk');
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
		expect(body).toContain('1,851 digits long');
	});

	it('estimates show TBC until they are cited, and the board card names the standards', () => {
		expect(render(EstimatesPanel).body).toContain('not yet reviewed (TBC)');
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
