// The quantum Fourier transform and its inverse, as gate sequences.
//
// With little-endian qubits (qubits[k] has weight 2^k):
//   QFT  |x> = 2^(-t/2) * sum_y e^(+2*pi*i*x*y / 2^t) |y>
//   QFT^-1 |x> = 2^(-t/2) * sum_y e^(-2*pi*i*x*y / 2^t) |y>
//
// The inverse is the forward sequence reversed with negated angles. It begins
// with the swap network that reverses qubit order, then a cascade of
// controlled-phase rotations and Hadamards, exactly as in the specification.

import { op, type GateOp } from './circuit.ts';

type QftOptions = { stage?: string };

export function qftOps(qubits: readonly number[], options: QftOptions = {}): GateOp[] {
	const { stage } = options;
	const t = qubits.length;
	const ops: GateOp[] = [];
	for (let j = t - 1; j >= 0; j--) {
		ops.push(op.h(qubits[j], { stage, label: 'H' }));
		for (let k = j - 1; k >= 0; k--) {
			const angle = Math.PI / 2 ** (j - k);
			ops.push(op.cphase(qubits[k], qubits[j], angle, { stage, label: `P(π/${2 ** (j - k)})` }));
		}
	}
	for (let i = 0; i < Math.floor(t / 2); i++) {
		ops.push(op.swap(qubits[i], qubits[t - 1 - i], { stage, label: 'SWAP' }));
	}
	return ops;
}

export function inverseQftOps(qubits: readonly number[], options: QftOptions = {}): GateOp[] {
	return qftOps(qubits, options)
		.reverse()
		.map((o) =>
			o.kind === 'phase' ? { ...o, angle: -o.angle, label: o.label?.replace('P(π', 'P(-π') } : o
		);
}
