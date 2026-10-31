// The simulation engine's message-friendly API. The same class runs inside the
// Web Worker (sim.worker.ts) and, synchronously, on the main thread when a
// page is prerendered or a test needs it. Everything it returns is plain data
// and typed arrays, so it crosses the worker boundary cheaply.

import { runCircuit, type Circuit, type Snapshot } from '../core/circuit.ts';
import { createRng, sampleCounts, sampleIndex } from '../core/measure.ts';
import { readRegister, type Register } from '../core/state-vector.ts';
import {
	buildOrderFindingCircuit,
	postProcess,
	type PostProcessOptions,
	type ShorFailure,
	type ShorParameters
} from '../algorithms/shor.ts';

export type SnapshotMode = 'ops' | 'stages';

/** Where a frame sits in its circuit. */
export type FrameMeta = {
	/** Position in the frame list (0 is the initial state). */
	index: number;
	/** Last operation applied; -1 for the initial state. */
	afterOp: number;
	stage: string | undefined;
};

/** One state of the register, ready to draw. */
export type Frame = FrameMeta & {
	/** |amplitude|^2 for every basis state. */
	probabilities: Float64Array;
	/** Phase in [0, 2*pi) for every basis state; 0 where the amplitude is zero. */
	phases: Float64Array;
};

export type LoadSummary = {
	qubits: number;
	opCount: number;
	frames: FrameMeta[];
};

export type ShorBatchResult = {
	runs: number;
	successes: number;
	/** How often each counting-register value was measured. */
	measured: Uint32Array;
	failures: Record<ShorFailure, number>;
};

/** Probability of each value of `reg`, from a frame's probabilities. */
export function marginalFrom(probabilities: ArrayLike<number>, reg: Register): Float64Array {
	const out = new Float64Array(2 ** reg.size);
	for (let i = 0; i < probabilities.length; i++) out[readRegister(i, reg)] += probabilities[i];
	return out;
}

export class SimulationEngine {
	#snapshots: Snapshot[] = [];

	/** Run a circuit and keep its snapshots. */
	loadCircuit(circuit: Circuit, mode: SnapshotMode = 'ops'): LoadSummary {
		const { snapshots } = runCircuit(circuit, { snapshots: mode });
		this.#snapshots = snapshots;
		return {
			qubits: circuit.qubits,
			opCount: circuit.ops.length,
			frames: snapshots.map((s, index) => ({ index, afterOp: s.afterOp, stage: s.stage }))
		};
	}

	/**
	 * Build and run Shor's order-finding circuit here, rather than receiving a
	 * circuit: the main thread builds its own copy for drawing, so nothing large
	 * has to cross the worker boundary.
	 */
	loadShor(params: ShorParameters, mode: SnapshotMode = 'ops'): LoadSummary {
		return this.loadCircuit(buildOrderFindingCircuit(params), mode);
	}

	frameCount(): number {
		return this.#snapshots.length;
	}

	frame(index: number): Frame {
		const snapshot = this.#snapshots[index];
		if (!snapshot) throw new RangeError(`No frame ${index}; ${this.#snapshots.length} loaded`);
		return {
			index,
			afterOp: snapshot.afterOp,
			stage: snapshot.stage,
			probabilities: snapshot.state.probabilities(),
			phases: snapshot.state.phases()
		};
	}

	/** Measurement tally of `reg` in frame `index`: `shots` samples from `seed`. */
	sample(index: number, reg: Register, shots: number, seed: number): Uint32Array {
		const dist = marginalFrom(this.frame(index).probabilities, reg);
		return sampleCounts(dist, shots, createRng(seed));
	}

	/**
	 * Run Shor's algorithm `runs` times from the final distribution, with the
	 * full classical post-processing on each measurement. `onProgress` is
	 * called with the number of runs completed, at most about 20 times.
	 */
	shorBatch(
		params: ShorParameters,
		runs: number,
		seed: number,
		options: PostProcessOptions = {},
		onProgress?: (done: number) => void
	): ShorBatchResult {
		const circuit = buildOrderFindingCircuit(params);
		const { state } = runCircuit(circuit);
		const dist = marginalFrom(state.probabilities(), circuit.counting);
		const rng = createRng(seed);
		const result: ShorBatchResult = {
			runs,
			successes: 0,
			measured: new Uint32Array(dist.length),
			failures: { 'zero-phase': 0, 'no-period': 0, 'odd-order': 0, 'trivial-root': 0 }
		};
		const every = Math.max(1, Math.floor(runs / 20));
		for (let run = 1; run <= runs; run++) {
			const x = sampleIndex(dist, rng);
			result.measured[x]++;
			const outcome = postProcess(x, params, options);
			if (outcome.success) result.successes++;
			else result.failures[outcome.failure!]++;
			if (onProgress && (run % every === 0 || run === runs)) onProgress(run);
		}
		return result;
	}
}
