// Small complex-number helpers. The engine stores amplitudes as separate real
// and imaginary Float64Arrays, so these work on (re, im) pairs, not objects.

export const TAU = 2 * Math.PI;

/** Amplitudes smaller than this are treated as zero when reading their phase. */
export const ZERO_AMPLITUDE = 1e-12;

export type Complex = { re: number; im: number };

/** |z|^2, the probability carried by an amplitude. */
export function magnitudeSquared(re: number, im: number): number {
	return re * re + im * im;
}

/**
 * The phase of an amplitude in [0, 2*pi). Returns 0 for an amplitude that is
 * effectively zero, so empty cells never flicker between colours.
 */
export function phaseOf(re: number, im: number): number {
	if (magnitudeSquared(re, im) < ZERO_AMPLITUDE * ZERO_AMPLITUDE) return 0;
	const p = Math.atan2(im, re);
	const wrapped = p < 0 ? p + TAU : p;
	return wrapped >= TAU ? 0 : wrapped;
}

/**
 * e^(i*theta) as [cos, sin], exact at multiples of pi/4. Exactness matters:
 * cos(pi) is -1 exactly but sin(pi) is 1.2e-16 in floating point, which would
 * leave a residue in amplitudes that should be purely real.
 */
export function expi(theta: number): [number, number] {
	const quarterTurns = theta / (Math.PI / 4);
	const nearest = Math.round(quarterTurns);
	if (Math.abs(quarterTurns - nearest) < 1e-12) {
		const r = Math.SQRT1_2;
		const table: [number, number][] = [
			[1, 0],
			[r, r],
			[0, 1],
			[-r, r],
			[-1, 0],
			[-r, -r],
			[0, -1],
			[r, -r]
		];
		return table[((nearest % 8) + 8) % 8];
	}
	return [Math.cos(theta), Math.sin(theta)];
}
