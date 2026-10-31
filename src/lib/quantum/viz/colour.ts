// The phase colour map: the one accepted exception to the site's single-accent
// rule (DESIGN.md sections 5.4 and 5.7). It colours chart marks by the phase of
// a complex amplitude, and is never used for interface chrome or text.
//
// Stops are interpolated in OKLab, a perceptually even colour space, so equal
// phase steps look like equal colour steps. The map is cyclic: just below 2*pi
// blends back into 0.
//
// The final map is a Cowork deliverable (visuals/BRIEF.md, id
// "phase-colour-map"). When visuals/assets/phase-colour-map.json is delivered
// and synced, it replaces the provisional stops below with no code change.

import { TAU } from '../core/complex.ts';

export type PhaseStop = { radians: number; hex: string };

/**
 * Provisional stops, chosen so every interpolated colour has at least 3:1
 * contrast against white (WCAG 1.4.11 for graphics), with phase 0 (navy) and
 * phase pi (dark gold), the pair that cancel, the most clearly distinct.
 */
export const PROVISIONAL_PHASE_STOPS: readonly PhaseStop[] = [
	{ radians: 0, hex: '#0e2a4a' },
	{ radians: Math.PI / 3, hex: '#1f6f8b' },
	{ radians: (2 * Math.PI) / 3, hex: '#2f7a5c' },
	{ radians: Math.PI, hex: '#8a6a12' },
	{ radians: (4 * Math.PI) / 3, hex: '#a8481f' },
	{ radians: (5 * Math.PI) / 3, hex: '#6b3a5e' }
];

const delivered = import.meta.glob('../visuals/assets/phase-colour-map.json', {
	eager: true,
	import: 'default'
}) as Record<string, { stops?: PhaseStop[] }>;

export function validStops(stops: PhaseStop[] | undefined): readonly PhaseStop[] | undefined {
	if (!stops || stops.length < 2) return undefined;
	const ok = stops.every(
		(s, i) =>
			Number.isFinite(s.radians) &&
			s.radians >= 0 &&
			s.radians < TAU &&
			/^#[0-9a-f]{6}$/i.test(s.hex) &&
			(i === 0 || s.radians > stops[i - 1].radians)
	);
	return ok ? stops : undefined;
}

export const PHASE_STOPS: readonly PhaseStop[] =
	validStops(Object.values(delivered)[0]?.stops) ?? PROVISIONAL_PHASE_STOPS;

// --- sRGB <-> OKLab (https://bottosson.github.io/posts/oklab/) ---

type Rgb = [number, number, number];
type Lab = [number, number, number];

export function hexToRgb(hex: string): Rgb {
	const n = parseInt(hex.slice(1), 16);
	return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export function rgbToHex([r, g, b]: Rgb): string {
	const to = (v: number): string =>
		Math.round(Math.min(1, Math.max(0, v)) * 255)
			.toString(16)
			.padStart(2, '0');
	return `#${to(r)}${to(g)}${to(b)}`;
}

const toLinear = (c: number): number => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toGamma = (c: number): number =>
	c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;

function rgbToOklab(rgb: Rgb): Lab {
	const [r, g, b] = rgb.map(toLinear);
	const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
	const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
	const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
	return [
		0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
		1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
		0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
	];
}

function oklabToRgb([L, a, b]: Lab): Rgb {
	const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
	const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
	const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
	return [
		toGamma(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
		toGamma(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
		toGamma(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)
	];
}

/** WCAG relative luminance of an sRGB colour. */
export function luminance(hex: string): number {
	const [r, g, b] = hexToRgb(hex).map(toLinear);
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio between two colours. */
export function contrastRatio(a: string, b: string): number {
	const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
	return (hi + 0.05) / (lo + 0.05);
}

/** Distance between two colours in OKLab: roughly, how different they look. */
export function perceptualDistance(a: string, b: string): number {
	const [x, y] = [rgbToOklab(hexToRgb(a)), rgbToOklab(hexToRgb(b))];
	return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]);
}

function buildTable(stops: readonly PhaseStop[], size: number): string[] {
	const labs = stops.map((s) => rgbToOklab(hexToRgb(s.hex)));
	const table: string[] = [];
	for (let i = 0; i < size; i++) {
		const phase = (i / size) * TAU;
		let k = stops.length - 1;
		for (let j = 0; j < stops.length; j++) if (stops[j].radians <= phase) k = j;
		const next = (k + 1) % stops.length;
		const start = stops[k].radians;
		const end = next === 0 ? stops[0].radians + TAU : stops[next].radians;
		const from = phase < start ? phase + TAU : phase;
		const t = (from - start) / (end - start);
		const [p, q] = [labs[k], labs[next]];
		table.push(rgbToHex(oklabToRgb([0, 1, 2].map((c) => p[c] + (q[c] - p[c]) * t) as Lab)));
	}
	return table;
}

/** 360 pre-computed colours, one per degree of phase. */
export const PHASE_TABLE: readonly string[] = buildTable(PHASE_STOPS, 360);

/** The colour for a phase in radians (any value; it wraps). */
export function phaseToColour(phase: number): string {
	const turn = (((phase / TAU) % 1) + 1) % 1;
	return PHASE_TABLE[Math.floor(turn * PHASE_TABLE.length) % PHASE_TABLE.length];
}

/** A phase as a short label in units of pi, such as "π/2" or "3π/2". */
export function phaseLabel(phase: number): string {
	const turn = (((phase / TAU) % 1) + 1) % 1;
	const eighths = turn * 8;
	const nearest = Math.round(eighths);
	if (Math.abs(eighths - nearest) > 1e-6) return `${(turn * 2).toFixed(2)}π`;
	const names = ['0', 'π/4', 'π/2', '3π/4', 'π', '5π/4', '3π/2', '7π/4', '0'];
	return names[nearest];
}
