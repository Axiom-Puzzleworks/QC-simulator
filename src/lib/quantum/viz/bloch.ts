// Bloch-sphere geometry for one qubit, drawn as a flat SVG (no 3D engine).
//
//   |psi> = cos(theta/2)|0> + e^(i*phi) sin(theta/2)|1>
//   theta in [0, pi] is the angle from |0> (top) towards |1> (bottom);
//   phi in [0, 2*pi) is the phase, the angle around the equator.
//
// The sphere is drawn by orthographic projection from a viewpoint a little
// above the equator and turned to one side, so all three axes are visible:
//   1. turn about the vertical axis by the azimuth A:
//        x1 = x cos A - y sin A,   y1 = x sin A + y cos A
//   2. tilt the top towards the viewer by the elevation E (the viewer looks
//      along +y1, so y1 < 0 is the near side):
//        screen x = x1
//        screen y = z cos E + y1 sin E          (up is positive)
//        depth    = -y1 cos E + z sin E         (positive faces the viewer)
// The rows are orthonormal, so unproject() inverts this exactly.

import { TAU, phaseOf } from '../core/complex';

export type BlochAngles = { theta: number; phi: number };
export type Projected = { x: number; y: number; depth: number };
type Vec3 = [number, number, number];

// The textbook view: the x axis (|+>) comes towards the viewer and slightly
// left, the y axis (|+i>) points right, |0> is at the top.
export const VIEW = { azimuth: -1.9, elevation: 0.3 } as const;

export function clampAngles({ theta, phi }: BlochAngles): BlochAngles {
	return {
		theta: Math.min(Math.PI, Math.max(0, theta)),
		phi: ((phi % TAU) + TAU) % TAU
	};
}

/** Amplitudes of |0> and |1> as [re0, im0, re1, im1]. */
export function amplitudesFromAngles({
	theta,
	phi
}: BlochAngles): [number, number, number, number] {
	const a = Math.cos(theta / 2);
	const b = Math.sin(theta / 2);
	return [a, 0, b * Math.cos(phi), b * Math.sin(phi)];
}

/**
 * Angles of a normalised single-qubit state, with the global phase removed so
 * that the |0> amplitude is real and non-negative.
 */
export function anglesFromAmplitudes(
	re0: number,
	im0: number,
	re1: number,
	im1: number
): BlochAngles {
	const m0 = Math.hypot(re0, im0);
	const m1 = Math.hypot(re1, im1);
	const theta = 2 * Math.atan2(m1, m0);
	const phi = m0 < 1e-12 || m1 < 1e-12 ? 0 : phaseOf(re1, im1) - phaseOf(re0, im0);
	return clampAngles({ theta, phi });
}

/** [P(0), P(1)]. */
export function probabilities({ theta }: BlochAngles): [number, number] {
	const p1 = Math.sin(theta / 2) ** 2;
	return [1 - p1, p1];
}

export function toCartesian({ theta, phi }: BlochAngles): Vec3 {
	return [Math.sin(theta) * Math.cos(phi), Math.sin(theta) * Math.sin(phi), Math.cos(theta)];
}

export function projectPoint([x, y, z]: Vec3): Projected {
	const { azimuth: A, elevation: E } = VIEW;
	const x1 = x * Math.cos(A) - y * Math.sin(A);
	const y1 = x * Math.sin(A) + y * Math.cos(A);
	return {
		x: x1,
		y: z * Math.cos(E) + y1 * Math.sin(E),
		depth: -y1 * Math.cos(E) + z * Math.sin(E)
	};
}

export function project(angles: BlochAngles): Projected {
	return projectPoint(toCartesian(angles));
}

/**
 * The state under a screen point (unit radius, y up), taking the hemisphere
 * that faces the viewer. Points outside the disc map to its rim.
 */
export function unproject(sx: number, sy: number): BlochAngles {
	const { azimuth: A, elevation: E } = VIEW;
	let u = sx;
	let v = sy;
	const r = Math.hypot(u, v);
	if (r > 1) {
		u /= r;
		v /= r;
	}
	const d = Math.sqrt(Math.max(0, 1 - u * u - v * v));
	const z = v * Math.cos(E) + d * Math.sin(E);
	const y1 = v * Math.sin(E) - d * Math.cos(E);
	const x = u * Math.cos(A) + y1 * Math.sin(A);
	const y = -u * Math.sin(A) + y1 * Math.cos(A);
	return clampAngles({ theta: Math.acos(Math.min(1, Math.max(-1, z))), phi: Math.atan2(y, x) });
}

/** Named states for the preset buttons. */
export const PRESETS: { label: string; angles: BlochAngles }[] = [
	{ label: '|0⟩', angles: { theta: 0, phi: 0 } },
	{ label: '|1⟩', angles: { theta: Math.PI, phi: 0 } },
	{ label: '|+⟩', angles: { theta: Math.PI / 2, phi: 0 } },
	{ label: '|−⟩', angles: { theta: Math.PI / 2, phi: Math.PI } },
	{ label: '|+i⟩', angles: { theta: Math.PI / 2, phi: Math.PI / 2 } }
];
