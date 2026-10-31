// Measurement: marginal distributions over a register, seedable sampling, and
// projective collapse. A seed makes lesson defaults reproducible; "measure
// again" uses a fresh seed, so outcomes are genuinely random to the visitor.

import { magnitudeSquared } from './complex.ts';
import { readRegister, type Register, type StateVector } from './state-vector.ts';

/**
 * Probability of each value of `reg`, summing over every other qubit. This is
 * the specification's trace over the unmeasured target register.
 */
export function marginal(sv: StateVector, reg: Register): Float64Array {
	const out = new Float64Array(2 ** reg.size);
	for (let i = 0; i < sv.dimension; i++) {
		out[readRegister(i, reg)] += magnitudeSquared(sv.re[i], sv.im[i]);
	}
	return out;
}

/** A source of uniform random numbers in [0, 1). */
export type Rng = () => number;

/** A fresh 32-bit seed from the platform's cryptographic generator. */
export function randomSeed(): number {
	return globalThis.crypto.getRandomValues(new Uint32Array(1))[0];
}

/**
 * xoshiro128** seeded through splitmix32: small, fast, and identical in every
 * browser, so a given seed always reproduces the same measurements.
 */
export function createRng(seed: number): Rng {
	let a = seed >>> 0;
	const splitmix = (): number => {
		a = (a + 0x9e3779b9) | 0;
		let z = a ^ (a >>> 16);
		z = Math.imul(z, 0x21f0aaad);
		z ^= z >>> 15;
		z = Math.imul(z, 0x735a2d97);
		return (z ^ (z >>> 15)) >>> 0;
	};
	let s0 = splitmix();
	let s1 = splitmix();
	let s2 = splitmix();
	let s3 = splitmix();
	const rotl = (x: number, k: number): number => (x << k) | (x >>> (32 - k));
	return () => {
		const result = Math.imul(rotl(Math.imul(s1, 5), 7), 9) >>> 0;
		const t = s1 << 9;
		s2 ^= s0;
		s3 ^= s1;
		s1 ^= s2;
		s0 ^= s3;
		s2 ^= t;
		s3 = rotl(s3, 11);
		return result / 4294967296;
	};
}

/** Draw one index from a probability distribution (need not sum exactly to 1). */
export function sampleIndex(distribution: ArrayLike<number>, rng: Rng): number {
	let total = 0;
	for (let i = 0; i < distribution.length; i++) total += distribution[i];
	if (!(total > 0)) throw new RangeError('Cannot sample from an empty distribution');
	const target = rng() * total;
	let cumulative = 0;
	let lastNonZero = -1;
	for (let i = 0; i < distribution.length; i++) {
		if (distribution[i] <= 0) continue;
		lastNonZero = i;
		cumulative += distribution[i];
		if (target < cumulative) return i;
	}
	return lastNonZero; // rounding left target fractionally above the final sum
}

/** Tally of `shots` independent samples. */
export function sampleCounts(
	distribution: ArrayLike<number>,
	shots: number,
	rng: Rng
): Uint32Array {
	const counts = new Uint32Array(distribution.length);
	for (let s = 0; s < shots; s++) counts[sampleIndex(distribution, rng)]++;
	return counts;
}

export type MeasurementResult = { outcome: number; probability: number };

/**
 * Measure `reg`: sample an outcome, then collapse the state onto it by zeroing
 * every amplitude with a different register value and renormalising.
 */
export function measureRegister(sv: StateVector, reg: Register, rng: Rng): MeasurementResult {
	const dist = marginal(sv, reg);
	const outcome = sampleIndex(dist, rng);
	const probability = dist[outcome];
	const scale = 1 / Math.sqrt(probability);
	for (let i = 0; i < sv.dimension; i++) {
		if (readRegister(i, reg) === outcome) {
			sv.re[i] *= scale;
			sv.im[i] *= scale;
		} else {
			sv.re[i] = 0;
			sv.im[i] = 0;
		}
	}
	return { outcome, probability };
}
