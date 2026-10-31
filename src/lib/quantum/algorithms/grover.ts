// Grover's search, applied to finding a Toy-4 key from known pairs.
//
// Start in the even superposition of all N = 2^n keys. Each iteration flips the
// sign of the fitting key (the oracle) and then inverts every amplitude about
// the mean (diffusion). Geometrically, each iteration turns the state by a
// fixed angle 2*theta towards the answer, where sin(theta) = sqrt(M/N) for M
// fitting keys. After k iterations:
//     P(answer) = sin^2((2k + 1) * theta)
// The best k is about (pi/4) * sqrt(N/M): square-root of the classical N/2
// guesses on average. Going further overshoots and the probability falls.

import { op, type Circuit, type GateOp, type Stage } from '../core/circuit.ts';
import { applyGate, applyPhase } from '../core/gates.ts';
import { applyInversionAboutMean, applyPhaseOracle } from '../core/oracle.ts';
import { StateVector } from '../core/state-vector.ts';

/** sin(theta) = sqrt(M/N): half the angle each iteration turns the state by. */
export function rotationAngle(N: number, M = 1): number {
	if (!(M >= 1 && M <= N)) throw new RangeError(`Need 1 <= M <= N, got M = ${M}, N = ${N}`);
	return Math.asin(Math.sqrt(M / N));
}

/** The iteration count that brings the state closest to the answer. */
export function optimalIterations(N: number, M = 1): number {
	return Math.max(0, Math.round(Math.PI / (4 * rotationAngle(N, M)) - 0.5));
}

/** Exact probability of measuring a fitting key after k iterations. */
export function successProbability(N: number, k: number, M = 1): number {
	return Math.sin((2 * k + 1) * rotationAngle(N, M)) ** 2;
}

/** Average guesses a classical search needs for one key in N: half the space. */
export function classicalExpectedTries(N: number): number {
	return N / 2;
}

/** The textbook gate form of diffusion: H, X, multi-controlled Z, X, H on every qubit. */
export function diffusionGateOps(n: number): GateOp[] {
	const all = Array.from({ length: n }, (_, q) => q);
	const layer = (gate: 'h' | 'x'): GateOp[] => all.map((q) => op.gate(gate, q));
	const controls = all.slice(0, -1);
	return [
		...layer('h'),
		...layer('x'),
		{ kind: 'phase', target: n - 1, angle: Math.PI, controls, label: 'Z' },
		...layer('x'),
		...layer('h')
	];
}

export function groverStages(iterations: number): Stage[] {
	return [
		{ id: 'superposition', title: 'Every key at once' },
		...Array.from({ length: iterations }, (_, k) => ({
			id: `iter-${k + 1}`,
			title: `Iteration ${k + 1}`
		}))
	];
}

/**
 * The circuit for display: Hadamards, then `iterations` pairs of oracle and
 * diffusion, each pair its own stage so the playhead can step by iteration.
 */
export function buildGroverCircuit(
	n: number,
	marked: ArrayLike<number>,
	iterations: number
): Circuit {
	if (!Number.isInteger(iterations) || iterations < 0)
		throw new RangeError('Iterations must be a whole number');
	const all = Array.from({ length: n }, (_, q) => q);
	const ops: GateOp[] = all.map((q) => op.h(q, { stage: 'superposition', label: 'H' }));
	for (let k = 1; k <= iterations; k++) {
		ops.push(op.oracle(all, marked, { stage: `iter-${k}`, label: 'Oracle' }));
		ops.push(op.diffusion(all, { stage: `iter-${k}`, label: 'Diffuse' }));
	}
	return { qubits: n, registers: [], stages: groverStages(iterations), ops };
}

/**
 * The state after k iterations, computed directly with the kernels (fast:
 * the slider can move freely even at 12 qubits).
 */
export function groverState(n: number, marked: ArrayLike<number>, iterations: number): StateVector {
	const sv = new StateVector(n);
	for (let q = 0; q < n; q++) applyGate(sv, 'h', q);
	for (let k = 0; k < iterations; k++) {
		applyPhaseOracle(sv, marked);
		applyInversionAboutMean(sv);
	}
	return sv;
}

/** Diffusion applied gate by gate, for checking the kernel against the textbook circuit. */
export function applyDiffusionGates(sv: StateVector): void {
	for (const o of diffusionGateOps(sv.qubits)) {
		if (o.kind === 'single') applyGate(sv, o.gate, o.target);
		else if (o.kind === 'phase') applyPhase(sv, o.target, o.angle, o.controls);
	}
}

/** Effective security in bits once Grover's algorithm is available: half. */
export function effectiveBits(keyBits: number): number {
	return keyBits / 2;
}
