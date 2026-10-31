import { describe, expect, it } from 'vitest';
import {
	PHASE_STOPS,
	PHASE_TABLE,
	PROVISIONAL_PHASE_STOPS,
	contrastRatio,
	hexToRgb,
	perceptualDistance,
	phaseLabel,
	phaseToColour,
	rgbToHex
} from '../../../src/lib/quantum/viz/colour.ts';
import { interpolateFrames } from '../../../src/lib/quantum/viz/interpolate.ts';

describe('phase colour map', () => {
	// These tests check whichever map is active: the provisional one now, the
	// Cowork map once visuals/assets/phase-colour-map.json is delivered and synced.
	it('starts the map at its first stop', () => {
		expect(PHASE_STOPS.length).toBeGreaterThanOrEqual(PROVISIONAL_PHASE_STOPS.length > 0 ? 2 : 0);
		expect(phaseToColour(PHASE_STOPS[0].radians)).toBe(PHASE_STOPS[0].hex);
	});

	it('has 360 valid colours and wraps cyclically', () => {
		expect(PHASE_TABLE).toHaveLength(360);
		for (const c of PHASE_TABLE) expect(c).toMatch(/^#[0-9a-f]{6}$/);
		expect(phaseToColour(2 * Math.PI)).toBe(phaseToColour(0));
		expect(phaseToColour(-Math.PI / 2)).toBe(phaseToColour((3 * Math.PI) / 2));
		// Neighbouring degrees, including across the 2*pi seam, look almost the same.
		for (let i = 0; i < 360; i++) {
			expect(perceptualDistance(PHASE_TABLE[i], PHASE_TABLE[(i + 1) % 360])).toBeLessThan(0.03);
		}
	});

	it('meets 3:1 contrast against white for every phase (WCAG 1.4.11)', () => {
		const worst = Math.min(...PHASE_TABLE.map((c) => contrastRatio(c, '#ffffff')));
		expect(worst).toBeGreaterThanOrEqual(3);
	});

	it('makes phase 0 and phase pi, which cancel, clearly different', () => {
		const opposite = perceptualDistance(phaseToColour(0), phaseToColour(Math.PI));
		const quarter = perceptualDistance(phaseToColour(0), phaseToColour(Math.PI / 2));
		expect(opposite).toBeGreaterThan(0.15);
		expect(opposite).toBeGreaterThan(quarter);
	});

	it('round-trips hex and labels phases in units of pi', () => {
		expect(rgbToHex(hexToRgb('#a8781f'))).toBe('#a8781f');
		expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5);
		expect(phaseLabel(0)).toBe('0');
		expect(phaseLabel(Math.PI)).toBe('π');
		expect(phaseLabel((3 * Math.PI) / 2)).toBe('3π/2');
		expect(phaseLabel(2 * Math.PI - 1e-9)).toBe('0');
		expect(phaseLabel(1)).toBe('0.32π');
	});
});

describe('frame interpolation', () => {
	const f = (p: number[], ph: number[]) => ({
		probabilities: Float64Array.from(p),
		phases: Float64Array.from(ph)
	});

	it('blends probabilities and takes the short way round for phases', () => {
		const mid = interpolateFrames(f([1, 0.5], [6.2, 0]), f([0, 0.5], [0.1, 0]))(0.5);
		expect(mid.probabilities[0]).toBeCloseTo(0.5);
		const half = interpolateFrames(f([0.5], [6.2]), f([0.5], [0.1]))(0.5);
		const expected = (6.2 + (0.1 + 2 * Math.PI - 6.2) / 2) % (2 * Math.PI);
		expect(half.phases[0]).toBeCloseTo(expected);
		const back = interpolateFrames(f([0.5], [0.1]), f([0.5], [6.2]))(0.5);
		expect(back.phases[0]).toBeCloseTo(expected);
	});

	it('keeps the colour of amplitudes that appear or vanish', () => {
		const appear = interpolateFrames(f([0], [0]), f([1], [2]))(0.3);
		expect(appear.phases[0]).toBe(2);
		const vanish = interpolateFrames(f([1], [2]), f([0], [0]))(0.3);
		expect(vanish.phases[0]).toBe(2);
	});

	it('jumps straight to the target when sizes differ or the tween ends', () => {
		const b = f([1], [0]);
		expect(interpolateFrames(f([0.5, 0.5], [0, 0]), b)(0.2)).toBe(b);
		expect(interpolateFrames(f([0], [0]), b)(1)).toBe(b);
	});
});

describe('a delivered phase colour map is checked before use', () => {
	it('accepts well-formed stops and rejects malformed ones', async () => {
		const { validStops } = await import('../../../src/lib/quantum/viz/colour.ts');
		const good = [
			{ radians: 0, hex: '#0e2a4a' },
			{ radians: 3, hex: '#8a6a12' }
		];
		expect(validStops(good)).toBe(good);
		expect(validStops(undefined)).toBeUndefined();
		expect(validStops([good[0]])).toBeUndefined();
		expect(validStops([good[1], good[0]])).toBeUndefined();
		expect(validStops([good[0], { radians: 7, hex: '#8a6a12' }])).toBeUndefined();
		expect(validStops([good[0], { radians: 3, hex: 'gold' }])).toBeUndefined();
	});
});

describe('chart text helpers', () => {
	it('formats percentages, kets and rankings', async () => {
		const { countAbove, ket, percent, topIndices } =
			await import('../../../src/lib/quantum/viz/format.ts');
		expect(percent(1)).toBe('100%');
		expect(percent(0.99994)).toBe('>99.9%');
		expect(percent(0)).toBe('0%');
		expect(percent(0.0001)).toBe('<0.1%');
		expect(percent(0.0625)).toBe('6.25%');
		expect(percent(0.25)).toBe('25.0%');
		expect(ket(4, 4)).toBe('|0100⟩');
		expect(topIndices([0.1, 0.5, 0, 0.5], 2)).toEqual([1, 3]);
		expect(countAbove([0, 1e-12, 0.3])).toBe(1);
	});
});
