// A reactive session over one Shor order-finding circuit, for the components.
//
// - On construction it runs the circuit on the main thread. That is cheap for
//   the presets, and it means a prerendered page already contains a real frame
//   (the site's rule: content never waits for hydration).
// - connect(), called from onMount, moves the work to a Web Worker and releases
//   the main-thread copy. From then on frames come from the worker.
// - seek() is safe to call rapidly, for example while dragging the playhead:
//   a slow reply for an old position never overwrites a newer one.

import { proxy, releaseProxy, wrap, type Remote } from 'comlink';
import {
	buildOrderFindingCircuit,
	type OrderFindingCircuit,
	type PostProcessOptions,
	type ShorParameters
} from '../algorithms/shor.ts';
import {
	SimulationEngine,
	marginalFrom,
	type Frame,
	type FrameMeta,
	type ShorBatchResult,
	type SnapshotMode
} from './engine.ts';
import type { SimulationApi } from './sim.worker.ts';

const EMPTY_FRAME: Frame = {
	index: 0,
	afterOp: -1,
	stage: undefined,
	probabilities: new Float64Array(0),
	phases: new Float64Array(0)
};

export type SessionOptions = {
	/** Snapshot every operation ('ops') or only stage ends ('stages', for large circuits). */
	mode?: SnapshotMode;
	/** Opening frame: 'start', 'end', or a frame index. Default 'end'. */
	start?: 'start' | 'end' | number;
};

export class ShorSession {
	readonly params: ShorParameters;
	readonly mode: SnapshotMode;
	/** The circuit, built on the main thread for drawing. */
	readonly circuit: OrderFindingCircuit;
	/**
	 * Probability of each counting-register value at the end of the circuit:
	 * what a measurement samples from, whatever frame is being shown.
	 */
	readonly finalDistribution: Float64Array;

	frames: FrameMeta[] = $state.raw([]);
	/** Index of the current frame in `frames`. */
	position = $state(0);
	/** The state at `position`. */
	frame: Frame = $state.raw(EMPTY_FRAME);
	/** Where the simulation runs now. */
	backend: 'main-thread' | 'worker' = $state('main-thread');

	#local: SimulationEngine | undefined;
	#worker: Worker | undefined;
	#remote: Remote<SimulationApi> | undefined;
	// A private cache, deliberately not reactive: components react to `frame`.
	// eslint-disable-next-line svelte/prefer-svelte-reactivity
	#cache = new Map<number, Frame>();
	#latest = 0;

	constructor(params: ShorParameters, options: SessionOptions = {}) {
		this.params = params;
		this.mode = options.mode ?? 'ops';
		this.circuit = buildOrderFindingCircuit(params);
		const local = new SimulationEngine();
		this.frames = local.loadCircuit(this.circuit, this.mode).frames;
		const start = options.start ?? 'end';
		const index =
			start === 'start' ? 0 : start === 'end' ? this.frames.length - 1 : this.#clamp(start);
		this.position = index;
		this.frame = local.frame(index);
		this.#cache.set(index, this.frame);
		this.finalDistribution = marginalFrom(
			local.frame(this.frames.length - 1).probabilities,
			this.circuit.counting
		);
		this.#local = local;
	}

	/** Last operation applied in the current frame; -1 before the first. */
	get afterOp(): number {
		return this.frames[this.position]?.afterOp ?? -1;
	}

	/** Probability of each counting-register value in the current frame. */
	get countingDistribution(): Float64Array {
		return marginalFrom(this.frame.probabilities, this.circuit.counting);
	}

	/** Move the simulation into a Web Worker. Browser only: call it from onMount. */
	async connect(): Promise<void> {
		if (this.#remote || typeof Worker === 'undefined') return;
		// The URL only locates the worker script for the bundler; it is not state.
		// eslint-disable-next-line svelte/prefer-svelte-reactivity
		const worker = new Worker(new URL('./sim.worker.ts', import.meta.url), { type: 'module' });
		const remote = wrap<SimulationApi>(worker);
		await remote.loadShor(this.params, this.mode);
		this.#worker = worker;
		this.#remote = remote;
		this.#local = undefined;
		this.backend = 'worker';
	}

	/** Show frame `index` (clamped to the valid range). */
	async seek(index: number): Promise<void> {
		const target = this.#clamp(index);
		this.position = target;
		const request = ++this.#latest;
		const frame = await this.#getFrame(target);
		if (request === this.#latest) this.frame = frame;
	}

	/** Show the state just after operation `afterOp` (-1 for the initial state). */
	seekAfterOp(afterOp: number): Promise<void> {
		let index = 0;
		for (const f of this.frames) if (f.afterOp <= afterOp) index = f.index;
		return this.seek(index);
	}

	/** Tally `shots` measurements of the counting register at the end of the circuit. */
	async sample(shots: number, seed: number): Promise<Uint32Array> {
		const last = this.frames.length - 1;
		if (this.#remote) return this.#remote.sample(last, this.circuit.counting, shots, seed);
		return this.#localEngine().sample(last, this.circuit.counting, shots, seed);
	}

	/** Run the whole algorithm `runs` times, reporting progress. */
	async batch(
		runs: number,
		seed: number,
		options: PostProcessOptions = {},
		onProgress?: (done: number) => void
	): Promise<ShorBatchResult> {
		if (this.#remote) {
			return this.#remote.shorBatch(
				this.params,
				runs,
				seed,
				options,
				onProgress ? proxy(onProgress) : undefined
			);
		}
		return this.#localEngine().shorBatch(this.params, runs, seed, options, onProgress);
	}

	/** Stop the worker. Call from the component's cleanup. */
	destroy(): void {
		this.#remote?.[releaseProxy]();
		this.#worker?.terminate();
		this.#remote = undefined;
		this.#worker = undefined;
	}

	#clamp(index: number): number {
		return Math.min(Math.max(Math.round(index), 0), this.frames.length - 1);
	}

	#localEngine(): SimulationEngine {
		if (!this.#local) {
			this.#local = new SimulationEngine();
			this.#local.loadCircuit(this.circuit, this.mode);
		}
		return this.#local;
	}

	async #getFrame(index: number): Promise<Frame> {
		const cached = this.#cache.get(index);
		if (cached) return cached;
		const frame = this.#remote ? await this.#remote.frame(index) : this.#localEngine().frame(index);
		this.#cache.set(index, frame);
		return frame;
	}
}
