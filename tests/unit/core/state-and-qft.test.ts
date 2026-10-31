import { describe, expect, it } from 'vitest';
import { TAU, expi, magnitudeSquared, phaseOf } from '../../../src/lib/quantum/core/complex.ts';
import { op, runCircuit, type Circuit } from '../../../src/lib/quantum/core/circuit.ts';
import { createRng } from '../../../src/lib/quantum/core/measure.ts';
import { inverseQftOps, qftOps } from '../../../src/lib/quantum/core/qft.ts';
import {
	MAX_QUBITS,
	StateVector,
	readRegister,
	register,
	registerQubits,
	writeRegister
} from '../../../src/lib/quantum/core/state-vector.ts';
import { applyDense, denseFourier, maxDifference, randomState } from '../helpers/dense.ts';

describe('complex helpers', () => {
	it('reads phases in [0, 2pi) and treats tiny amplitudes as phase 0', () => {
		expect(phaseOf(1, 0)).toBe(0);
		expect(phaseOf(0, 1)).toBeCloseTo(Math.PI / 2);
		expect(phaseOf(-1, 0)).toBeCloseTo(Math.PI);
		expect(phaseOf(0, -1)).toBeCloseTo((3 * Math.PI) / 2);
		expect(phaseOf(1e-14, -1e-14)).toBe(0);
		expect(phaseOf(1, -1e-18)).toBeLessThan(TAU);
		expect(magnitudeSquared(3, 4)).toBe(25);
	});

	it('gives exact values at multiples of pi/4 and accurate ones elsewhere', () => {
		expect(expi(Math.PI)).toEqual([-1, 0]);
		expect(expi(-Math.PI / 2)).toEqual([0, -1]);
		expect(expi(9 * (Math.PI / 4))).toEqual([Math.SQRT1_2, Math.SQRT1_2]);
		const [c, s] = expi(1);
		expect(c).toBeCloseTo(Math.cos(1), 15);
		expect(s).toBeCloseTo(Math.sin(1), 15);
	});
});

describe('StateVector', () => {
	it('starts in |0...0> with norm 1', () => {
		const sv = new StateVector(3);
		expect(sv.dimension).toBe(8);
		expect(sv.probability(0)).toBe(1);
		expect(sv.norm()).toBe(1);
		expect(sv.amplitude(0)).toEqual({ re: 1, im: 0 });
	});

	it('builds basis states and copies independently', () => {
		const sv = StateVector.basis(4, 9);
		expect(sv.probabilities()[9]).toBe(1);
		const copy = sv.clone();
		copy.re[9] = 0;
		expect(sv.re[9]).toBe(1);
		const target = new StateVector(4);
		target.copyFrom(sv);
		expect(target.re[9]).toBe(1);
		expect(() => target.copyFrom(new StateVector(2))).toThrow(RangeError);
	});

	it('normalises and reports phases', () => {
		const sv = new StateVector(1, new Float64Array([3, 0]), new Float64Array([0, 4]));
		sv.normalise();
		expect(sv.norm()).toBeCloseTo(1, 15);
		expect(Array.from(sv.phases())).toEqual([0, Math.PI / 2]);
		const zero = new StateVector(1, new Float64Array(2), new Float64Array(2));
		expect(() => zero.normalise()).toThrow(RangeError);
	});

	it('rejects invalid sizes and amplitudes', () => {
		expect(() => new StateVector(0)).toThrow(RangeError);
		expect(() => new StateVector(MAX_QUBITS + 1)).toThrow(RangeError);
		expect(() => new StateVector(2.5)).toThrow(RangeError);
		expect(() => new StateVector(2, new Float64Array(4))).toThrow(RangeError);
		expect(() => new StateVector(2, new Float64Array(3), new Float64Array(3))).toThrow(RangeError);
		expect(() => StateVector.basis(2, 4)).toThrow(RangeError);
	});
});

describe('registers', () => {
	const target = register('target', 4, 4);

	it('read and write a register inside a joint index (index = x + 16 * y)', () => {
		const index = 5 + 16 * 13;
		expect(readRegister(index, register('counting', 0, 4))).toBe(5);
		expect(readRegister(index, target)).toBe(13);
		expect(writeRegister(index, target, 7)).toBe(5 + 16 * 7);
		expect(registerQubits(target)).toEqual([4, 5, 6, 7]);
	});

	it('rejects impossible registers', () => {
		expect(() => register('r', -1, 2)).toThrow(RangeError);
		expect(() => register('r', 0, 0)).toThrow(RangeError);
		expect(() => register('r', 20, 8)).toThrow(RangeError);
	});
});

function circuitOf(qubits: number, ops: Circuit['ops']): Circuit {
	return { qubits, registers: [], stages: [], ops };
}

describe('quantum Fourier transform', () => {
	for (let t = 1; t <= 5; t++) {
		it(`QFT on ${t} qubits equals the DFT with e^(+2*pi*i*x*y/2^t)`, () => {
			const qubits = Array.from({ length: t }, (_, k) => k);
			const sv = randomState(t, createRng(t));
			const expected = applyDense(denseFourier(t, 1), sv);
			const { state } = runCircuit(circuitOf(t, qftOps(qubits)), { initial: sv });
			expect(maxDifference(state, expected)).toBeLessThan(1e-12);
		});

		it(`inverse QFT on ${t} qubits equals the DFT with e^(-2*pi*i*x*y/2^t)`, () => {
			const qubits = Array.from({ length: t }, (_, k) => k);
			const sv = randomState(t, createRng(100 + t));
			const expected = applyDense(denseFourier(t, -1), sv);
			const { state } = runCircuit(circuitOf(t, inverseQftOps(qubits)), { initial: sv });
			expect(maxDifference(state, expected)).toBeLessThan(1e-12);
		});
	}

	it('QFT followed by its inverse is the identity, on qubits that are not the lowest', () => {
		const sv = randomState(6, createRng(42));
		const qubits = [2, 3, 4, 5];
		const { state } = runCircuit(circuitOf(6, [...qftOps(qubits), ...inverseQftOps(qubits)]), {
			initial: sv
		});
		expect(maxDifference(state, sv)).toBeLessThan(1e-12);
	});

	it('matches the specification ordering: swaps first, then rotations and Hadamards', () => {
		const ops = inverseQftOps([0, 1, 2, 3], { stage: 'iqft' });
		expect(ops.slice(0, 2).map((o) => o.kind)).toEqual(['swap', 'swap']);
		expect(ops[2]).toMatchObject({ kind: 'single', gate: 'h', target: 0 });
		expect(ops[3]).toMatchObject({ kind: 'phase', target: 1, controls: [0], angle: -Math.PI / 2 });
		expect(ops[3].label).toBe('P(-π/2)');
		expect(ops.every((o) => o.stage === 'iqft')).toBe(true);
		// 2 swaps + 4 Hadamards + 6 controlled phases
		expect(ops).toHaveLength(12);
	});

	it('uses the op builders for every gate it emits', () => {
		expect(qftOps([0])).toEqual([op.h(0, { stage: undefined, label: 'H' })]);
	});
});
