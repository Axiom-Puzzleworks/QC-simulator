// The joint state of n qubits: 2^n complex amplitudes.
//
// Indexing is little-endian, as in the specification: qubit k carries weight
// 2^k in the basis-state index. A register is a run of consecutive qubits read
// as an unsigned integer, so for Shor with t counting qubits the index of
// |x>|y> is x + 2^t * y.

import { magnitudeSquared, phaseOf, type Complex } from './complex.ts';

/**
 * The largest register the engine will allocate: 2^24 amplitudes, 268 MB as
 * two Float64Arrays. Module 7 offers this only behind an explicit opt-in.
 */
export const MAX_QUBITS = 24;

export type Register = {
	readonly name: string;
	/** Index of the register's least significant qubit. */
	readonly offset: number;
	/** Number of qubits. */
	readonly size: number;
};

export function register(name: string, offset: number, size: number): Register {
	if (!Number.isInteger(offset) || offset < 0) throw new RangeError(`Bad offset ${offset}`);
	if (!Number.isInteger(size) || size < 1) throw new RangeError(`Bad size ${size}`);
	if (offset + size > MAX_QUBITS)
		throw new RangeError(`Register ${name} exceeds ${MAX_QUBITS} qubits`);
	return { name, offset, size };
}

/** The qubit indices a register covers, least significant first. */
export function registerQubits(r: Register): number[] {
	return Array.from({ length: r.size }, (_, k) => r.offset + k);
}

/** The value a register holds within a basis-state index. */
export function readRegister(index: number, r: Register): number {
	return (index >>> r.offset) & ((1 << r.size) - 1);
}

/** A basis-state index with one register's value replaced. */
export function writeRegister(index: number, r: Register, value: number): number {
	const mask = ((1 << r.size) - 1) << r.offset;
	return (index & ~mask) | (value << r.offset);
}

export class StateVector {
	readonly qubits: number;
	readonly dimension: number;
	readonly re: Float64Array;
	readonly im: Float64Array;

	/** A new register of `qubits` qubits in |0...0>, or wrapping given amplitudes. */
	constructor(qubits: number, re?: Float64Array, im?: Float64Array) {
		if (!Number.isInteger(qubits) || qubits < 1 || qubits > MAX_QUBITS) {
			throw new RangeError(`Qubit count must be an integer from 1 to ${MAX_QUBITS}, got ${qubits}`);
		}
		this.qubits = qubits;
		this.dimension = 2 ** qubits;
		if (re || im) {
			if (!re || !im || re.length !== this.dimension || im.length !== this.dimension) {
				throw new RangeError(`Amplitude arrays must both have length ${this.dimension}`);
			}
			this.re = re;
			this.im = im;
		} else {
			this.re = new Float64Array(this.dimension);
			this.im = new Float64Array(this.dimension);
			this.re[0] = 1;
		}
	}

	/** The computational basis state |index>. */
	static basis(qubits: number, index: number): StateVector {
		const sv = new StateVector(qubits);
		if (!Number.isInteger(index) || index < 0 || index >= sv.dimension) {
			throw new RangeError(`Basis index ${index} out of range`);
		}
		sv.re[0] = 0;
		sv.re[index] = 1;
		return sv;
	}

	clone(): StateVector {
		return new StateVector(this.qubits, this.re.slice(), this.im.slice());
	}

	/** Overwrite this state's amplitudes with another state's of the same size. */
	copyFrom(other: StateVector): void {
		if (other.dimension !== this.dimension) throw new RangeError('Dimension mismatch');
		this.re.set(other.re);
		this.im.set(other.im);
	}

	amplitude(index: number): Complex {
		return { re: this.re[index], im: this.im[index] };
	}

	probability(index: number): number {
		return magnitudeSquared(this.re[index], this.im[index]);
	}

	/** Sum of all probabilities; 1 for a valid state. */
	norm(): number {
		let total = 0;
		for (let i = 0; i < this.dimension; i++) total += magnitudeSquared(this.re[i], this.im[i]);
		return total;
	}

	/** Scale so the probabilities sum to 1. */
	normalise(): void {
		const n = this.norm();
		if (n === 0) throw new RangeError('Cannot normalise the zero vector');
		const scale = 1 / Math.sqrt(n);
		for (let i = 0; i < this.dimension; i++) {
			this.re[i] *= scale;
			this.im[i] *= scale;
		}
	}

	probabilities(): Float64Array {
		const out = new Float64Array(this.dimension);
		for (let i = 0; i < this.dimension; i++) out[i] = magnitudeSquared(this.re[i], this.im[i]);
		return out;
	}

	/** Phase of every amplitude in [0, 2*pi); 0 where the amplitude is zero. */
	phases(): Float64Array {
		const out = new Float64Array(this.dimension);
		for (let i = 0; i < this.dimension; i++) out[i] = phaseOf(this.re[i], this.im[i]);
		return out;
	}
}

/** Reusable scratch buffers for kernels that cannot work in place. */
let scratch: { re: Float64Array; im: Float64Array } | undefined;

export function scratchFor(dimension: number): { re: Float64Array; im: Float64Array } {
	if (!scratch || scratch.re.length !== dimension) {
		scratch = { re: new Float64Array(dimension), im: new Float64Array(dimension) };
	}
	return scratch;
}
