// The Web Worker that runs the simulation off the main thread, so the page
// never freezes. Comlink turns the method calls below into messages. Frames are
// transferred (moved, not copied) back to the page.

import { expose, transfer } from 'comlink';
import { SimulationEngine, stressTest, type SnapshotMode } from './engine.ts';
import type { PostProcessOptions, ShorParameters } from '../algorithms/shor.ts';
import type { Register } from '../core/state-vector.ts';

const engine = new SimulationEngine();

const api = {
	loadShor: (params: ShorParameters, mode: SnapshotMode) => engine.loadShor(params, mode),
	frame: (index: number) => {
		const f = engine.frame(index);
		return transfer(f, [f.probabilities.buffer, f.phases.buffer]);
	},
	sample: (index: number, reg: Register, shots: number, seed: number) => {
		const counts = engine.sample(index, reg, shots, seed);
		return transfer(counts, [counts.buffer]);
	},
	stressTest: (qubits: number) => stressTest(qubits),
	shorBatch: (
		params: ShorParameters,
		runs: number,
		seed: number,
		options: PostProcessOptions,
		onProgress?: (done: number) => void
	) => engine.shorBatch(params, runs, seed, options, onProgress)
};

export type SimulationApi = typeof api;

expose(api);
