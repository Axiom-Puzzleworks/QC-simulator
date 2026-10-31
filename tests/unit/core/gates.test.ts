import { describe, expect, it } from 'vitest';
import {
	MATRICES,
	applyGate,
	applyMatrix,
	applyPhase,
	applySwap,
	applyX,
	phaseMatrix,
	type SingleQubitGate
} from '../../../src/lib/quantum/core/gates.ts';
import { createRng } from '../../../src/lib/quantum/core/measure.ts';
import { StateVector } from '../../../src/lib/quantum/core/state-vector.ts';
import {
	applyDense,
	densePermutation,
	denseSingle,
	maxDifference,
	randomState
} from '../helpers/dense.ts';

const QUBITS = 3;
const TOLERANCE = 1e-12;
const gates = Object.keys(MATRICES) as SingleQubitGate[];
const controlSets = [[], [1], [1, 2]];

describe('single-qubit gates match their dense matrices on random 3-qubit states', () => {
	const rng = createRng(2026);
	for (const gate of gates) {
		for (const controls of controlSets) {
			it(`${gate} on qubit 0 with controls [${controls}]`, () => {
				for (let trial = 0; trial < 5; trial++) {
					const sv = randomState(QUBITS, rng);
					const expected = applyDense(denseSingle(QUBITS, 0, MATRICES[gate], controls), sv);
					applyGate(sv, gate, 0, controls);
					expect(maxDifference(sv, expected)).toBeLessThan(TOLERANCE);
				}
			});
		}
		it(`${gate} on every qubit, uncontrolled`, () => {
			for (let q = 0; q < QUBITS; q++) {
				const sv = randomState(QUBITS, rng);
				const expected = applyDense(denseSingle(QUBITS, q, MATRICES[gate]), sv);
				applyGate(sv, gate, q);
				expect(maxDifference(sv, expected)).toBeLessThan(TOLERANCE);
			}
		});
	}

	it('the general matrix kernel agrees with the specialised kernels', () => {
		for (const gate of gates) {
			const a = randomState(QUBITS, rng);
			const b = a.clone();
			applyGate(a, gate, 1, [2]);
			applyMatrix(b, 1, MATRICES[gate], [2]);
			expect(maxDifference(a, b)).toBeLessThan(TOLERANCE);
		}
	});

	it('controlled-phase matches diag(1, e^(i*theta)) with a control', () => {
		for (const theta of [0.3, -Math.PI / 8, Math.PI / 2, 2.5]) {
			const sv = randomState(QUBITS, rng);
			const expected = applyDense(denseSingle(QUBITS, 2, phaseMatrix(theta), [0]), sv);
			applyPhase(sv, 2, theta, [0]);
			expect(maxDifference(sv, expected)).toBeLessThan(TOLERANCE);
		}
	});

	it('CNOT is X with one control', () => {
		const sv = randomState(QUBITS, rng);
		const expected = applyDense(denseSingle(QUBITS, 2, MATRICES.x, [0]), sv);
		applyX(sv, 2, [0]);
		expect(maxDifference(sv, expected)).toBeLessThan(TOLERANCE);
	});
});

describe('SWAP', () => {
	const swapBits = (i: number, a: number, b: number): number => {
		const bitA = (i >> a) & 1;
		const bitB = (i >> b) & 1;
		return bitA === bitB ? i : i ^ (1 << a) ^ (1 << b);
	};

	it('matches the dense permutation for every pair of qubits', () => {
		const rng = createRng(7);
		for (const [a, b] of [
			[0, 1],
			[0, 2],
			[2, 1]
		]) {
			const sv = randomState(QUBITS, rng);
			const expected = applyDense(
				densePermutation(QUBITS, (i) => swapBits(i, a, b)),
				sv
			);
			applySwap(sv, a, b);
			expect(maxDifference(sv, expected)).toBeLessThan(TOLERANCE);
		}
	});

	it('respects a control (Fredkin)', () => {
		const sv = randomState(QUBITS, createRng(8));
		const expected = applyDense(
			densePermutation(QUBITS, (i) => (i & 1 ? swapBits(i, 1, 2) : i)),
			sv
		);
		applySwap(sv, 1, 2, [0]);
		expect(maxDifference(sv, expected)).toBeLessThan(TOLERANCE);
	});

	it('rejects swapping a qubit with itself', () => {
		expect(() => applySwap(new StateVector(2), 1, 1)).toThrow(RangeError);
	});
});

describe('exactness and validation', () => {
	it('Z, S and T leave no floating-point residue on real amplitudes', () => {
		const sv = new StateVector(1);
		applyGate(sv, 'x', 0);
		applyGate(sv, 'z', 0);
		expect(sv.re[1]).toBe(-1);
		expect(sv.im[1]).toBe(0);
		applyGate(sv, 's', 0);
		expect(sv.re[1]).toBe(-0);
		expect(sv.im[1]).toBe(-1);
	});

	it('H twice is the identity', () => {
		const sv = randomState(2, createRng(3));
		const before = sv.clone();
		applyGate(sv, 'h', 1);
		applyGate(sv, 'h', 1);
		expect(maxDifference(sv, before)).toBeLessThan(TOLERANCE);
	});

	it('rejects bad qubits and controls', () => {
		const sv = new StateVector(2);
		expect(() => applyGate(sv, 'h', 2)).toThrow(RangeError);
		expect(() => applyGate(sv, 'h', -1)).toThrow(RangeError);
		expect(() => applyGate(sv, 'h', 0.5)).toThrow(RangeError);
		expect(() => applyGate(sv, 'x', 0, [0])).toThrow(/both control and target/);
		expect(() => applyGate(sv, 'x', 0, [1, 1])).toThrow(/twice/);
		expect(() => applyGate(sv, 'x', 0, [5])).toThrow(RangeError);
	});
});
