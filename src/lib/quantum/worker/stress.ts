// Runs the module 7 "try 24 qubits" experiment in a worker of its own, which
// is terminated afterwards so the quarter-gigabyte it allocates is released
// at once rather than whenever the garbage collector gets round to it.

import { wrap } from 'comlink';
import type { StressResult } from './engine.ts';
import type { SimulationApi } from './sim.worker.ts';

export type StressCheck = { allowed: boolean; reason: string };

/**
 * Whether this device should attempt the experiment. `deviceMemory` is the
 * browser's coarse memory figure in gigabytes (Chromium only; undefined
 * elsewhere, in which case the visitor's confirmation is the only gate).
 */
export function stressCheck(qubits: number, deviceMemory: number | undefined): StressCheck {
	const needGb = (16 * 2 ** qubits) / 1024 ** 3;
	if (deviceMemory !== undefined && deviceMemory < 4) {
		return {
			allowed: false,
			reason: `This device reports about ${deviceMemory} GB of memory. The experiment needs ${formatGb(needGb)} for the state alone, so it is switched off here.`
		};
	}
	return {
		allowed: true,
		reason: `The experiment allocates ${formatGb(needGb)} in this tab for a few seconds.`
	};
}

function formatGb(gb: number): string {
	return gb >= 1 ? `${gb} GB` : `${Math.round(gb * 1024)} MB`;
}

export async function runStressTest(qubits: number): Promise<StressResult> {
	const worker = new Worker(new URL('./sim.worker.ts', import.meta.url), { type: 'module' });
	try {
		return await wrap<SimulationApi>(worker).stressTest(qubits);
	} finally {
		worker.terminate();
	}
}
