// Circuits: an ordered list of gate operations, grouped into named stages.
// The stage tag is what the lesson narrative and the circuit playhead use to
// label where the visitor is ("superposition", "inverse QFT" and so on).

import { applyGate, applyPhase, applySwap, type SingleQubitGate } from './gates.ts';
import { applyInversionAboutMean, applyPhaseOracle } from './oracle.ts';
import { applyControlledPermutation } from './permutation.ts';
import { StateVector, type Register } from './state-vector.ts';

type OpBase = {
	/** Short text for the circuit diagram, such as "x7 mod 15". */
	label?: string;
	/** Id of the stage this operation belongs to. */
	stage?: string;
};

export type GateOp =
	| (OpBase & {
			kind: 'single';
			gate: SingleQubitGate;
			target: number;
			controls?: readonly number[];
	  })
	| (OpBase & { kind: 'phase'; target: number; angle: number; controls?: readonly number[] })
	| (OpBase & { kind: 'swap'; a: number; b: number; controls?: readonly number[] })
	| (OpBase & {
			kind: 'permutation';
			register: Register;
			table: ArrayLike<number>;
			controls?: readonly number[];
	  })
	/** Grover's oracle: flips the sign of every marked basis state (all qubits). */
	| (OpBase & { kind: 'oracle'; qubits: readonly number[]; marked: ArrayLike<number> })
	/** Grover's diffusion: inversion about the mean over all qubits. */
	| (OpBase & { kind: 'diffusion'; qubits: readonly number[] })
	/** Does nothing to the state; drawn greyed out to show a step that can be skipped. */
	| (OpBase & { kind: 'identity'; qubits: readonly number[]; reason: string });

export type Stage = { readonly id: string; readonly title: string };

export type Circuit = {
	readonly qubits: number;
	readonly registers: readonly Register[];
	readonly stages: readonly Stage[];
	readonly ops: readonly GateOp[];
};

/** Builders, so circuit code reads like the circuit diagram. */
export const op = {
	gate: (gate: SingleQubitGate, target: number, extra: OpBase = {}): GateOp => ({
		kind: 'single',
		gate,
		target,
		...extra
	}),
	h: (target: number, extra: OpBase = {}): GateOp => op.gate('h', target, extra),
	x: (target: number, extra: OpBase = {}): GateOp => op.gate('x', target, extra),
	cx: (control: number, target: number, extra: OpBase = {}): GateOp => ({
		kind: 'single',
		gate: 'x',
		target,
		controls: [control],
		...extra
	}),
	phase: (target: number, angle: number, extra: OpBase = {}): GateOp => ({
		kind: 'phase',
		target,
		angle,
		...extra
	}),
	cphase: (control: number, target: number, angle: number, extra: OpBase = {}): GateOp => ({
		kind: 'phase',
		target,
		angle,
		controls: [control],
		...extra
	}),
	swap: (a: number, b: number, extra: OpBase = {}): GateOp => ({ kind: 'swap', a, b, ...extra }),
	permutation: (
		register: Register,
		table: ArrayLike<number>,
		controls: readonly number[],
		extra: OpBase = {}
	): GateOp => ({ kind: 'permutation', register, table, controls, ...extra }),
	oracle: (qubits: readonly number[], marked: ArrayLike<number>, extra: OpBase = {}): GateOp => ({
		kind: 'oracle',
		qubits,
		marked,
		...extra
	}),
	diffusion: (qubits: readonly number[], extra: OpBase = {}): GateOp => ({
		kind: 'diffusion',
		qubits,
		...extra
	}),
	identity: (qubits: readonly number[], reason: string, extra: OpBase = {}): GateOp => ({
		kind: 'identity',
		qubits,
		reason,
		...extra
	})
};

/** The qubits an operation touches, for drawing and validation. */
export function opQubits(o: GateOp): number[] {
	const controls = 'controls' in o && o.controls ? [...o.controls] : [];
	switch (o.kind) {
		case 'single':
		case 'phase':
			return [...controls, o.target];
		case 'swap':
			return [...controls, o.a, o.b];
		case 'permutation':
			return [
				...controls,
				...Array.from({ length: o.register.size }, (_, k) => o.register.offset + k)
			];
		case 'oracle':
		case 'diffusion':
		case 'identity':
			return [...o.qubits];
	}
}

export function applyOp(sv: StateVector, o: GateOp): void {
	switch (o.kind) {
		case 'single':
			return applyGate(sv, o.gate, o.target, o.controls);
		case 'phase':
			return applyPhase(sv, o.target, o.angle, o.controls);
		case 'swap':
			return applySwap(sv, o.a, o.b, o.controls);
		case 'permutation':
			return applyControlledPermutation(sv, o.register, o.table, o.controls);
		case 'oracle':
			requireWholeRegister(sv, o.qubits, 'oracle');
			return applyPhaseOracle(sv, o.marked);
		case 'diffusion':
			requireWholeRegister(sv, o.qubits, 'diffusion');
			return applyInversionAboutMean(sv);
		case 'identity':
			return;
	}
}

/** The oracle and diffusion kernels act on every qubit; say so if asked otherwise. */
function requireWholeRegister(sv: StateVector, qubits: readonly number[], what: string): void {
	if (qubits.length !== sv.qubits || !qubits.every((q, i) => q === i)) {
		throw new RangeError(`The ${what} operation acts on all ${sv.qubits} qubits, in order`);
	}
}

/** Throws if any operation refers to a qubit or stage the circuit does not have. */
export function validateCircuit(circuit: Circuit): void {
	const stageIds = new Set(circuit.stages.map((s) => s.id));
	circuit.ops.forEach((o, index) => {
		for (const q of opQubits(o)) {
			if (!Number.isInteger(q) || q < 0 || q >= circuit.qubits) {
				throw new RangeError(
					`Operation ${index} uses qubit ${q}, outside ${circuit.qubits} qubits`
				);
			}
		}
		if (o.stage !== undefined && !stageIds.has(o.stage)) {
			throw new RangeError(`Operation ${index} names unknown stage "${o.stage}"`);
		}
	});
}

export type Snapshot = {
	/** Index of the last operation applied; -1 for the initial state. */
	readonly afterOp: number;
	/** Stage of that operation, if any. */
	readonly stage: string | undefined;
	readonly state: StateVector;
};

export type RunOptions = {
	/** Starting state; defaults to |0...0>. It is copied, never modified. */
	initial?: StateVector;
	/**
	 * Which states to keep: none; after every operation ('ops', for scrubbing a
	 * small circuit gate by gate); or at the end of each stage ('stages', for
	 * larger circuits such as the 15-qubit N = 21 preset).
	 */
	snapshots?: 'none' | 'ops' | 'stages';
	/** Apply only operations 0 .. stopAfter (inclusive). */
	stopAfter?: number;
};

export type RunResult = { state: StateVector; snapshots: Snapshot[] };

export function runCircuit(circuit: Circuit, options: RunOptions = {}): RunResult {
	validateCircuit(circuit);
	const mode = options.snapshots ?? 'none';
	let state: StateVector;
	if (options.initial) {
		if (options.initial.qubits !== circuit.qubits)
			throw new RangeError('Initial state size mismatch');
		state = options.initial.clone();
	} else {
		state = new StateVector(circuit.qubits);
	}
	const snapshots: Snapshot[] = [];
	if (mode !== 'none') snapshots.push({ afterOp: -1, stage: undefined, state: state.clone() });

	const last = Math.min(options.stopAfter ?? circuit.ops.length - 1, circuit.ops.length - 1);
	for (let i = 0; i <= last; i++) {
		const o = circuit.ops[i];
		applyOp(state, o);
		const stageEnds = i === last || circuit.ops[i + 1].stage !== o.stage;
		if (mode === 'ops' || (mode === 'stages' && stageEnds)) {
			snapshots.push({ afterOp: i, stage: o.stage, state: state.clone() });
		}
	}
	return { state, snapshots };
}
