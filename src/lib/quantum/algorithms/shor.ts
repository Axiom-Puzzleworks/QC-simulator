// Shor's algorithm: quantum order finding plus classical post-processing.
//
// The circuit follows the specification exactly. For N = 15, a = 7, t = 4:
//   q0-q3  counting register (t qubits), q4-q7  target register (m qubits)
//   1. X on q4: target register = 1
//   2. H on q0-q3: uniform superposition of counting values 0-15
//   3. controlled multiply by a^(2^j) mod N from counting qubit j
//      (7, 4, then 1 and 1, which are identities and are skipped)
//   4. inverse QFT on the counting register
//   5. measure the counting register; continued fractions give the period
// Post-processing never quietly substitutes a good outcome for a bad one: a
// failed run is reported as failed, because that is a learning outcome (LO6).

import {
	op,
	runCircuit,
	type Circuit,
	type GateOp,
	type RunResult,
	type Stage
} from '../core/circuit.ts';
import { marginal } from '../core/measure.ts';
import { inverseQftOps } from '../core/qft.ts';
import { MAX_QUBITS, register, registerQubits, type Register } from '../core/state-vector.ts';
import {
	bitLength,
	continuedFraction,
	convergents,
	gcd,
	modPow,
	multiplicativeOrder,
	type Fraction
} from './number-theory.ts';

export type ShorParameters = {
	/** The number to factor (the RSA modulus). */
	readonly N: number;
	/** The base whose order is found. Must share no factor with N. */
	readonly a: number;
	/** Counting-register qubits. More qubits give sharper peaks. */
	readonly t: number;
};

/** The two presets the design document uses. */
export const SHOR_PRESETS = {
	/** The specification's circuit: exact peaks, because every period divides 16. */
	rsa15: { N: 15, a: 7, t: 4 },
	/** The general case, t = 2m: peaks are close but not exact. */
	rsa21: { N: 21, a: 2, t: 10 }
} as const satisfies Record<string, ShorParameters>;

export const SHOR_STAGES: readonly Stage[] = [
	{ id: 'setup', title: 'Set the target register to 1' },
	{ id: 'superposition', title: 'Superposition' },
	{ id: 'modexp', title: 'Modular exponentiation' },
	{ id: 'iqft', title: 'Inverse quantum Fourier transform' }
];

/** Target-register qubits needed to hold every value below N. */
export function targetQubits(N: number): number {
	return bitLength(N - 1);
}

export function validateShorParameters({ N, a, t }: ShorParameters): void {
	if (!Number.isInteger(N) || N < 3) throw new RangeError('N must be an integer of at least 3');
	if (!Number.isInteger(a) || a < 2 || a >= N) throw new RangeError(`a must be from 2 to ${N - 1}`);
	if (gcd(a, N) !== 1) {
		throw new RangeError(
			`gcd(${a}, ${N}) = ${gcd(a, N)}: a already shares a factor with N, so no quantum step is needed`
		);
	}
	if (!Number.isInteger(t) || t < 1) throw new RangeError('t must be a positive integer');
	if (t + targetQubits(N) > MAX_QUBITS) {
		throw new RangeError(
			`${t + targetQubits(N)} qubits exceeds the simulator limit of ${MAX_QUBITS}`
		);
	}
}

/**
 * The specification's modular-multiplication table on a `size`-qubit register:
 * y -> (multiplier * y) mod modulus for y < modulus with gcd(y, modulus) = 1,
 * and y -> y otherwise. Multiplying by a unit maps the units onto themselves,
 * so the table is a permutation and the operation is unitary.
 */
export function modularMultiplicationTable(
	multiplier: number,
	modulus: number,
	size: number
): Int32Array {
	if (modulus < 2 || modulus > 2 ** size) {
		throw new RangeError(`Modulus ${modulus} does not fit a ${size}-qubit register`);
	}
	if (gcd(multiplier, modulus) !== 1) {
		throw new RangeError(
			`${multiplier} has no inverse modulo ${modulus}; the map is not reversible`
		);
	}
	const table = new Int32Array(2 ** size);
	for (let y = 0; y < table.length; y++) {
		table[y] = y < modulus && gcd(y, modulus) === 1 ? (multiplier * y) % modulus : y;
	}
	return table;
}

export type OrderFindingCircuit = Circuit & {
	readonly params: ShorParameters;
	readonly counting: Register;
	readonly target: Register;
	/** a^(2^j) mod N for each counting qubit j: the controlled multipliers. */
	readonly multipliers: readonly number[];
};

export function buildOrderFindingCircuit(params: ShorParameters): OrderFindingCircuit {
	validateShorParameters(params);
	const { N, a, t } = params;
	const m = targetQubits(N);
	const counting = register('counting', 0, t);
	const target = register('target', t, m);
	const targetWires = registerQubits(target);
	const countingWires = registerQubits(counting);

	const ops: GateOp[] = [op.x(target.offset, { stage: 'setup', label: 'X' })];
	for (const q of countingWires) ops.push(op.h(q, { stage: 'superposition', label: 'H' }));

	const multipliers: number[] = [];
	for (let j = 0; j < t; j++) {
		const multiplier = modPow(a, 2 ** j, N);
		multipliers.push(multiplier);
		if (multiplier === 1) {
			ops.push(
				op.identity([j, ...targetWires], `${a}^${2 ** j} = 1 mod ${N}, so there is nothing to do`, {
					stage: 'modexp',
					label: `×1 mod ${N}`
				})
			);
		} else {
			ops.push(
				op.permutation(target, modularMultiplicationTable(multiplier, N, m), [j], {
					stage: 'modexp',
					label: `×${multiplier} mod ${N}`
				})
			);
		}
	}
	ops.push(...inverseQftOps(countingWires, { stage: 'iqft' }));

	return {
		qubits: t + m,
		registers: [counting, target],
		stages: SHOR_STAGES,
		ops,
		params,
		counting,
		target,
		multipliers
	};
}

export type OrderFindingRun = RunResult & {
	circuit: OrderFindingCircuit;
	/** Probability of each counting-register value at the end of the circuit. */
	distribution: Float64Array;
};

export function runOrderFinding(
	params: ShorParameters,
	snapshots: 'none' | 'ops' | 'stages' = 'none'
): OrderFindingRun {
	const circuit = buildOrderFindingCircuit(params);
	const result = runCircuit(circuit, { snapshots });
	return { ...result, circuit, distribution: marginal(result.state, circuit.counting) };
}

export type ShorFailure =
	/** Measured 0: the phase is 0/2^t and says nothing about the period. */
	| 'zero-phase'
	/** No candidate period (or small multiple of it) satisfies a^r = 1 mod N. */
	| 'no-period'
	/** The period is odd, so a^(r/2) does not exist. Choose another a. */
	| 'odd-order'
	/** a^(r/2) = -1 mod N, which yields only the trivial factors 1 and N. */
	| 'trivial-root';

export type PeriodCheck = { r: number; power: number; holds: boolean };

export type ShorOutcome = {
	measured: number;
	/** The measured value as t bits, most significant first. */
	bits: string;
	/** measured / 2^t, the estimate of s/r. */
	phase: Fraction;
	phaseValue: number;
	quotients: number[];
	convergents: Fraction[];
	/** The convergent used: the last one whose denominator is below N. */
	candidate?: Fraction;
	/** Each tested r with a^r mod N. */
	checks: PeriodCheck[];
	order?: number;
	/** True when the period came from a multiple of the candidate denominator. */
	viaMultiple: boolean;
	halfPower?: number;
	factors?: [number, number];
	success: boolean;
	failure?: ShorFailure;
};

export type PostProcessOptions = {
	/**
	 * Also test multiples of the candidate denominator, as the specification
	 * does. This recovers the period when s and r share a factor (measuring 8
	 * gives 1/2 rather than 2/4). Default true.
	 */
	allowMultiples?: boolean;
};

export function postProcess(
	measured: number,
	{ N, a, t }: ShorParameters,
	options: PostProcessOptions = {}
): ShorOutcome {
	const allowMultiples = options.allowMultiples ?? true;
	const size = 2 ** t;
	if (!Number.isInteger(measured) || measured < 0 || measured >= size) {
		throw new RangeError(`Measured value must be from 0 to ${size - 1}`);
	}
	const quotients = continuedFraction(measured, size);
	const all = convergents(quotients);
	const outcome: ShorOutcome = {
		measured,
		bits: measured.toString(2).padStart(t, '0'),
		phase: { numerator: measured, denominator: size },
		phaseValue: measured / size,
		quotients,
		convergents: all,
		checks: [],
		viaMultiple: false,
		success: false
	};
	if (measured === 0) return { ...outcome, failure: 'zero-phase' };

	const usable = all.filter((c) => c.denominator < N);
	const candidate = usable[usable.length - 1];
	outcome.candidate = candidate;

	for (let r = candidate.denominator; r < N; r += candidate.denominator) {
		const power = modPow(a, r, N);
		outcome.checks.push({ r, power, holds: power === 1 });
		if (power === 1) {
			outcome.order = r;
			outcome.viaMultiple = r !== candidate.denominator;
			break;
		}
		if (!allowMultiples) break;
	}
	if (outcome.order === undefined) return { ...outcome, failure: 'no-period' };
	if (outcome.order % 2 !== 0) return { ...outcome, failure: 'odd-order' };

	const halfPower = modPow(a, outcome.order / 2, N);
	outcome.halfPower = halfPower;
	const p = gcd(halfPower - 1, N);
	const q = gcd(halfPower + 1, N);
	if (halfPower === N - 1 || p === 1 || p === N || q === 1 || q === N) {
		return { ...outcome, failure: 'trivial-root' };
	}
	return { ...outcome, factors: p < q ? [p, q] : [q, p], success: true };
}

/** Probability that one run succeeds: sum of P(x) over measurements that factor N. */
export function successProbability(
	distribution: ArrayLike<number>,
	params: ShorParameters,
	options: PostProcessOptions = {}
): number {
	let total = 0;
	for (let x = 0; x < distribution.length; x++) {
		if (distribution[x] > 0 && postProcess(x, params, options).success) total += distribution[x];
	}
	return total;
}

export type OrderTableRow = {
	a: number;
	order: number;
	even: boolean;
	halfPower?: number;
	result: 'factors' | 'odd-order' | 'trivial-root';
	factors?: [number, number];
};

/**
 * The specification's table of every base coprime to N, computed classically.
 * Module 5's "change the base" control renders this.
 */
export function orderTable(N: number): OrderTableRow[] {
	const rows: OrderTableRow[] = [];
	for (let a = 2; a < N; a++) {
		if (gcd(a, N) !== 1) continue;
		const order = multiplicativeOrder(a, N);
		const even = order % 2 === 0;
		if (!even) {
			rows.push({ a, order, even, result: 'odd-order' });
			continue;
		}
		const halfPower = modPow(a, order / 2, N);
		if (halfPower === N - 1) {
			rows.push({ a, order, even, halfPower, result: 'trivial-root' });
			continue;
		}
		const p = gcd(halfPower - 1, N);
		const q = gcd(halfPower + 1, N);
		rows.push({ a, order, even, halfPower, result: 'factors', factors: p < q ? [p, q] : [q, p] });
	}
	return rows;
}
