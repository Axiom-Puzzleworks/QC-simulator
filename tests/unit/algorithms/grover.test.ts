// Grover's search and the Toy-4 cipher. The probabilities are the numbers in
// visuals/BRIEF.md section 6 (module 6).

import { describe, expect, it } from 'vitest';
import {
	applyDiffusionGates,
	buildGroverCircuit,
	classicalExpectedTries,
	diffusionGateOps,
	effectiveBits,
	groverState,
	optimalIterations,
	rotationAngle,
	successProbability
} from '../../../src/lib/quantum/algorithms/grover.ts';
import {
	MAX_KEY_BITS,
	MIN_KEY_BITS,
	SBOX,
	demoKey,
	encrypt,
	fittingKeys,
	keyBits,
	keyFits,
	knownPairs,
	roundKey
} from '../../../src/lib/quantum/algorithms/toy-cipher.ts';
import { applyOp, op, runCircuit } from '../../../src/lib/quantum/core/circuit.ts';
import { createRng } from '../../../src/lib/quantum/core/measure.ts';
import { applyInversionAboutMean, applyPhaseOracle } from '../../../src/lib/quantum/core/oracle.ts';
import { StateVector } from '../../../src/lib/quantum/core/state-vector.ts';
import { maxDifference, randomState } from '../helpers/dense.ts';

describe('Toy-4 cipher', () => {
	it('uses a permutation S-box and is one-to-one for every key', () => {
		expect(new Set(SBOX).size).toBe(16);
		for (let key = 0; key < 64; key++) {
			const blocks = new Set(Array.from({ length: 16 }, (_, b) => encrypt(b, key, 6)));
			expect(blocks.size).toBe(16);
		}
	});

	it('has fixed test vectors for the 6-bit demonstration key', () => {
		expect(demoKey(6)).toBe(0b101101);
		expect(keyBits(demoKey(6), 6)).toBe('101101');
		expect(encrypt(0x0, demoKey(6), 6)).toBe(0x1);
		expect(encrypt(0x9, demoKey(6), 6)).toBe(0x0);
		expect(roundKey(0b101101, 6, 0)).toBe(0b1101);
	});

	it('gives every key size from 4 to 12 bits known pairs that only the secret key fits', () => {
		for (let n = MIN_KEY_BITS; n <= MAX_KEY_BITS; n++) {
			const pairs = knownPairs(demoKey(n), n);
			const fits = fittingKeys(n, pairs);
			expect(fits.reduce((a, b) => a + b, 0)).toBe(1);
			expect(fits[demoKey(n)]).toBe(1);
			expect(keyFits(demoKey(n), n, pairs)).toBe(true);
		}
	});

	it('rejects out-of-range keys, blocks and sizes', () => {
		expect(() => encrypt(16, 0, 6)).toThrow(RangeError);
		expect(() => encrypt(0, 64, 6)).toThrow(RangeError);
		expect(() => encrypt(0, 0, 3)).toThrow(RangeError);
		expect(() => demoKey(13)).toThrow(RangeError);
	});
});

describe('Grover iteration counts and probabilities', () => {
	it('matches the brief for a 6-bit key: 6 iterations, 99.7%, then overshoot', () => {
		expect(optimalIterations(64)).toBe(6);
		expect(classicalExpectedTries(64)).toBe(32);
		const table = Array.from({ length: 9 }, (_, k) => (successProbability(64, k) * 100).toFixed(1));
		expect(table).toEqual(['1.6', '13.5', '34.4', '59.1', '81.6', '96.4', '99.7', '90.7', '71.8']);
		expect(rotationAngle(64)).toBeCloseTo(Math.asin(1 / 8), 15);
	});

	it('scales as the square root: 4,096 keys need 50 iterations, not 2,048 guesses', () => {
		expect(optimalIterations(4096)).toBe(50);
		expect(classicalExpectedTries(4096)).toBe(2048);
		expect(optimalIterations(4)).toBe(1);
		expect(effectiveBits(128)).toBe(64);
		expect(effectiveBits(256)).toBe(128);
		expect(() => rotationAngle(4, 0)).toThrow(RangeError);
	});

	it('the simulated state matches the formula at every iteration', () => {
		const n = 6;
		const marked = fittingKeys(n, knownPairs(demoKey(n), n));
		for (let k = 0; k <= 10; k++) {
			const sv = groverState(n, marked, k);
			expect(sv.probability(demoKey(n))).toBeCloseTo(successProbability(64, k), 12);
			expect(Math.abs(sv.norm() - 1)).toBeLessThan(1e-12);
		}
	});

	it('the displayed circuit gives the same state as the fast kernels', () => {
		const n = 5;
		const marked = fittingKeys(n, knownPairs(demoKey(n), n));
		const circuit = buildGroverCircuit(n, marked, 3);
		expect(circuit.stages.map((s) => s.id)).toEqual([
			'superposition',
			'iter-1',
			'iter-2',
			'iter-3'
		]);
		expect(circuit.ops.filter((o) => o.kind === 'oracle')).toHaveLength(3);
		const { state } = runCircuit(circuit);
		expect(maxDifference(state, groverState(n, marked, 3))).toBeLessThan(1e-12);
		expect(() => buildGroverCircuit(n, marked, -1)).toThrow(RangeError);
	});
});

describe('oracle and diffusion kernels', () => {
	it('inversion about the mean equals the textbook gates H X (MCZ) X H, up to a sign', () => {
		for (const n of [1, 2, 3, 4]) {
			const a = randomState(n, createRng(n));
			const b = a.clone();
			applyInversionAboutMean(a);
			applyDiffusionGates(b);
			for (let i = 0; i < a.dimension; i++) {
				expect(b.re[i]).toBeCloseTo(-a.re[i], 12);
				expect(b.im[i]).toBeCloseTo(-a.im[i], 12);
			}
		}
		expect(diffusionGateOps(3)).toHaveLength(13);
	});

	it('the oracle flips exactly the marked amplitudes', () => {
		const sv = randomState(3, createRng(9));
		const before = sv.clone();
		const marked = Uint8Array.from([0, 0, 1, 0, 0, 0, 0, 1]);
		applyPhaseOracle(sv, marked);
		for (let i = 0; i < 8; i++) expect(sv.re[i]).toBe(marked[i] ? -before.re[i] : before.re[i]);
		expect(() => applyPhaseOracle(sv, [1, 0])).toThrow(RangeError);
	});

	it('oracle and diffusion operations must cover the whole register', () => {
		const sv = new StateVector(3);
		expect(() => applyOp(sv, op.diffusion([0, 1]))).toThrow(/all 3 qubits/);
		expect(() => applyOp(sv, op.oracle([2, 1, 0], new Uint8Array(8)))).toThrow(/all 3 qubits/);
	});
});
