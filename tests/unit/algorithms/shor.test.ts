// Every number here comes from the specification ("Quantum RSA Cracking
// Specification.docx") or from visuals/BRIEF.md section 5, which quotes it.

import { describe, expect, it } from 'vitest';
import { createRng, sampleIndex } from '../../../src/lib/quantum/core/measure.ts';
import { readRegister } from '../../../src/lib/quantum/core/state-vector.ts';
import {
	SHOR_PRESETS,
	buildOrderFindingCircuit,
	modularMultiplicationTable,
	orderTable,
	postProcess,
	runOrderFinding,
	successProbability,
	targetQubits,
	validateShorParameters
} from '../../../src/lib/quantum/algorithms/shor.ts';
import { modPow } from '../../../src/lib/quantum/algorithms/number-theory.ts';

const spec = SHOR_PRESETS.rsa15;
const TOLERANCE = 1e-12;

/** Lit cells of a state as "counting,target" -> probability. */
function litCells(probabilities: Float64Array): Map<string, number> {
	const cells = new Map<string, number>();
	probabilities.forEach((p, i) => {
		if (p > TOLERANCE) cells.set(`${i & 15},${i >> 4}`, p);
	});
	return cells;
}

describe('the N = 15, a = 7 circuit', () => {
	const circuit = buildOrderFindingCircuit(spec);
	const run = runOrderFinding(spec, 'stages');
	const byStage = new Map(run.snapshots.map((s) => [s.stage, s.state]));

	it('has 8 qubits: counting q0-q3 and target q4-q7', () => {
		expect(circuit.qubits).toBe(8);
		expect(circuit.counting).toEqual({ name: 'counting', offset: 0, size: 4 });
		expect(circuit.target).toEqual({ name: 'target', offset: 4, size: 4 });
		expect(new Float64Array(2 ** circuit.qubits).byteLength * 2).toBe(4096); // 4 KB
	});

	it('uses the controlled multipliers 7, 4, 1, 1 and skips the identities', () => {
		expect(circuit.multipliers).toEqual([7, 4, 1, 1]);
		const modexp = circuit.ops.filter((o) => o.stage === 'modexp');
		expect(modexp.map((o) => o.kind)).toEqual([
			'permutation',
			'permutation',
			'identity',
			'identity'
		]);
		expect(modexp.map((o) => o.label)).toEqual([
			'×7 mod 15',
			'×4 mod 15',
			'×1 mod 15',
			'×1 mod 15'
		]);
	});

	it('runs the stages in the specification order', () => {
		expect(run.snapshots.map((s) => s.stage)).toEqual([
			undefined,
			'setup',
			'superposition',
			'modexp',
			'iqft'
		]);
	});

	it('setup: one lit cell at counting 0, target 1', () => {
		const cells = litCells(byStage.get('setup')!.probabilities());
		expect([...cells]).toEqual([['0,1', 1]]);
	});

	it('superposition: counting 0-15 at target 1, each 1/16', () => {
		const cells = litCells(byStage.get('superposition')!.probabilities());
		expect(cells.size).toBe(16);
		for (let x = 0; x < 16; x++) expect(cells.get(`${x},1`)).toBeCloseTo(1 / 16, 12);
	});

	it('modular exponentiation: the staircase x -> 7^x mod 15, cycling 1, 7, 4, 13', () => {
		const cells = litCells(byStage.get('modexp')!.probabilities());
		expect(cells.size).toBe(16);
		const cycle = [1, 7, 4, 13];
		for (let x = 0; x < 16; x++) {
			expect(modPow(7, x, 15)).toBe(cycle[x % 4]);
			expect(cells.get(`${x},${cycle[x % 4]}`)).toBeCloseTo(1 / 16, 12);
		}
	});

	it('after the inverse QFT: counting 0, 4, 8, 12 crossed with target 1, 4, 7, 13, each 1/16', () => {
		const cells = litCells(run.state.probabilities());
		expect(cells.size).toBe(16);
		for (const x of [0, 4, 8, 12]) {
			for (const y of [1, 4, 7, 13]) expect(cells.get(`${x},${y}`)).toBeCloseTo(1 / 16, 12);
		}
	});

	it('after the inverse QFT: the phases recorded in the visuals brief', () => {
		// Phase in quarter turns (multiples of pi/2), by counting column and target row.
		const expected: Record<number, Record<number, number>> = {
			0: { 1: 0, 7: 0, 4: 0, 13: 0 },
			4: { 1: 0, 7: 3, 4: 2, 13: 1 },
			8: { 1: 0, 7: 2, 4: 0, 13: 2 },
			12: { 1: 0, 7: 1, 4: 2, 13: 3 }
		};
		const phases = run.state.phases();
		for (const [x, rows] of Object.entries(expected)) {
			for (const [y, quarterTurns] of Object.entries(rows)) {
				const index = Number(x) + 16 * Number(y);
				expect(phases[index]).toBeCloseTo((quarterTurns * Math.PI) / 2, 12);
			}
		}
	});

	it('measures 0, 4, 8, 12 with probability exactly 1/4 each', () => {
		const expected = new Float64Array(16);
		for (const x of [0, 4, 8, 12]) expected[x] = 0.25;
		run.distribution.forEach((p, x) => expect(p).toBeCloseTo(expected[x], 12));
	});

	it('preserves the norm at every stage', () => {
		for (const s of run.snapshots) expect(Math.abs(s.state.norm() - 1)).toBeLessThan(TOLERANCE);
	});

	it('only ever puts the target register on values 7^x mod 15', () => {
		for (let i = 0; i < run.state.dimension; i++) {
			if (run.state.probability(i) > TOLERANCE) {
				expect([1, 4, 7, 13]).toContain(readRegister(i, circuit.target));
			}
		}
	});
});

describe('post-processing the four possible measurements', () => {
	it('0000: phase 0 gives no information, so the run fails', () => {
		const o = postProcess(0, spec);
		expect(o).toMatchObject({ bits: '0000', success: false, failure: 'zero-phase', checks: [] });
	});

	it('0100: 4/16 = 1/4 gives r = 4 and the factors 3 and 5', () => {
		const o = postProcess(4, spec);
		expect(o).toMatchObject({
			bits: '0100',
			phaseValue: 0.25,
			candidate: { numerator: 1, denominator: 4 },
			order: 4,
			viaMultiple: false,
			halfPower: 4,
			factors: [3, 5],
			success: true
		});
	});

	it('1000: 8/16 = 1/2 gives r = 2, which fails; the multiple 4 succeeds', () => {
		const o = postProcess(8, spec);
		expect(o.candidate).toEqual({ numerator: 1, denominator: 2 });
		expect(o.checks).toEqual([
			{ r: 2, power: 4, holds: false },
			{ r: 4, power: 1, holds: true }
		]);
		expect(o).toMatchObject({ order: 4, viaMultiple: true, factors: [3, 5], success: true });
	});

	it('1000 without the multiple check: no period found', () => {
		const o = postProcess(8, spec, { allowMultiples: false });
		expect(o).toMatchObject({ success: false, failure: 'no-period' });
		expect(o.checks).toHaveLength(1);
	});

	it('1100: 12/16 = 3/4 gives r = 4 and the factors 3 and 5', () => {
		const o = postProcess(12, spec);
		expect(o).toMatchObject({
			bits: '1100',
			candidate: { numerator: 3, denominator: 4 },
			order: 4,
			factors: [3, 5],
			success: true
		});
	});

	it('success rate per run: 75% with the multiple check, 50% without', () => {
		const { distribution } = runOrderFinding(spec);
		expect(successProbability(distribution, spec)).toBeCloseTo(0.75, 12);
		expect(successProbability(distribution, spec, { allowMultiples: false })).toBeCloseTo(0.5, 12);
	});

	it('reports odd periods and trivial roots as failures', () => {
		// N = 15, a = 14 has order 2 and 14 = -1 mod 15: x = 8 of 16 gives 1/2.
		expect(postProcess(8, { N: 15, a: 14, t: 4 })).toMatchObject({
			order: 2,
			halfPower: 14,
			success: false,
			failure: 'trivial-root'
		});
		// N = 21, a = 4 has order 3: measuring 1/3 of 1024 gives an odd period.
		expect(postProcess(341, { N: 21, a: 4, t: 10 })).toMatchObject({
			order: 3,
			success: false,
			failure: 'odd-order'
		});
	});

	it('rejects measurements outside the counting register', () => {
		expect(() => postProcess(16, spec)).toThrow(RangeError);
		expect(() => postProcess(-1, spec)).toThrow(RangeError);
	});
});

describe('the order table for N = 15', () => {
	it('matches the specification: six bases factor 15, a = 14 fails', () => {
		expect(orderTable(15).map((r) => [r.a, r.order, r.result])).toEqual([
			[2, 4, 'factors'],
			[4, 2, 'factors'],
			[7, 4, 'factors'],
			[8, 4, 'factors'],
			[11, 2, 'factors'],
			[13, 4, 'factors'],
			[14, 2, 'trivial-root']
		]);
		for (const row of orderTable(15)) if (row.factors) expect(row.factors).toEqual([3, 5]);
	});

	it('flags odd orders', () => {
		expect(orderTable(21).find((r) => r.a === 4)).toMatchObject({ order: 3, result: 'odd-order' });
	});
});

describe('the N = 21 preset (t = 2m = 10)', () => {
	const params = SHOR_PRESETS.rsa21;

	it('uses 15 qubits and peaks near multiples of 1024/6', () => {
		const { circuit, distribution } = runOrderFinding(params);
		expect(circuit.qubits).toBe(15);
		expect(targetQubits(21)).toBe(5);
		const peaks = [0, 171, 341, 512, 683, 853];
		const mass = peaks.reduce((sum, x) => sum + distribution[x], 0);
		expect(mass).toBeGreaterThan(0.5);
	});

	it('succeeds in most runs, and sampled runs recover 3 and 7', () => {
		const { distribution } = runOrderFinding(params);
		expect(successProbability(distribution, params)).toBeGreaterThan(0.75);
		const rng = createRng(21);
		let successes = 0;
		for (let run = 0; run < 50; run++) {
			const outcome = postProcess(sampleIndex(distribution, rng), params);
			if (outcome.success) {
				successes++;
				expect(outcome.factors).toEqual([3, 7]);
			}
		}
		expect(successes).toBeGreaterThan(25);
	});

	it('runs in well under a second', () => {
		const start = performance.now();
		runOrderFinding(params);
		expect(performance.now() - start).toBeLessThan(1000);
	});
});

describe('parameter validation', () => {
	it('rejects bad N, a and t', () => {
		expect(() => validateShorParameters({ N: 2, a: 1, t: 4 })).toThrow(/N must/);
		expect(() => validateShorParameters({ N: 15, a: 15, t: 4 })).toThrow(/a must/);
		expect(() => validateShorParameters({ N: 15, a: 5, t: 4 })).toThrow(/shares a factor/);
		expect(() => validateShorParameters({ N: 15, a: 7, t: 0 })).toThrow(/t must/);
		expect(() => validateShorParameters({ N: 15, a: 7, t: 21 })).toThrow(/exceeds/);
	});

	it('builds valid modular multiplication tables only', () => {
		// Units mod 15 are multiplied by 7 (1->7, 2->14, 4->13, 7->4, 8->11,
		// 11->2, 13->1, 14->8); 0, 3, 5, 6, 9, 10, 12 and 15 stay where they are.
		expect(Array.from(modularMultiplicationTable(7, 15, 4))).toEqual([
			0, 7, 14, 3, 13, 5, 6, 4, 11, 9, 10, 2, 12, 1, 8, 15
		]);
		expect(() => modularMultiplicationTable(7, 17, 4)).toThrow(/does not fit/);
		expect(() => modularMultiplicationTable(5, 15, 4)).toThrow(/no inverse/);
	});
});

describe('performance', () => {
	it('a 16-qubit Hadamard layer plus 50 controlled phases takes under 100 ms', async () => {
		const { StateVector } = await import('../../../src/lib/quantum/core/state-vector.ts');
		const { applyGate, applyPhase } = await import('../../../src/lib/quantum/core/gates.ts');
		const sv = new StateVector(16);
		const start = performance.now();
		for (let q = 0; q < 16; q++) applyGate(sv, 'h', q);
		for (let k = 0; k < 50; k++) applyPhase(sv, k % 16, 0.1 * k, [(k + 1) % 16]);
		expect(performance.now() - start).toBeLessThan(100);
		expect(Math.abs(sv.norm() - 1)).toBeLessThan(1e-12);
	});
});
