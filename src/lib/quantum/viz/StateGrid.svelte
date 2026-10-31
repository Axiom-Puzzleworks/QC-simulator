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
	const TOP = 24; // room for the horizontal axis titles (chart style sheet, section 3)

	let cols = $derived(2 ** countingBits);
	let rows = $derived(2 ** targetBits);
	// Laid out in real pixels from the measured width, so labels stay at 11 px
	// or more on a phone: cells of 17 to 24 px, 2 px gaps (section 9).
	let frameWidth = $state(560);
	let phone = $derived(frameWidth < 480);
	let LEFT = $derived(phone ? 36 : 58);
	let cell = $derived(
		cols <= 16
			? Math.max(17, Math.min(24, Math.floor((Math.min(frameWidth, 560) - LEFT - 8) / cols)))
			: Math.max(2, Math.floor(640 / cols))
	);
	let W = $derived(LEFT + cols * cell + 8);
	let H = $derived(TOP + rows * cell + 22);
	// Every label when cells are wide enough, otherwise 0, 4, 8, 12 and the last.
	let labelled = (v: number, count: number): boolean => !phone || v % 4 === 0 || v === count - 1;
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
	// Probability is the coloured square's area: its side is sqrt(P / Pmax) of the cell.
	let side = (p: number): number => Math.sqrt(Math.min(1, p / peak));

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
			const s = cell * side(p[i]);
			ctx.fillStyle = phaseToColour(ph[i]);
			ctx.fillRect(
				LEFT + (i % cols) * cell + (cell - s) / 2,
				TOP + Math.floor(i / cols) * cell + (cell - s) / 2,
				s,
				s
			);
		}
	});
</script>

<ChartFigure {title} {summary} phaseKey>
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
			bind:clientWidth={frameWidth}
		>
			{#if cols * rows <= SVG_CELL_LIMIT}
				<svg
					class="qte-grid-svg"
					viewBox="0 0 {W} {H}"
					width={W}
					height={H}
					aria-hidden="true"
					{onpointermove}
					onpointerleave={() => (active = false)}
				>
					{#each Array.from({ length: rows }, (_, y) => y) as y (y)}
						{#if labelled(y, rows)}
							<text
								class="qte-tick"
								x={LEFT - 6}
								y={TOP + y * cell + cell / 2}
								dominant-baseline="middle"
								text-anchor="end">{y}</text
							>
						{/if}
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
								{@const s = (cell - 2) * side(shown.probabilities[i])}
								<rect
									class="qte-cell"
									data-cell="{x},{y}"
									x={LEFT + x * cell + 1 + (cell - 2 - s) / 2}
									y={TOP + y * cell + 1 + (cell - 2 - s) / 2}
									width={s}
									height={s}
									rx={Math.min(2, s / 4)}
									fill={phaseToColour(shown.phases[i])}
								/>
							{/if}
						{/each}
					{/each}
					{#each Array.from({ length: cols }, (_, x) => x) as x (x)}
						{#if cols <= 32 && labelled(x, cols)}
							<text
								class="qte-tick"
								x={LEFT + x * cell + cell / 2}
								y={TOP + rows * cell + 15}
								text-anchor="middle">{x}</text
							>
						{/if}
					{/each}
					<!-- Axis titles: horizontal, above their axis, never rotated. -->
					<text class="qte-axis" x={LEFT - 6} y="12" text-anchor="end">Target ↓</text>
					<text class="qte-axis" x={LEFT + 1} y="12">Counting register value →</text>
					{#if active}
						<rect
							class="qte-cursor"
							x={LEFT + cursor.x * cell + 0.5}
							y={TOP + cursor.y * cell + 0.5}
							width={cell - 1}
							height={cell - 1}
							rx="3"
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
		max-width: 100%;
		height: auto;
		touch-action: none;
	}

	.qte-cell-bg {
		fill: var(--qte-chart-empty, #eef1ee);
		rx: 2px;
	}

	.qte-grid-frame:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}

	.qte-cursor {
		fill: none;
		stroke: var(--text);
		stroke-width: 1;
	}

	.qte-tick {
		font-family: var(--font-mono);
		font-size: 11px;
		fill: var(--muted);
	}

	.qte-axis {
		font-family: var(--font-sans);
		font-size: 12px;
		fill: var(--muted);
	}

	.qte-readout {
		min-height: 1.4em;
		margin: 0;
		padding: 8px 12px;
		background: var(--surface-inset);
		border-radius: 4px;
		font-size: 12px;
		color: var(--text);
	}
</style>
