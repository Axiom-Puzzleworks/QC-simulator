<!--
	One bar per basis state. Height is probability; colour is phase (the shared
	encoding, DESIGN.md section 3.2). SVG up to 64 bars, so it is crisp,
	accessible and prerendered; Canvas above that, where thousands of SVG
	elements would be slow. Changes animate unless the visitor prefers reduced
	motion.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cubicOut } from 'svelte/easing';
	import { Tween, prefersReducedMotion } from 'svelte/motion';
	import BandPlot, { type Tip } from './BandPlot.svelte';
	import ChartFigure from './ChartFigure.svelte';
	import { phaseLabel, phaseToColour } from './colour';
	import {
		complexLabel,
		countAbove,
		ket,
		percent,
		probabilityTick,
		probabilityTicks,
		topIndices
	} from './format';
	import { interpolateFrames } from './interpolate';

	type Props = {
		title: string;
		probabilities: Float64Array;
		/** Omit for a chart without phase: bars are then navy. */
		phases?: Float64Array;
		/** Qubits, for ket labels. Defaults to log2 of the number of bars. */
		bits?: number;
		/** 'auto' scales the tallest bar to full height; 'unit' fixes the top at 100%. */
		scale?: 'auto' | 'unit';
		/** Replaces the generated summary sentence. */
		summary?: string;
		/** A caret and label under one band (SVG bars only). */
		marker?: { index: number; text: string };
		/** A bracket label over the bars (SVG bars only). */
		bracket?: string;
		/** A side panel beside the chart, such as controls. */
		aside?: Snippet;
		/** Width of the side panel column. */
		asideWidth?: string;
		/** Label every k-th outcome (otherwise as many as fit). */
		labelEvery?: number;
		/** Label for each outcome; defaults to a ket up to 2 qubits, else the number. */
		label?: (i: number) => string;
		/** Tooltip title for an outcome; defaults to "Outcome |ket>". */
		tipTitle?: (i: number) => string;
	};

	let {
		title,
		probabilities,
		phases,
		bits,
		scale = 'auto',
		summary: summaryText,
		marker,
		bracket,
		aside,
		asideWidth,
		label: labelProp,
		labelEvery,
		tipTitle
	}: Props = $props();

	const SVG_LIMIT = 64;
	const H = 200;
	const TOP = 8;
	const BASE = 176;

	let n = $derived(probabilities.length);
	let width = $derived(bits ?? Math.round(Math.log2(Math.max(1, n))));
	let zeroPhases = $derived(new Float64Array(n));

	const tween = Tween.of(() => ({ probabilities, phases: phases ?? zeroPhases }), {
		// Chart state changes: 400 ms, ease-out (visuals/BRIEF.md section 3, Motion).
		duration: () => (prefersReducedMotion.current ? 0 : 400),
		easing: cubicOut,
		interpolate: interpolateFrames
	});

	// On the server (prerendering) draw the data itself: animation is a browser
	// concern, and the prerendered HTML must show the real state.
	const onServer = typeof window === 'undefined';
	// While the tween catches up with a change of size (a different number of
	// qubits), draw the new data directly rather than index past the old arrays.
	let shown = $derived(
		onServer || tween.current.probabilities.length !== probabilities.length
			? { probabilities, phases: phases ?? zeroPhases }
			: tween.current
	);
	let top = $derived(
		scale === 'unit' ? 1 : Math.max(1e-9, ...Array.from(probabilities.slice(0, 4096)))
	);
	let ticks = $derived(probabilityTicks(top, scale === 'unit'));
	let tickLabel = $derived((t: number) =>
		probabilityTick(t, scale === 'unit' ? 'percent' : 'fraction')
	);
	let colour = (i: number): string => (phases ? phaseToColour(shown.phases[i]) : 'var(--navy)');
	// Up to two qubits the outcome is written as a ket; above that as a number,
	// with its bits underneath (chart style sheet, section 3).
	let label = $derived(
		labelProp ?? ((i: number): string => (width <= 2 ? ket(i, width) : String(i)))
	);
	let binary = $derived(width <= 2 ? undefined : (i: number) => i.toString(2).padStart(width, '0'));
	let leader = $derived(topIndices(probabilities, 1)[0] ?? 0);

	function tip(i: number): Tip {
		const p = probabilities[i];
		const rows = [];
		if (phases) {
			const a = Math.sqrt(p);
			rows.push({
				label: 'Amplitude',
				value: complexLabel(a * Math.cos(phases[i]), a * Math.sin(phases[i]))
			});
		}
		rows.push({ label: 'Probability', value: percent(p) });
		if (phases && p > 1e-12) {
			rows.push({ label: 'Phase', value: phaseLabel(phases[i]), chip: phaseToColour(phases[i]) });
		}
		return { title: tipTitle ? tipTitle(i) : `Outcome ${ket(i, width)}`, rows };
	}

	let summary = $derived.by(() => {
		if (summaryText) return summaryText;
		const lit = countAbove(probabilities);
		const leaders = topIndices(probabilities, 4)
			.map((i) => `${ket(i, width)} ${percent(probabilities[i])}`)
			.join(', ');
		return `${n} basis states, ${lit} with any probability. Largest: ${leaders || 'none'}.`;
	});

	let canvas: HTMLCanvasElement | undefined = $state();
	let canvasWidth = $state(640);

	$effect(() => {
		if (!canvas || n <= SVG_LIMIT) return;
		const W = canvasWidth;
		const gutter = W < 480 ? 36 : 44;
		const plotW = W - gutter - 4;
		const ratio = window.devicePixelRatio || 1;
		canvas.width = W * ratio;
		canvas.height = H * ratio;
		const ctx = canvas.getContext('2d');
		if (!ctx) return;
		ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
		ctx.clearRect(0, 0, W, H);
		const y = (v: number) => BASE - (v / top) * (BASE - TOP);
		ctx.font = '11px "IBM Plex Mono", Inter, monospace';
		ctx.textAlign = 'right';
		ctx.textBaseline = 'middle';
		for (const t of ticks) {
			ctx.fillStyle = '#4a5a72';
			ctx.fillText(tickLabel(t), gutter - 8, y(t));
			if (t > 0) {
				ctx.fillStyle = '#dde2df';
				ctx.fillRect(gutter, Math.round(y(t)), plotW, 1);
			}
		}
		const band = plotW / n;
		const { probabilities: p, phases: ph } = shown;
		for (let i = 0; i < n; i++) {
			if (p[i] <= 1e-12) continue;
			const h = Math.max(1, (p[i] / top) * (BASE - TOP));
			ctx.fillStyle = phases ? phaseToColour(ph[i]) : '#0e2a4a';
			ctx.fillRect(gutter + i * band, BASE - h, Math.max(band, 0.5), h);
		}
		ctx.fillStyle = '#c4ccd3';
		ctx.fillRect(gutter, BASE, plotW, 1);
	});
</script>

<ChartFigure {title} {summary} phaseKey={!!phases} {aside} {asideWidth}>
	{#snippet chart()}
		{#if n <= SVG_LIMIT}
			<BandPlot
				name={title}
				{n}
				values={shown.probabilities}
				{top}
				{ticks}
				{tickLabel}
				fill={colour}
				possible={(i) => probabilities[i] > 1e-9}
				{label}
				{binary}
				{marker}
				{bracket}
				{labelEvery}
				{tip}
				start={leader}
			/>
		{:else}
			<!-- A canvas has no accessible content of its own; the figure's summary and
			     table carry the information, so the canvas is hidden from assistive tech. -->
			<div bind:clientWidth={canvasWidth}>
				<canvas
					bind:this={canvas}
					class="qte-bars"
					style:aspect-ratio="{canvasWidth} / {H}"
					aria-hidden="true"
				></canvas>
			</div>
		{/if}
	{/snippet}
	{#snippet table()}
		<table>
			<thead>
				<tr>
					<th scope="col">State</th>
					{#if phases}<th scope="col">Amplitude</th>{/if}
					<th scope="col">Probability</th>
					{#if phases}<th scope="col">Phase</th>{/if}
				</tr>
			</thead>
			<tbody>
				{#each topIndices(probabilities, 256) as i (i)}
					<tr>
						<td>{ket(i, width)}</td>
						{#if phases}
							<td
								>{complexLabel(
									Math.sqrt(probabilities[i]) * Math.cos(phases[i]),
									Math.sqrt(probabilities[i]) * Math.sin(phases[i])
								)}</td
							>
						{/if}
						<td>{percent(probabilities[i])}</td>
						{#if phases}
							<td
								><i class="qte-chip" style:background={phaseToColour(phases[i])}></i>{phaseLabel(
									phases[i]
								)}</td
							>
						{/if}
					</tr>
				{/each}
			</tbody>
		</table>
	{/snippet}
</ChartFigure>

<style>
	.qte-bars {
		display: block;
		width: 100%;
		height: auto;
	}

	.qte-chip {
		display: inline-block;
		width: 8px;
		height: 8px;
		margin-right: 6px;
		border-radius: 2px;
	}
</style>
