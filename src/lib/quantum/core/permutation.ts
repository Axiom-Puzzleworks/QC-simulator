// Controlled permutations of a sub-register: the specification's kernel for
// controlled modular multiplication. A permutation of basis states is unitary
// by construction, so no gate decomposition is needed. DESIGN.md section 6
// records why this shortcut is used instead of a Toffoli-level circuit.

import { controlMask } from './gates.ts';
import {
	readRegister,
	registerQubits,
	scratchFor,
	writeRegister,
	type Register,
	type StateVector
} from './state-vector.ts';

/** Throws unless `table` is a bijection on 0 .. 2^size - 1. */
export function assertPermutation(table: ArrayLike<number>, size: number): void {
	const n = 2 ** size;
	if (table.length !== n) throw new RangeError(`Permutation must have ${n} entries`);
	const seen = new Uint8Array(n);
	for (let i = 0; i < n; i++) {
		const v = table[i];
		if (!Number.isInteger(v) || v < 0 || v >= n || seen[v]) {
			throw new RangeError(`Not a permutation: entry ${i} maps to ${v}`);
		}
		seen[v] = 1;
	}
}

/**
 * Permute the basis states of `reg` by `table`, only where every control qubit
 * is 1. Amplitudes move to their new index through a scratch buffer, exactly as
 * the specification's temporary-array step describes.
 */
export function applyControlledPermutation(
	sv: StateVector,
	reg: Register,
	table: ArrayLike<number>,
	controls: readonly number[] = []
): void {
	if (reg.offset + reg.size > sv.qubits)
		throw new RangeError(`Register ${reg.name} is out of range`);
	assertPermutation(table, reg.size);
	const cmask = controlMask(sv, controls, registerQubits(reg));
	const { re, im, dimension } = sv;
	const out = scratchFor(dimension);
	for (let i = 0; i < dimension; i++) {
		const j = (i & cmask) === cmask ? writeRegister(i, reg, table[readRegister(i, reg)]) : i;
		out.re[j] = re[i];
		out.im[j] = im[i];
	}
	re.set(out.re);
	im.set(out.im);
}
