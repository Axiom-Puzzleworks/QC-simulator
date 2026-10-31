<!--
	One bar per basis state. Height is probability; colour is phase (the shared
	encoding, DESIGN.md section 3.2). SVG up to 64 bars, so it is crisp,
	accessible and prerendered; Canvas above that, where thousands of SVG
	elements would be slow. Changes animate unless the visitor prefers reduced
	motion.
-->
<script lang="ts">
	import { cubicOut } from 'svelte/easing';
	import { Tween, prefersReducedMotion } from 'svelte/motion';
	import ChartFigure from './ChartFigure.svelte';
	import { phaseLabel, phaseToColour } from './colour';
	import { countAbove, ket, percent, topIndices } from './format';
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
	};

	let { title, probabilities, phases, bits, scale = 'auto' }: Props = $props();

	const SVG_LIMIT = 64;
	const W = 640;
	const H = 200;
	const TOP = 18;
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
	let barWidth = $derived(W / Math.max(1, n));
	let colour = (i: number): string => (phases ? phaseToColour(shown.phases[i]) : 'var(--navy)');

	let summary = $derived.by(() => {
		const lit = countAbove(probabilities);
		const leaders = topIndices(probabilities, 4)
			.map((i) => `${ket(i, width)} ${percent(probabilities[i])}`)
			.join(', ');
		return `${n} basis states, ${lit} with any probability. Largest: ${leaders || 'none'}.`;
	});

	let canvas: HTMLCanvasElement | undefined = $state();

	$effect(() => {
		if (!canvas || n <= SVG_LIMIT) return;
		const ratio = window.devicePixelRatio || 1;
		canvas.width = W * ratio;
		canvas.height = H * ratio;
		const ctx = canvas.getContext('2d');
		if (!ctx) return;
		ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
		ctx.clearRect(0, 0, W, H);
		const { probabilities: p, phases: ph } = shown;
		for (let i = 0; i < n; i++) {
			if (p[i] <= 1e-12) continue;
			const h = Math.max(1, (p[i] / top) * (BASE - TOP));
			ctx.fillStyle = phases ? phaseToColour(ph[i]) : '#0e2a4a';
			ctx.fillRect(i * barWidth, BASE - h, Math.max(barWidth, 0.5), h);
		}
		ctx.fillStyle = '#c4ccd3';
		ctx.fillRect(0, BASE, W, 1);
	});
</script>

<ChartFigure {title} {summary}>
	{#snippet chart()}
		{#if n <= SVG_LIMIT}
			<svg class="qte-bars" viewBox="0 0 {W} {H}" role="img" aria-label={summary}>
				<text class="qte-axis" x="0" y="11">{percent(top)}</text>
				<line class="qte-grid" x1="0" x2={W} y1={TOP} y2={TOP} />
				{#each Array.from({ length: n }, (_, i) => i) as i (i)}
					{@const h = (shown.probabilities[i] / top) * (BASE - TOP)}
					<rect
						x={i * barWidth + barWidth * 0.12}
						y={BASE - h}
						width={barWidth * 0.76}
						height={Math.max(0, h)}
						fill={colour(i)}
					>
						<title
							>{ket(i, width)}: {percent(probabilities[i])}{phases
								? `, phase ${phaseLabel(phases[i])}`
								: ''}</title
						>
					</rect>
					{#if n <= 16}
						<text
							class="qte-tick"
							x={i * barWidth + barWidth / 2}
							y={BASE + 16}
							text-anchor="middle">{ket(i, width)}</text
						>
					{/if}
				{/each}
				<line class="qte-base" x1="0" x2={W} y1={BASE} y2={BASE} />
			</svg>
		{:else}
			<!-- A canvas has no accessible content of its own; the figure's summary and
			     table carry the information, so the canvas is hidden from assistive tech. -->
			<canvas bind:this={canvas} class="qte-bars" style:aspect-ratio="{W} / {H}" aria-hidden="true"
			></canvas>
		{/if}
	{/snippet}
	{#snippet table()}
		<table>
			<thead>
				<tr>
					<th scope="col">State</th>
					<th scope="col">Probability</th>
					{#if phases}<th scope="col">Phase</th>{/if}
				</tr>
			</thead>
			<tbody>
				{#each topIndices(probabilities, 256) as i (i)}
					<tr>
						<td>{ket(i, width)}</td>
						<td>{percent(probabilities[i])}</td>
						{#if phases}<td>{phaseLabel(phases[i])}</td>{/if}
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

	.qte-axis,
	.qte-tick {
		font-family: var(--font-mono);
		font-size: 10px;
		fill: var(--muted);
	}

	.qte-grid {
		stroke: var(--border);
		stroke-dasharray: 3 3;
	}

	.qte-base {
		stroke: var(--border-strong);
	}
</style>
