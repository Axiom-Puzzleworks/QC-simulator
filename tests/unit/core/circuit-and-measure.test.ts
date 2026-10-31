import { describe, expect, it } from 'vitest';
import {
	applyOp,
	op,
	opQubits,
	runCircuit,
	validateCircuit,
	type Circuit
} from '../../../src/lib/quantum/core/circuit.ts';
import {
	createRng,
	marginal,
	measureRegister,
	randomSeed,
	sampleCounts,
	sampleIndex
} from '../../../src/lib/quantum/core/measure.ts';
import {
	applyControlledPermutation,
	assertPermutation
} from '../../../src/lib/quantum/core/permutation.ts';
import { StateVector, register } from '../../../src/lib/quantum/core/state-vector.ts';
import { applyDense, densePermutation, maxDifference, randomState } from '../helpers/dense.ts';

describe('controlled permutation kernel', () => {
	const reg = register('target', 1, 2);
	const table = [2, 0, 3, 1];

	it('matches the dense permutation, controlled and uncontrolled', () => {
		const relabel = (i: number, controlled: boolean): number => {
			if (controlled && !(i & 1)) return i;
			const y = (i >> 1) & 3;
			return (i & ~0b110) | (table[y] << 1);
		};
		for (const controlled of [false, true]) {
			const sv = randomState(3, createRng(controlled ? 1 : 2));
			const expected = applyDense(
				densePermutation(3, (i) => relabel(i, controlled)),
				sv
			);
			applyControlledPermutation(sv, reg, table, controlled ? [0] : []);
			expect(maxDifference(sv, expected)).toBeLessThan(1e-15);
		}
	});

	it('rejects tables that are not permutations, and misplaced registers or controls', () => {
		expect(() => assertPermutation([0, 0, 1, 2], 2)).toThrow(/Not a permutation/);
		expect(() => assertPermutation([0, 1, 2], 2)).toThrow(/4 entries/);
		expect(() => assertPermutation([0, 1, 2, 4], 2)).toThrow(/Not a permutation/);
		const sv = new StateVector(3);
		expect(() => applyControlledPermutation(sv, register('r', 2, 2), table)).toThrow(
			/out of range/
		);
		expect(() => applyControlledPermutation(sv, reg, table, [1])).toThrow(
			/both control and target/
		);
	});
});

describe('circuits', () => {
	const stages = [
		{ id: 'a', title: 'A' },
		{ id: 'b', title: 'B' }
	];
	const circuit: Circuit = {
		qubits: 2,
		registers: [],
		stages,
		ops: [
			op.h(0, { stage: 'a' }),
			op.cx(0, 1, { stage: 'a' }),
			op.phase(1, Math.PI, { stage: 'b' }),
			op.identity([0, 1], 'nothing to do', { stage: 'b' })
		]
	};

	it('prepares a Bell state and keeps the requested snapshots', () => {
		const none = runCircuit(circuit);
		expect(none.snapshots).toHaveLength(0);
		expect(none.state.probability(0)).toBeCloseTo(0.5, 15);
		expect(none.state.probability(3)).toBeCloseTo(0.5, 15);

		const perOp = runCircuit(circuit, { snapshots: 'ops' });
		expect(perOp.snapshots.map((s) => s.afterOp)).toEqual([-1, 0, 1, 2, 3]);

		const perStage = runCircuit(circuit, { snapshots: 'stages' });
		expect(perStage.snapshots.map((s) => [s.afterOp, s.stage])).toEqual([
			[-1, undefined],
			[1, 'a'],
			[3, 'b']
		]);
		// Snapshots are copies: the Bell state after stage a has no phase flip yet.
		expect(perStage.snapshots[1].state.re[3]).toBeGreaterThan(0);
		expect(perStage.state.re[3]).toBeLessThan(0);
	});

	it('can stop part-way and start from a given state without changing it', () => {
		const initial = StateVector.basis(2, 1);
		const { state } = runCircuit(circuit, { initial, stopAfter: 0 });
		expect(initial.probability(1)).toBe(1);
		expect(state.probability(1)).toBeCloseTo(0.5, 15);
		expect(() => runCircuit(circuit, { initial: new StateVector(3) })).toThrow(/size mismatch/);
	});

	it('lists the qubits each operation touches', () => {
		const reg = register('r', 1, 2);
		expect(opQubits(op.cphase(0, 2, 1))).toEqual([0, 2]);
		expect(opQubits(op.swap(1, 2))).toEqual([1, 2]);
		expect(opQubits(op.permutation(reg, [0, 1, 2, 3], [0]))).toEqual([0, 1, 2]);
		expect(opQubits(op.identity([3], 'x'))).toEqual([3]);
		expect(opQubits(op.gate('t', 1))).toEqual([1]);
	});

	it('applies swap and permutation operations', () => {
		const sv = StateVector.basis(3, 1);
		applyOp(sv, op.swap(0, 2));
		expect(sv.probability(4)).toBe(1);
		applyOp(sv, op.permutation(register('r', 1, 2), [0, 1, 3, 2], []));
		expect(sv.probability(6)).toBe(1);
	});

	it('rejects operations on missing qubits or stages', () => {
		expect(() => validateCircuit({ ...circuit, ops: [op.h(2)] })).toThrow(/qubit 2/);
		expect(() => validateCircuit({ ...circuit, ops: [op.h(0, { stage: 'z' })] })).toThrow(/stage/);
	});
});

describe('measurement', () => {
	it('is reproducible for a seed and differs between seeds', () => {
		const a = createRng(123);
		const b = createRng(123);
		const c = createRng(124);
		const seqA = [a(), a(), a()];
		expect([b(), b(), b()]).toEqual(seqA);
		expect(c()).not.toBe(seqA[0]);
		for (let i = 0; i < 1000; i++) {
			const v = a();
			expect(v).toBeGreaterThanOrEqual(0);
			expect(v).toBeLessThan(1);
		}
	});

	it('produces fresh 32-bit seeds', () => {
		const s = randomSeed();
		expect(Number.isInteger(s)).toBe(true);
		expect(s).toBeGreaterThanOrEqual(0);
		expect(s).toBeLessThan(2 ** 32);
	});

	it('samples in proportion to probability', () => {
		const counts = sampleCounts([0.25, 0, 0.75], 20000, createRng(9));
		expect(counts[1]).toBe(0);
		expect(counts[0] / 20000).toBeCloseTo(0.25, 1);
		expect(counts[2] / 20000).toBeCloseTo(0.75, 1);
	});

	it('handles rounding at the top of the range and rejects empty distributions', () => {
		expect(sampleIndex([0.5, 0.5, 0], () => 0.9999999999999999)).toBe(1);
		expect(sampleIndex([0.5, 0.49999999999999994], () => 0.9999999999999999)).toBe(1);
		expect(() => sampleIndex([0, 0], createRng(1))).toThrow(RangeError);
	});

	it('computes marginals and collapses the measured register', () => {
		// Bell state (|00> + |11>)/sqrt(2): measuring qubit 0 fixes qubit 1.
		const sv = new StateVector(2);
		applyOp(sv, op.h(0));
		applyOp(sv, op.cx(0, 1));
		const q0 = register('q0', 0, 1);
		expect(Array.from(marginal(sv, q0))).toEqual([
			expect.closeTo(0.5, 15),
			expect.closeTo(0.5, 15)
		]);
		const { outcome, probability } = measureRegister(sv, q0, createRng(5));
		expect(probability).toBeCloseTo(0.5, 15);
		expect(sv.probability(outcome === 0 ? 0 : 3)).toBeCloseTo(1, 15);
		expect(sv.norm()).toBeCloseTo(1, 15);
	});
});
