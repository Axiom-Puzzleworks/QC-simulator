import { describe, expect, it } from 'vitest';
import {
	PRESETS,
	amplitudesFromAngles,
	anglesFromAmplitudes,
	clampAngles,
	probabilities,
	project,
	projectPoint,
	toCartesian,
	unproject
} from '../../../src/lib/quantum/viz/bloch.ts';
import { applyGate } from '../../../src/lib/quantum/core/gates.ts';
import { StateVector } from '../../../src/lib/quantum/core/state-vector.ts';

describe('Bloch sphere geometry', () => {
	it('puts |0> at the top and |1> at the bottom, and |+> on the equator', () => {
		expect(project({ theta: 0, phi: 0 }).y).toBeGreaterThan(0.9);
		expect(project({ theta: Math.PI, phi: 0 }).y).toBeLessThan(-0.9);
		expect(Math.abs(toCartesian({ theta: Math.PI / 2, phi: 0 })[2])).toBeLessThan(1e-12);
	});

	it('gives the probabilities of the Born rule', () => {
		expect(probabilities({ theta: 0, phi: 0 })).toEqual([1, 0]);
		const [p0, p1] = probabilities({ theta: Math.PI / 2, phi: 1 });
		expect(p0).toBeCloseTo(0.5, 12);
		expect(p1).toBeCloseTo(0.5, 12);
	});

	it('projects onto the unit disc, orthonormally', () => {
		for (let k = 0; k < 50; k++) {
			const p = project({ theta: (k * 0.37) % Math.PI, phi: k * 0.91 });
			expect(Math.hypot(p.x, p.y, p.depth)).toBeCloseTo(1, 12);
		}
	});

	it('unproject inverts project for every point facing the viewer', () => {
		for (let k = 0; k < 200; k++) {
			const angles = clampAngles({ theta: (k * 0.123) % Math.PI, phi: k * 0.71 });
			const p = project(angles);
			if (p.depth < 0.05) continue;
			const back = toCartesian(unproject(p.x, p.y));
			const orig = toCartesian(angles);
			for (let i = 0; i < 3; i++) expect(back[i]).toBeCloseTo(orig[i], 9);
		}
	});

	it('maps a point outside the disc to the rim', () => {
		const p = projectPoint(toCartesian(unproject(3, 0)));
		expect(Math.hypot(p.x, p.y)).toBeCloseTo(1, 9);
	});

	it('round-trips amplitudes and removes the global phase', () => {
		const angles = { theta: 1.1, phi: 2.3 };
		const [a, b, c, d] = amplitudesFromAngles(angles);
		const back = anglesFromAmplitudes(a, b, c, d);
		expect(back.theta).toBeCloseTo(1.1, 12);
		expect(back.phi).toBeCloseTo(2.3, 12);
		// Multiply both amplitudes by i: same point on the sphere.
		const rotated = anglesFromAmplitudes(-b, a, -d, c);
		expect(rotated.theta).toBeCloseTo(1.1, 12);
		expect(rotated.phi).toBeCloseTo(2.3, 12);
		expect(anglesFromAmplitudes(0, 0, 1, 0)).toEqual({ theta: Math.PI, phi: 0 });
	});

	it('agrees with the engine: H|0> is |+>, then S takes it to |+i>', () => {
		const sv = new StateVector(1);
		applyGate(sv, 'h', 0);
		let angles = anglesFromAmplitudes(sv.re[0], sv.im[0], sv.re[1], sv.im[1]);
		expect(angles.theta).toBeCloseTo(Math.PI / 2, 12);
		expect(angles.phi).toBeCloseTo(0, 12);
		applyGate(sv, 's', 0);
		angles = anglesFromAmplitudes(sv.re[0], sv.im[0], sv.re[1], sv.im[1]);
		expect(angles.phi).toBeCloseTo(Math.PI / 2, 12);
	});

	it('has the five named presets', () => {
		expect(PRESETS.map((p) => p.label)).toEqual(['|0⟩', '|1⟩', '|+⟩', '|−⟩', '|+i⟩']);
	});
});
