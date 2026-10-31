<!--
	The joint state of two registers as a grid: one column per counting value,
	one row per target value. A cell's strength is its probability; its colour is
	its phase. This is where the Shor "staircase" and "four peaks" appear.

	SVG up to 1,024 cells (the 16 x 16 Shor grid has 256), so it prerenders and is
	readable without the picture; Canvas above that. The grid is one keyboard tab
	stop: arrow keys move a cursor whose cell is read out, rather than 256 stops.
-->
<script lang="ts">
	import { cubicOut } from 'svelte/easing';
	import { Tween, prefersReducedMotion } from 'svelte/motion';
	import ChartFigure from './ChartFigure.svelte';
	import { phaseLabel, phaseToColour } from './colour';
	import { percent } from './format';
	import { interpolateFrames } from './interpolate';

	type Props = {
		title: string;
		probabilities: Float64Array;
		phases: Float64Array;
		/** Qubits in the counting register: the low bits of each index. */
		countingBits: number;
		/** Qubits in the target register: the next bits. */
		targetBits: number;
	};

	let { title, probabilities, phases, countingBits, targetBits }: Props = $props();

	const SVG_CELL_LIMIT = 1024;
	const LEFT = 58;
	const TOP = 8;

	let cols = $derived(2 ** countingBits);
	let rows = $derived(2 ** targetBits);
	let cell = $derived(cols <= 16 ? 24 : Math.max(2, Math.floor(640 / cols)));
	let W = $derived(LEFT + cols * cell + 8);
	let H = $derived(TOP + rows * cell + 46);
	let index = (x: number, y: number): number => x + cols * y;

	const tween = Tween.of(() => ({ probabilities, phases }), {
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
			? { probabilities, phases: phases }
			: tween.current
	);
	let peak = $derived(Math.max(1e-12, ...Array.from(probabilities.slice(0, 1 << 16))));
	let strength = (p: number): number => Math.sqrt(Math.min(1, p / peak));

	let lit = $derived(
		Array.from({ length: probabilities.length }, (_, i) => i).filter((i) => probabilities[i] > 1e-9)
	);
	let summary = $derived.by(() => {
		if (lit.length === 0) return 'No cell has any probability.';
		const xs = [...new Set(lit.map((i) => i % cols))].sort((a, b) => a - b);
		const ys = [...new Set(lit.map((i) => Math.floor(i / cols)))].sort((a, b) => a - b);
		const list = (v: number[]): string =>
			v.length > 8 ? `${v.slice(0, 8).join(', ')} and ${v.length - 8} more` : v.join(', ');
		return `${lit.length} of ${probabilities.length} cells have probability. Counting values: ${list(xs)}. Target values: ${list(ys)}.`;
	});

	let cursor = $state({ x: 0, y: 0 });
	let active = $state(false);
	let readout = $derived.by(() => {
		const i = index(cursor.x, cursor.y);
		const p = probabilities[i] ?? 0;
		return `Counting ${cursor.x}, target ${cursor.y}: probability ${percent(p)}${p > 1e-9 ? `, phase ${phaseLabel(phases[i])}` : ''}`;
	});

	function onkeydown(event: KeyboardEvent): void {
		const moves: Record<string, [number, number]> = {
			ArrowLeft: [-1, 0],
			ArrowRight: [1, 0],
			ArrowUp: [0, -1],
			ArrowDown: [0, 1]
		};
		const move = moves[event.key];
		if (!move) return;
		event.preventDefault();
		active = true;
		cursor = {
			x: Math.min(cols - 1, Math.max(0, cursor.x + move[0])),
			y: Math.min(rows - 1, Math.max(0, cursor.y + move[1]))
		};
	}

	function onpointermove(event: PointerEvent): void {
		const svg = event.currentTarget as SVGSVGElement;
		const box = svg.getBoundingClientRect();
		const px = ((event.clientX - box.left) / box.width) * W;
		const py = ((event.clientY - box.top) / box.height) * H;
		const x = Math.floor((px - LEFT) / cell);
		const y = Math.floor((py - TOP) / cell);
		if (x >= 0 && x < cols && y >= 0 && y < rows) {
			cursor = { x, y };
			active = true;
		}
	}

	let canvas: HTMLCanvasElement | undefined = $state();
	$effect(() => {
		if (!canvas || cols * rows <= SVG_CELL_LIMIT) return;
		const ratio = window.devicePixelRatio || 1;
		canvas.width = W * ratio;
		canvas.height = H * ratio;
		const ctx = canvas.getContext('2d');
		if (!ctx) return;
		ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
		ctx.clearRect(0, 0, W, H);
		ctx.fillStyle = '#eef1ee';
		ctx.fillRect(LEFT, TOP, cols * cell, rows * cell);
		const { probabilities: p, phases: ph } = shown;
		for (let i = 0; i < p.length; i++) {
			if (p[i] <= 1e-12) continue;
			ctx.globalAlpha = strength(p[i]);
			ctx.fillStyle = phaseToColour(ph[i]);
			ctx.fillRect(LEFT + (i % cols) * cell, TOP + Math.floor(i / cols) * cell, cell, cell);
		}
		ctx.globalAlpha = 1;
	});
</script>

<ChartFigure {title} {summary}>
	{#snippet chart()}
		<!-- role="application" is the ARIA role for a custom keyboard widget such as
		     this arrow-key cursor; Svelte's lint does not count it as interactive.
		     The end-to-end axe scan checks the result. -->
		<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
		<div
			class="qte-grid-frame"
			role="application"
			tabindex="0"
			aria-roledescription="state grid"
			aria-label="{title}. Use the arrow keys to read individual cells."
			{onkeydown}
			onfocus={() => (active = true)}
		>
			{#if cols * rows <= SVG_CELL_LIMIT}
				<svg
					class="qte-grid-svg"
					viewBox="0 0 {W} {H}"
					aria-hidden="true"
					{onpointermove}
					onpointerleave={() => (active = false)}
				>
					{#each Array.from({ length: rows }, (_, y) => y) as y (y)}
						<text class="qte-tick" x={LEFT - 6} y={TOP + y * cell + cell / 2 + 3} text-anchor="end"
							>{y}</text
						>
						{#each Array.from({ length: cols }, (_, x) => x) as x (x)}
							{@const i = index(x, y)}
							<rect
								class="qte-cell-bg"
								x={LEFT + x * cell + 1}
								y={TOP + y * cell + 1}
								width={cell - 2}
								height={cell - 2}
							/>
							{#if shown.probabilities[i] > 1e-9}
								<rect
									class="qte-cell"
									data-cell="{x},{y}"
									x={LEFT + x * cell + 1}
									y={TOP + y * cell + 1}
									width={cell - 2}
									height={cell - 2}
									fill={phaseToColour(shown.phases[i])}
									fill-opacity={strength(shown.probabilities[i])}
								/>
							{/if}
						{/each}
					{/each}
					{#each Array.from({ length: cols }, (_, x) => x) as x (x)}
						<text
							class="qte-tick"
							x={LEFT + x * cell + cell / 2}
							y={TOP + rows * cell + 14}
							text-anchor="middle">{x}</text
						>
					{/each}
					<text class="qte-axis" x={LEFT + (cols * cell) / 2} y={H - 6} text-anchor="middle"
						>Counting register value</text
					>
					<text
						class="qte-axis"
						transform="translate(12 {TOP + (rows * cell) / 2}) rotate(-90)"
						text-anchor="middle">Target register value</text
					>
					{#if active}
						<rect
							class="qte-cursor"
							x={LEFT + cursor.x * cell}
							y={TOP + cursor.y * cell}
							width={cell}
							height={cell}
						/>
					{/if}
				</svg>
			{:else}
				<canvas
					bind:this={canvas}
					class="qte-grid-svg"
					style:aspect-ratio="{W} / {H}"
					aria-hidden="true"
				></canvas>
			{/if}
		</div>
	{/snippet}
	{#snippet footer()}
		<p class="qte-readout mono" aria-live="polite">
			{active ? readout : 'Point at a cell, or focus the grid and use the arrow keys.'}
		</p>
	{/snippet}
	{#snippet table()}
		<table>
			<thead>
				<tr>
					<th scope="col">Counting</th>
					<th scope="col">Target</th>
					<th scope="col">Probability</th>
					<th scope="col">Phase</th>
				</tr>
			</thead>
			<tbody>
				{#each lit.slice(0, 512) as i (i)}
					<tr>
						<td>{i % cols}</td>
						<td>{Math.floor(i / cols)}</td>
						<td>{percent(probabilities[i])}</td>
						<td>{phaseLabel(phases[i])}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	{/snippet}
</ChartFigure>

<style>
	.qte-grid-frame {
		overflow-x: auto;
		border-radius: var(--radius-xs);
	}

	.qte-grid-svg {
		display: block;
		width: 100%;
		max-width: 560px;
		height: auto;
		touch-action: none;
	}

	.qte-cell-bg {
		fill: var(--qte-chart-empty, #eef1ee);
	}

	.qte-cursor {
		fill: none;
		stroke: var(--accent);
		stroke-width: 2;
	}

	.qte-tick,
	.qte-axis {
		font-family: var(--font-mono);
		font-size: 9px;
		fill: var(--muted);
	}

	.qte-axis {
		font-family: var(--font-sans);
		font-size: 10px;
	}

	.qte-readout {
		min-height: 1.4em;
		font-size: 0.8rem;
		color: var(--text);
	}
</style>
