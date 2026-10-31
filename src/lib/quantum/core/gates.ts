// Gate kernels: in-place updates of a StateVector, following the
// specification's index-pairing rule. A single-qubit gate on qubit k acts on
// every pair of amplitudes whose indices differ only in bit k. No 2^n x 2^n
// matrix is ever built.

import { expi } from './complex.ts';
import type { StateVector } from './state-vector.ts';

/**
 * A 2x2 complex matrix [[a, b], [c, d]] stored flat as
 * [a.re, a.im, b.re, b.im, c.re, c.im, d.re, d.im].
 */
export type Matrix2 = readonly [number, number, number, number, number, number, number, number];

const R = Math.SQRT1_2;

export const MATRICES = {
	h: [R, 0, R, 0, R, 0, -R, 0],
	x: [0, 0, 1, 0, 1, 0, 0, 0],
	y: [0, 0, 0, -1, 0, 1, 0, 0],
	z: [1, 0, 0, 0, 0, 0, -1, 0],
	s: [1, 0, 0, 0, 0, 0, 0, 1],
	sdg: [1, 0, 0, 0, 0, 0, 0, -1],
	t: [1, 0, 0, 0, 0, 0, R, R],
	tdg: [1, 0, 0, 0, 0, 0, R, -R]
} as const satisfies Record<string, Matrix2>;

export type SingleQubitGate = keyof typeof MATRICES;

/** diag(1, e^(i*theta)): the phase gate. With one control it is controlled-phase. */
export function phaseMatrix(theta: number): Matrix2 {
	const [c, s] = expi(theta);
	return [1, 0, 0, 0, 0, 0, c, s];
}

function checkQubit(sv: StateVector, q: number): void {
	if (!Number.isInteger(q) || q < 0 || q >= sv.qubits) {
		throw new RangeError(`Qubit ${q} is outside a ${sv.qubits}-qubit register`);
	}
}

/** Bit mask of the control qubits, after checking they are valid and distinct. */
export function controlMask(
	sv: StateVector,
	controls: readonly number[],
	targets: number[]
): number {
	let mask = 0;
	for (const c of controls) {
		checkQubit(sv, c);
		if (targets.includes(c)) throw new RangeError(`Qubit ${c} is both control and target`);
		if (mask & (1 << c)) throw new RangeError(`Qubit ${c} is listed twice as a control`);
		mask |= 1 << c;
	}
	return mask;
}

/** Apply any 2x2 unitary to `target`, optionally conditioned on control qubits all being 1. */
export function applyMatrix(
	sv: StateVector,
	target: number,
	m: Matrix2,
	controls: readonly number[] = []
): void {
	checkQubit(sv, target);
	const cmask = controlMask(sv, controls, [target]);
	const bit = 1 << target;
	const { re, im, dimension } = sv;
	const [ar, ai, br, bi, cr, ci, dr, di] = m;
	for (let i = 0; i < dimension; i++) {
		if (i & bit || (i & cmask) !== cmask) continue;
		const j = i | bit;
		const xr = re[i];
		const xi = im[i];
		const yr = re[j];
		const yi = im[j];
		re[i] = ar * xr - ai * xi + br * yr - bi * yi;
		im[i] = ar * xi + ai * xr + br * yi + bi * yr;
		re[j] = cr * xr - ci * xi + dr * yr - di * yi;
		im[j] = cr * xi + ci * xr + dr * yi + di * yr;
	}
}

/**
 * Multiply by e^(i*theta) every amplitude whose target bit and control bits are
 * all 1. This is the phase gate, and with controls the controlled-phase gate of
 * the specification; magnitudes never change.
 */
export function applyPhase(
	sv: StateVector,
	target: number,
	theta: number,
	controls: readonly number[] = []
): void {
	checkQubit(sv, target);
	const mask = controlMask(sv, controls, [target]) | (1 << target);
	const [c, s] = expi(theta);
	const { re, im, dimension } = sv;
	for (let i = 0; i < dimension; i++) {
		if ((i & mask) !== mask) continue;
		const xr = re[i];
		const xi = im[i];
		re[i] = c * xr - s * xi;
		im[i] = c * xi + s * xr;
	}
}

/** Pauli-X (NOT), and with controls CNOT or Toffoli: swaps paired amplitudes exactly. */
export function applyX(sv: StateVector, target: number, controls: readonly number[] = []): void {
	checkQubit(sv, target);
	const cmask = controlMask(sv, controls, [target]);
	const bit = 1 << target;
	const { re, im, dimension } = sv;
	for (let i = 0; i < dimension; i++) {
		if (i & bit || (i & cmask) !== cmask) continue;
		const j = i | bit;
		const tr = re[i];
		const ti = im[i];
		re[i] = re[j];
		im[i] = im[j];
		re[j] = tr;
		im[j] = ti;
	}
}

/** Exchange two qubits' states (optionally controlled). */
export function applySwap(
	sv: StateVector,
	a: number,
	b: number,
	controls: readonly number[] = []
): void {
	checkQubit(sv, a);
	checkQubit(sv, b);
	if (a === b) throw new RangeError('SWAP needs two different qubits');
	const cmask = controlMask(sv, controls, [a, b]);
	const abit = 1 << a;
	const bbit = 1 << b;
	const { re, im, dimension } = sv;
	for (let i = 0; i < dimension; i++) {
		// Visit each pair once: from the index with bit a set and bit b clear.
		if (!(i & abit) || i & bbit || (i & cmask) !== cmask) continue;
		const j = (i ^ abit) | bbit;
		const tr = re[i];
		const ti = im[i];
		re[i] = re[j];
		im[i] = im[j];
		re[j] = tr;
		im[j] = ti;
	}
}

/** Apply a named single-qubit gate, using the exact specialised kernel where one exists. */
export function applyGate(
	sv: StateVector,
	gate: SingleQubitGate,
	target: number,
	controls: readonly number[] = []
): void {
	switch (gate) {
		case 'x':
			return applyX(sv, target, controls);
		case 'z':
			return applyPhase(sv, target, Math.PI, controls);
		case 's':
			return applyPhase(sv, target, Math.PI / 2, controls);
		case 'sdg':
			return applyPhase(sv, target, -Math.PI / 2, controls);
		case 't':
			return applyPhase(sv, target, Math.PI / 4, controls);
		case 'tdg':
			return applyPhase(sv, target, -Math.PI / 4, controls);
		default:
			return applyMatrix(sv, target, MATRICES[gate], controls);
	}
}
