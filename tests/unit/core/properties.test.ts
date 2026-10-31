// Property-based tests: random circuits must always preserve the norm (every
// operation is unitary), and an operation followed by its inverse must restore
// the state exactly.

import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { applyOp, op, type GateOp } from '../../../src/lib/quantum/core/circuit.ts';
import { createRng } from '../../../src/lib/quantum/core/measure.ts';
import { register } from '../../../src/lib/quantum/core/state-vector.ts';
import { maxDifference, randomState } from '../helpers/dense.ts';

const QUBITS = 4;
const qubit = fc.integer({ min: 0, max: QUBITS - 1 });
const singleGate = fc.constantFrom('h', 'x', 'y', 'z', 's', 'sdg', 't', 'tdg' as const);

const permutationOf4 = fc
	.shuffledSubarray([0, 1, 2, 3], { minLength: 4, maxLength: 4 })
	.map((p) => Int32Array.from(p));

const gateOp: fc.Arbitrary<GateOp> = fc.oneof(
	fc.tuple(singleGate, qubit).map(([g, q]) => op.gate(g, q)),
	fc
		.tuple(singleGate, qubit, qubit)
		.filter(([, t, c]) => t !== c)
		.map(([g, t, c]) => ({ ...op.gate(g, t), controls: [c] })),
	fc
		.tuple(qubit, qubit, fc.double({ min: -7, max: 7, noNaN: true }))
		.filter(([c, t]) => c !== t)
		.map(([c, t, a]) => op.cphase(c, t, a)),
	fc
		.tuple(qubit, qubit)
		.filter(([a, b]) => a !== b)
		.map(([a, b]) => op.swap(a, b)),
	fc
		.tuple(permutationOf4, fc.constantFrom(0, 1))
		.map(([table, control]) => op.permutation(register('r', 2, 2), table, [control]))
);

/** The inverse of an operation, for the undo property. */
function inverse(o: GateOp): GateOp {
	switch (o.kind) {
		case 'single': {
			const undo: Record<string, typeof o.gate> = { s: 'sdg', sdg: 's', t: 'tdg', tdg: 't' };
			return { ...o, gate: undo[o.gate] ?? o.gate };
		}
		case 'phase':
			return { ...o, angle: -o.angle };
		case 'permutation': {
			const back = new Int32Array(o.table.length);
			for (let i = 0; i < back.length; i++) back[o.table[i]] = i;
			return { ...o, table: back };
		}
		default:
			return o;
	}
}

describe('engine properties', () => {
	it('every random circuit preserves the norm to 1e-12', () => {
		fc.assert(
			fc.property(fc.array(gateOp, { minLength: 1, maxLength: 40 }), fc.integer(), (ops, seed) => {
				const sv = randomState(QUBITS, createRng(seed));
				for (const o of ops) {
					applyOp(sv, o);
					expect(Math.abs(sv.norm() - 1)).toBeLessThan(1e-12);
				}
			}),
			{ numRuns: 300 }
		);
	});

	it('any circuit followed by its inverse in reverse order restores the state', () => {
		fc.assert(
			fc.property(fc.array(gateOp, { minLength: 1, maxLength: 30 }), fc.integer(), (ops, seed) => {
				const sv = randomState(QUBITS, createRng(seed));
				const before = sv.clone();
				for (const o of ops) applyOp(sv, o);
				for (const o of [...ops].reverse()) applyOp(sv, inverse(o));
				expect(maxDifference(sv, before)).toBeLessThan(1e-11);
			}),
			{ numRuns: 300 }
		);
	});
});
