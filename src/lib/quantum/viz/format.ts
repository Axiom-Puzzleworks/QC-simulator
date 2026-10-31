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
