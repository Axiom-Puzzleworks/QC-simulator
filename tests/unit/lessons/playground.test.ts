import { describe, expect, it } from 'vitest';
import { runCircuit } from '../../../src/lib/quantum/core/circuit.ts';
import {
	PALETTE,
	TASKS,
	add,
	clear,
	emptyHistory,
	isValid,
	redo,
	remove,
	toCircuit,
	undo,
	type Placement
} from '../../../src/lib/quantum/lessons/playground/model.ts';

const probabilitiesOf = (qubits: number, placements: Placement[]) =>
	runCircuit(toCircuit(qubits, placements)).state.probabilities();

const task = (id: string) => TASKS.find((t) => t.id === id)!;

describe('playground model', () => {
	it('offers single- and two-qubit gates', () => {
		expect(PALETTE.map((p) => p.label)).toEqual([
			'H',
			'X',
			'Y',
			'Z',
			'S',
			'T',
			'CNOT',
			'CZ',
			'SWAP'
		]);
	});

	it('validates placements against the number of wires', () => {
		expect(isValid({ gate: 'h', wires: [0] }, 1)).toBe(true);
		expect(isValid({ gate: 'h', wires: [1] }, 1)).toBe(false);
		expect(isValid({ gate: 'cnot', wires: [0, 0] }, 2)).toBe(false);
		expect(isValid({ gate: 'cnot', wires: [0] }, 2)).toBe(false);
		expect(() => add(emptyHistory(1), { gate: 'cnot', wires: [0, 1] })).toThrow(RangeError);
	});

	it('undoes, redoes, removes and clears', () => {
		let h = emptyHistory(2);
		h = add(h, { gate: 'h', wires: [0] });
		h = add(h, { gate: 'cnot', wires: [0, 1] });
		expect(h.present).toHaveLength(2);
		h = undo(h);
		expect(h.present).toHaveLength(1);
		h = redo(h);
		expect(h.present).toHaveLength(2);
		h = remove(h, 0);
		expect(h.present).toEqual([{ gate: 'cnot', wires: [0, 1] }]);
		h = clear(h);
		expect(h.present).toEqual([]);
		h = undo(h);
		expect(h.present).toHaveLength(1);
		// A new change after undo discards the redo branch.
		h = add(undo(h), { gate: 'x', wires: [1] });
		expect(redo(h)).toBe(h);
		expect(remove(h, 9)).toBe(h);
		expect(clear(emptyHistory(1))).toEqual(emptyHistory(1));
		expect(undo(emptyHistory(1))).toEqual(emptyHistory(1));
	});

	it('builds circuits the engine runs correctly, including CZ and SWAP', () => {
		// X on qubit 0, then SWAP: the 1 moves to qubit 1, index 2.
		expect(
			probabilitiesOf(2, [
				{ gate: 'x', wires: [0] },
				{ gate: 'swap', wires: [0, 1] }
			])[2]
		).toBeCloseTo(1, 12);
		// H, H with CZ between: phases change, probabilities stay uniform.
		const p = probabilitiesOf(2, [
			{ gate: 'h', wires: [0] },
			{ gate: 'h', wires: [1] },
			{ gate: 'cz', wires: [0, 1] }
		]);
		for (const v of p) expect(v).toBeCloseTo(0.25, 12);
	});
});

describe('playground tasks have the intended solutions, and reject near misses', () => {
	it('fair coin: H solves it; X does not', () => {
		expect(task('coin').check(probabilitiesOf(1, [{ gate: 'h', wires: [0] }]))).toBe(true);
		expect(task('coin').check(probabilitiesOf(1, [{ gate: 'x', wires: [0] }]))).toBe(false);
		expect(task('coin').check(probabilitiesOf(1, []))).toBe(false);
	});

	it('entangled pair: H then CNOT solves it; two coins do not', () => {
		const pair: Placement[] = [
			{ gate: 'h', wires: [0] },
			{ gate: 'cnot', wires: [0, 1] }
		];
		expect(task('pair').check(probabilitiesOf(2, pair))).toBe(true);
		const coins: Placement[] = [
			{ gate: 'h', wires: [0] },
			{ gate: 'h', wires: [1] }
		];
		expect(task('pair').check(probabilitiesOf(2, coins))).toBe(false);
	});

	it('always 11: X on both solves it; X on one does not', () => {
		expect(
			task('eleven').check(
				probabilitiesOf(2, [
					{ gate: 'x', wires: [0] },
					{ gate: 'x', wires: [1] }
				])
			)
		).toBe(true);
		expect(task('eleven').check(probabilitiesOf(2, [{ gate: 'x', wires: [0] }]))).toBe(false);
	});
});
