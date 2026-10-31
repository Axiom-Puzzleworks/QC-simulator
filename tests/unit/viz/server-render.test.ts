// The site's rule: real content must be in the prerendered HTML, never only
// after JavaScript runs. These tests render each component on the server, as
// the prerender does, and check the picture and its text are already there.

import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { SHOR_PRESETS } from '../../../src/lib/quantum/algorithms/shor.ts';
import AmplitudeBars from '../../../src/lib/quantum/viz/AmplitudeBars.svelte';
import CircuitDiagram from '../../../src/lib/quantum/viz/CircuitDiagram.svelte';
import Histogram from '../../../src/lib/quantum/viz/Histogram.svelte';
import PhaseWheel from '../../../src/lib/quantum/viz/PhaseWheel.svelte';
import StateGrid from '../../../src/lib/quantum/viz/StateGrid.svelte';
import { ShorSession } from '../../../src/lib/quantum/worker/session.svelte.ts';

const count = (html: string, needle: string): number => html.split(needle).length - 1;

describe('server-rendered components show the real state', () => {
	const session = new ShorSession(SHOR_PRESETS.rsa15, { mode: 'ops', start: 'end' });

	it('the session computes its opening frame without a worker', () => {
		expect(session.backend).toBe('main-thread');
		expect(session.frames).toHaveLength(22);
		expect(session.afterOp).toBe(20);
		expect(Array.from(session.finalDistribution).filter((p) => p > 0.2)).toHaveLength(4);
	});

	it('StateGrid: the 16 lit cells of the final Shor state, with a text summary', () => {
		const { body } = render(StateGrid, {
			props: {
				title: 'Joint state',
				probabilities: session.frame.probabilities,
				phases: session.frame.phases,
				countingBits: 4,
				targetBits: 4
			}
		});
		expect(count(body, 'data-cell=')).toBe(16);
		expect(body).toContain('data-cell="4,7"');
		expect(body).toContain('16 of 256 cells have probability. Counting values: 0, 4, 8, 12.');
		expect(body).toContain('Target values: 1, 4, 7, 13.');
	});

	it('AmplitudeBars: one bar per possible outcome, labels, ticks and a summary', () => {
		const { body } = render(AmplitudeBars, {
			props: { title: 'Counting register', probabilities: session.finalDistribution, bits: 4 }
		});
		// Bars only where there is probability: 0, 4, 8 and 12 (chart style sheet).
		expect(count(body, '<path')).toBe(4);
		expect(body).toContain('>0100</text>');
		expect(body).toContain('>1/4</text>');
		expect(body.match(/qte-outcome[^"]*qte-possible/g)).toHaveLength(4);
		expect(body).toContain('16 basis states, 4 with any probability.');
		// No phases given: navy bars, and so no phase key.
		expect(body).not.toContain('qte-phase-key');
	});

	it('AmplitudeBars above 64 bars: no SVG bars, but the summary is still there', () => {
		const probabilities = new Float64Array(128).fill(1 / 128);
		const { body } = render(AmplitudeBars, { props: { title: 'Large', probabilities } });
		expect(body).toContain('<canvas');
		expect(body).toContain('128 basis states, 128 with any probability.');
	});

	it('Histogram: predicted outcomes, and observed tallies when given', () => {
		const counts = Uint32Array.from({ length: 16 }, (_, i) => (i % 4 === 0 ? 25 : 0));
		const { body } = render(Histogram, {
			props: { title: 'Measurements', distribution: session.finalDistribution, counts, bits: 4 }
		});
		expect(body).toContain('After 100 measurements: 0, 4, 8 and 12 seen 25 times each.');
		// Observed lines, each with its count above it.
		expect(count(body, 'class="qte-observed ')).toBe(4);
		expect(count(body, 'class="qte-observed-count')).toBe(4);
		expect(body).not.toContain('qte-chart-aside');
	});

	it('Histogram before measuring: the possible outcomes, a fixed axis and the counter', () => {
		const { body } = render(Histogram, {
			props: {
				title: 'Measurements',
				distribution: session.finalDistribution,
				bits: 4,
				axisTop: 0.5,
				successOf: (x: number) => x !== 0
			}
		});
		expect(body).toContain(
			'Four outcomes are possible, each with probability 1/4: 0, 4, 8 and 12.'
		);
		expect(body).toContain('>1/2</text>');
		expect(body).toContain('No measurements yet. Each one gives 0, 4, 8 or 12.');
		expect(body).toContain('outcomes 4, 8 and 12');
	});

	it('CircuitDiagram: every operation, stage headings and an accessible playhead', () => {
		const { body } = render(CircuitDiagram, {
			props: { circuit: session.circuit, afterOp: 4, title: 'Circuit' }
		});
		expect(count(body, 'class="qte-op')).toBe(21);
		expect(count(body, 'qte-future')).toBe(16);
		expect(body).toContain('role="slider"');
		expect(body).toContain('aria-valuenow="4"');
		expect(body).toContain('After H on q3 · Superposition');
		// The status names operations, not indices: register blocks by their label.
		expect(body).toContain('×7 mod 15');
		expect(body).toContain('×7');
		expect(body).toContain('mod 15');
	});

	it('PhaseWheel: the delivered, labelled phase key', () => {
		const { body } = render(PhaseWheel, { props: {} });
		expect(body).toContain('<img');
		expect(body).toContain('Phase colour key');
		expect(body).toContain('3π/2');
	});
});
