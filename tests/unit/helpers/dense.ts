// Independent dense-matrix reference for checking the in-place kernels. Each
// matrix entry is written straight from the gate's definition, so a bug in the
// kernels' index pairing cannot hide behind the same bug here.

import type { Matrix2 } from '../../../src/lib/quantum/core/gates.ts';
import { createRng, type Rng } from '../../../src/lib/quantum/core/measure.ts';
import { StateVector } from '../../../src/lib/quantum/core/state-vector.ts';

export type Dense = { dim: number; re: Float64Array; im: Float64Array };

function empty(qubits: number): Dense {
	const dim = 2 ** qubits;
	return { dim, re: new Float64Array(dim * dim), im: new Float64Array(dim * dim) };
}

/** Matrix of a single-qubit gate on `target`, applied only where all `controls` are 1. */
export function denseSingle(
	qubits: number,
	target: number,
	m: Matrix2,
	controls: readonly number[] = []
): Dense {
	const out = empty(qubits);
	const bit = 1 << target;
	const cmask = controls.reduce((acc, c) => acc | (1 << c), 0);
	for (let row = 0; row < out.dim; row++) {
		for (let col = 0; col < out.dim; col++) {
			const k = row * out.dim + col;
			if ((col & cmask) !== cmask) {
				out.re[k] = row === col ? 1 : 0;
				continue;
			}
			if ((row & ~bit) !== (col & ~bit)) continue;
			const r = (row >> target) & 1;
			const c = (col >> target) & 1;
			const e = 2 * (2 * r + c);
			out.re[k] = m[e];
			out.im[k] = m[e + 1];
		}
	}
	return out;
}

/** Matrix that sends basis state |col> to |f(col)>. */
export function densePermutation(qubits: number, f: (col: number) => number): Dense {
	const out = empty(qubits);
	for (let col = 0; col < out.dim; col++) out.re[f(col) * out.dim + col] = 1;
	return out;
}

/** The discrete Fourier transform on `t` qubits, with sign +1 (QFT) or -1 (inverse). */
export function denseFourier(t: number, sign: 1 | -1): Dense {
	const out = empty(t);
	const scale = 1 / Math.sqrt(out.dim);
	for (let y = 0; y < out.dim; y++) {
		for (let x = 0; x < out.dim; x++) {
			const angle = (sign * 2 * Math.PI * x * y) / out.dim;
			out.re[y * out.dim + x] = scale * Math.cos(angle);
			out.im[y * out.dim + x] = scale * Math.sin(angle);
		}
	}
	return out;
}

export function applyDense(m: Dense, sv: StateVector): StateVector {
	const re = new Float64Array(m.dim);
	const im = new Float64Array(m.dim);
	for (let row = 0; row < m.dim; row++) {
		for (let col = 0; col < m.dim; col++) {
			const k = row * m.dim + col;
			re[row] += m.re[k] * sv.re[col] - m.im[k] * sv.im[col];
			im[row] += m.re[k] * sv.im[col] + m.im[k] * sv.re[col];
		}
	}
	return new StateVector(sv.qubits, re, im);
}

export function randomState(qubits: number, rng: Rng = createRng(1)): StateVector {
	const sv = new StateVector(qubits);
	for (let i = 0; i < sv.dimension; i++) {
		sv.re[i] = rng() * 2 - 1;
		sv.im[i] = rng() * 2 - 1;
	}
	sv.normalise();
	return sv;
}

/** Largest absolute difference between two states' amplitudes. */
export function maxDifference(a: StateVector, b: StateVector): number {
	let worst = 0;
	for (let i = 0; i < a.dimension; i++) {
		worst = Math.max(worst, Math.abs(a.re[i] - b.re[i]), Math.abs(a.im[i] - b.im[i]));
	}
	return worst;
}
