// Modules 3 and 4 rendered on the server, as the prerender does: every demo
// must show its real starting state in the HTML.

import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import BlochSphere from '../../../src/lib/quantum/viz/BlochSphere.svelte';
import InterferenceDemo from '../../../src/lib/quantum/lessons/qubit/InterferenceDemo.svelte';
import EntanglementDemo from '../../../src/lib/quantum/lessons/qubit/EntanglementDemo.svelte';
import GatePlayground from '../../../src/lib/quantum/lessons/playground/GatePlayground.svelte';
import CircuitDiagram from '../../../src/lib/quantum/viz/CircuitDiagram.svelte';
import MeetTheQubit from '../../../src/lib/quantum/lessons/meet-the-qubit.svx';
import BuildingCircuits from '../../../src/lib/quantum/lessons/building-circuits.svx';
import { op } from '../../../src/lib/quantum/core/circuit.ts';

const text = (html: string): string =>
	html
		.replace(/<!--[\s\S]*?-->/g, '')
		.replace(/<[^>]+>/g, ' ')
		.replace(/\s+/g, ' ')
		.replace(/ ([,.])/g, '$1');

describe('module 3 demos on the server', () => {
	it('Bloch sphere: the default state, its probabilities and the presets', () => {
		const body = text(render(BlochSphere, { props: {} }).body);
		expect(body).toContain('θ = 60°, phase π/4. P(0) = 75.0%, P(1) = 25.0%.');
		expect(body).toContain('|+i⟩');
		expect(body).toContain('Measure 100 copies');
	});

	it('Bloch sphere from a given state', () => {
		const body = text(render(BlochSphere, { props: { initial: { theta: Math.PI, phi: 0 } } }).body);
		expect(body).toContain('P(0) = 0%, P(1) = 100%');
	});

	it('interference starts in step: outcome 0 is certain', () => {
		const body = text(render(InterferenceDemo, { props: {} }).body);
		expect(body).toContain('In step: the paths add up. Outcome 0 every time.');
		expect(body).toContain('P(0) = 100% · the paths reinforce');
		expect(body).toContain('|0⟩ 100%');
	});

	it('entanglement starts as the Bell pair: 00 and 11 only', () => {
		const body = text(render(EntanglementDemo, { props: {} }).body);
		expect(body).toContain('Largest: |00⟩ 50.0%, |11⟩ 50.0%');
		expect(body).toContain('4 basis states, 2 with any probability');
	});
});

describe('module 4 playground on the server', () => {
	it('opens on the first task with an empty circuit', () => {
		const body = text(render(GatePlayground, { props: {} }).body);
		expect(body).toContain('Make a fair coin.');
		expect(body).toContain('Choose a gate, then a wire.');
		expect(body).toContain('Your circuit');
		expect(body).toContain('Largest: |0⟩ 100%');
	});

	it('the circuit status names no stage when the circuit has none', () => {
		const circuit = { qubits: 1, registers: [], stages: [], ops: [op.h(0)] };
		const body = text(render(CircuitDiagram, { props: { circuit, afterOp: 0 } }).body);
		expect(body).toContain('After H on q0');
		expect(body).not.toContain(' · ');
		expect(body).not.toContain('of 1, in');
	});
});

describe('lessons 3 and 4', () => {
	for (const [name, Lesson, minMaths] of [
		['meet-the-qubit', MeetTheQubit, 15],
		['building-circuits', BuildingCircuits, 8]
	] as const) {
		it(`${name}: board summary, maths, self-check and takeaway`, () => {
			const { body } = render(Lesson, { props: {} });
			const plain = text(body);
			expect(plain).toContain('What this means for the board');
			expect(plain).toContain('Check your understanding');
			expect(plain).toContain('What this means for you');
			expect(body.split('<math').length - 1).toBeGreaterThanOrEqual(minMaths);
		});
	}
});
