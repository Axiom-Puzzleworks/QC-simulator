import { describe, expect, it, vi } from 'vitest';
import {
	SHOR_PRESETS,
	buildOrderFindingCircuit
} from '../../../src/lib/quantum/algorithms/shor.ts';
import { runCircuit } from '../../../src/lib/quantum/core/circuit.ts';
import {
	SimulationEngine,
	marginalFrom,
	stressTest
} from '../../../src/lib/quantum/worker/engine.ts';

const spec = SHOR_PRESETS.rsa15;

describe('SimulationEngine', () => {
	it('loads the N = 15 circuit with a frame before and after every operation', () => {
		const engine = new SimulationEngine();
		const summary = engine.loadShor(spec, 'ops');
		expect(summary.qubits).toBe(8);
		expect(summary.opCount).toBe(21);
		expect(summary.frames).toHaveLength(22);
		expect(summary.frames[0]).toEqual({ index: 0, afterOp: -1, stage: undefined });
		expect(summary.frames[21]).toEqual({ index: 21, afterOp: 20, stage: 'iqft' });
		expect(engine.frameCount()).toBe(22);
	});

	it('keeps only stage ends in stages mode', () => {
		const engine = new SimulationEngine();
		const { frames } = engine.loadShor(spec, 'stages');
		expect(frames.map((f) => f.stage)).toEqual([
			undefined,
			'setup',
			'superposition',
			'modexp',
			'iqft'
		]);
	});

	it('returns frames identical to the circuit runner, as fresh copies', () => {
		const engine = new SimulationEngine();
		engine.loadShor(spec, 'ops');
		const { snapshots } = runCircuit(buildOrderFindingCircuit(spec), { snapshots: 'ops' });
		for (const index of [0, 1, 5, 21]) {
			const frame = engine.frame(index);
			expect(Array.from(frame.probabilities)).toEqual(
				Array.from(snapshots[index].state.probabilities())
			);
			expect(Array.from(frame.phases)).toEqual(Array.from(snapshots[index].state.phases()));
		}
		expect(engine.frame(3).probabilities).not.toBe(engine.frame(3).probabilities);
		expect(() => engine.frame(22)).toThrow(RangeError);
	});

	it('samples the counting register reproducibly from a seed', () => {
		const engine = new SimulationEngine();
		const circuit = buildOrderFindingCircuit(spec);
		engine.loadCircuit(circuit, 'stages');
		const a = engine.sample(4, circuit.counting, 400, 7);
		const b = engine.sample(4, circuit.counting, 400, 7);
		expect(Array.from(a)).toEqual(Array.from(b));
		expect(a.reduce((s, v) => s + v, 0)).toBe(400);
		for (const x of [0, 4, 8, 12]) expect(a[x]).toBeGreaterThan(60);
		expect(a[1] + a[2] + a[3]).toBe(0);
	});

	it('runs Shor many times: about 75% success, failures only from measuring 0', () => {
		const engine = new SimulationEngine();
		const progress = vi.fn();
		const result = engine.shorBatch(spec, 2000, 11, {}, progress);
		expect(result.runs).toBe(2000);
		expect(result.successes / 2000).toBeGreaterThan(0.71);
		expect(result.successes / 2000).toBeLessThan(0.79);
		expect(result.failures['zero-phase']).toBe(2000 - result.successes);
		expect(result.failures['no-period'] + result.failures['trivial-root']).toBe(0);
		expect(result.measured.reduce((s, v) => s + v, 0)).toBe(2000);
		expect(progress).toHaveBeenLastCalledWith(2000);
		expect(progress.mock.calls.length).toBeLessThanOrEqual(21);
	});

	it('runs Shor without the multiple check: about 50% success', () => {
		const result = new SimulationEngine().shorBatch(spec, 2000, 12, { allowMultiples: false });
		expect(result.successes / 2000).toBeGreaterThan(0.46);
		expect(result.successes / 2000).toBeLessThan(0.54);
		expect(result.failures['no-period']).toBeGreaterThan(0);
	});

	it('computes register marginals from frame probabilities', () => {
		const engine = new SimulationEngine();
		const circuit = buildOrderFindingCircuit(spec);
		engine.loadCircuit(circuit, 'stages');
		const marginal = marginalFrom(engine.frame(4).probabilities, circuit.counting);
		expect(Array.from(marginal).map((p) => Math.round(p * 100) / 100)).toEqual([
			0.25, 0, 0, 0, 0.25, 0, 0, 0, 0.25, 0, 0, 0, 0.25, 0, 0, 0
		]);
	});
});

describe('stressTest (module 7 experiment)', () => {
	it('puts every qubit into superposition and reports the memory used', () => {
		let t = 0;
		const r = stressTest(10, () => (t += 5));
		expect(r.qubits).toBe(10);
		expect(r.bytes).toBe(16 * 1024);
		expect(r.milliseconds).toBe(5);
		expect(r.totalProbability).toBeCloseTo(1, 12);
		expect(r.eachProbability).toBeCloseTo(1 / 1024, 12);
	});

	it('times with performance.now by default', () => {
		expect(stressTest(2).milliseconds).toBeGreaterThanOrEqual(0);
	});
});
