// Text helpers shared by the charts' summaries, tooltips and tables.

/** A basis state as a ket, most significant bit first: |0100>. */
export function ket(value: number, bits: number): string {
	return `|${value.toString(2).padStart(bits, '0')}⟩`;
}

/** A probability as a percentage with sensible precision. */
export function percent(p: number): string {
	// "100%" only for certainty: Grover's best is 99.99%, which must not read as certain.
	if (p > 1 - 1e-9) return '100%';
	if (p >= 0.9995) return '>99.9%';
	if (p < 0.0005) return p > 0 ? '<0.1%' : '0%';
	return `${(p * 100).toFixed(p < 0.1 ? 2 : 1)}%`;
}

/** Indices of the largest values, biggest first, ignoring effectively-zero ones. */
export function topIndices(values: ArrayLike<number>, count: number, floor = 1e-9): number[] {
	return Array.from({ length: values.length }, (_, i) => i)
		.filter((i) => values[i] > floor)
		.sort((a, b) => values[b] - values[a] || a - b)
		.slice(0, count);
}

/** Number of values above a floor. */
export function countAbove(values: ArrayLike<number>, floor = 1e-9): number {
	let n = 0;
	for (let i = 0; i < values.length; i++) if (values[i] > floor) n++;
	return n;
}

/**
 * A probability for an axis tick: an exact fraction where it is one with a
 * power-of-two denominator up to 1/1024 (1/16, 1/4, 3/8), otherwise a
 * percentage. The chart style sheet asks for the form BRIEF.md section 6 uses.
 */
export function probabilityTick(p: number, mode: 'fraction' | 'percent' = 'fraction'): string {
	if (p <= 0) return mode === 'percent' ? '0%' : '0';
	if (mode === 'percent') return `${Math.round(p * 1000) / 10}%`;
	if (Math.abs(p - 1) < 1e-12) return '1';
	for (let d = 2; d <= 1024; d *= 2) {
		const n = p * d;
		if (Math.abs(n - Math.round(n)) < 1e-9 && Math.round(n) > 0) {
			let num = Math.round(n);
			let den = d;
			while (num % 2 === 0 && den > 1) {
				num /= 2;
				den /= 2;
			}
			return `${num}/${den}`;
		}
	}
	return percent(p);
}

/** Ticks for a probability axis: 0 and the top, plus the middle for a 0-to-1 axis. */
export function probabilityTicks(top: number, unit: boolean): number[] {
	return unit ? [0, 0.5, 1] : [0, top];
}

/** A complex amplitude in two decimals, with a true minus sign: 0.35 + 0.35i, −0.50, 0.71i. */
export function complexLabel(re: number, im: number): string {
	const fmt = (x: number) => Math.abs(x).toFixed(2);
	const r = Math.abs(re) >= 0.005;
	const i = Math.abs(im) >= 0.005;
	if (!r && !i) return '0';
	const sign = (x: number) => (x < 0 ? '−' : '');
	if (!i) return `${sign(re)}${fmt(re)}`;
	if (!r) return `${sign(im)}${fmt(im)}i`;
	return `${sign(re)}${fmt(re)} ${im < 0 ? '−' : '+'} ${fmt(im)}i`;
}
