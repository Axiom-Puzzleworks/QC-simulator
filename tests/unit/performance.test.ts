// Timing budgets from the implementation plan. They live in their own file so
// the coverage run can leave them out: coverage instrumentation slows tight
// loops by an order of magnitude, and a single cold measurement once took
// 160 ms on CI against a 100 ms budget. CI runs this file separately, without
// instrumentation (`npm run test:perf`).
//
// Each test warms up once (JIT compilation), then keeps the best of several
// runs, which measures the engine rather than the runner's busiest moment.

import { describe, expect, it } from 'vitest';
import { SHOR_PRESETS, runOrderFinding } from '../../src/lib/quantum/algorithms/shor.ts';
import { applyGate, applyPhase } from '../../src/lib/quantum/core/gates.ts';
import { StateVector } from '../../src/lib/quantum/core/state-vector.ts';

function bestOf(runs: number, work: () => void): number {
	work();
	let best = Infinity;
	for (let run = 0; run < runs; run++) {
		const start = performance.now();
		work();
		best = Math.min(best, performance.now() - start);
	}
	return best;
}

describe('performance budgets', () => {
	it('a 16-qubit Hadamard layer plus 50 controlled phases takes under 100 ms', () => {
		let sv = new StateVector(16);
		const best = bestOf(5, () => {
			sv = new StateVector(16);
			for (let q = 0; q < 16; q++) applyGate(sv, 'h', q);
			for (let k = 0; k < 50; k++) applyPhase(sv, k % 16, 0.1 * k, [(k + 1) % 16]);
		});
		expect(Math.abs(sv.norm() - 1)).toBeLessThan(1e-12);
		expect(best).toBeLessThan(100);
	});

	it('Grover on a 12-bit key, 50 iterations, takes under 50 ms (the module 6 maximum)', async () => {
		const { groverState, optimalIterations } =
			await import('../../src/lib/quantum/algorithms/grover.ts');
		const marked = new Uint8Array(4096);
		marked[2931] = 1;
		expect(optimalIterations(4096)).toBe(50);
		expect(bestOf(3, () => groverState(12, marked, 50))).toBeLessThan(50);
	});

	it('Grover on a 16-bit key, 201 iterations, takes under 500 ms', async () => {
		const { groverState, optimalIterations } =
			await import('../../src/lib/quantum/algorithms/grover.ts');
		const marked = new Uint8Array(65536);
		marked[12345] = 1;
		expect(bestOf(2, () => groverState(16, marked, optimalIterations(65536)))).toBeLessThan(500);
	});

	it('the 15-qubit N = 21 order-finding circuit runs in well under a second', () => {
		expect(bestOf(3, () => runOrderFinding(SHOR_PRESETS.rsa21))).toBeLessThan(1000);
	});
});
