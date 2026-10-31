// Grover's two building blocks, as exact in-place kernels.
//
// The oracle flips the sign of every amplitude whose basis state is "marked"
// (here: a key that fits the known plaintext/ciphertext pairs). A simulator
// must evaluate the marking classically, once, to know which states those
// are; a real quantum computer would run the cipher as a reversible circuit.
// The lesson's maths layer says so plainly.
//
// Diffusion, "inversion about the mean", replaces every amplitude a with
// 2*mean - a. It equals the gate sequence H, X, multi-controlled Z, X, H on
// every qubit, up to a global phase of -1 that changes no probability; the
// gate form is kept in algorithms/grover.ts for teaching and tested against
// this kernel. Using the kernel keeps the displayed phases the textbook ones.

import type { StateVector } from './state-vector.ts';

/** Multiply by -1 every amplitude i with marked[i] = 1. */
export function applyPhaseOracle(sv: StateVector, marked: ArrayLike<number>): void {
	if (marked.length !== sv.dimension) {
		throw new RangeError(`Oracle marks ${marked.length} states; the register has ${sv.dimension}`);
	}
	for (let i = 0; i < sv.dimension; i++) {
		if (marked[i]) {
			sv.re[i] = -sv.re[i];
			sv.im[i] = -sv.im[i];
		}
	}
}

/** Inversion about the mean over the whole register: a -> 2*mean - a. */
export function applyInversionAboutMean(sv: StateVector): void {
	let mr = 0;
	let mi = 0;
	for (let i = 0; i < sv.dimension; i++) {
		mr += sv.re[i];
		mi += sv.im[i];
	}
	mr /= sv.dimension;
	mi /= sv.dimension;
	for (let i = 0; i < sv.dimension; i++) {
		sv.re[i] = 2 * mr - sv.re[i];
		sv.im[i] = 2 * mi - sv.im[i];
	}
}
