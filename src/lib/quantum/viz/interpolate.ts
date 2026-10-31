// Smooth transitions between two frames of a quantum state, for Svelte's Tween.
// Probabilities blend linearly. Phases take the shorter way round the circle,
// so a step from just below 2*pi to just above 0 does not spin backwards. An
// amplitude that appears or vanishes keeps the phase of the side where it
// exists, so it fades in or out without changing colour.

import { TAU } from '../core/complex.ts';

export type FrameValues = { probabilities: Float64Array; phases: Float64Array };

const PRESENT = 1e-12;

export function interpolateFrames(a: FrameValues, b: FrameValues): (t: number) => FrameValues {
	if (a.probabilities.length !== b.probabilities.length) return () => b;
	const n = b.probabilities.length;
	return (t: number) => {
		if (t >= 1) return b;
		const probabilities = new Float64Array(n);
		const phases = new Float64Array(n);
		for (let i = 0; i < n; i++) {
			const pa = a.probabilities[i];
			const pb = b.probabilities[i];
			probabilities[i] = pa + (pb - pa) * t;
			if (pa < PRESENT) phases[i] = b.phases[i];
			else if (pb < PRESENT) phases[i] = a.phases[i];
			else {
				let d = b.phases[i] - a.phases[i];
				if (d > Math.PI) d -= TAU;
				if (d < -Math.PI) d += TAU;
				phases[i] = (((a.phases[i] + d * t) % TAU) + TAU) % TAU;
			}
		}
		return { probabilities, phases };
	};
}
