<!--
	The joint state of two registers as a grid: one column per counting value,
	one row per target value. A cell's coloured square has an area proportional
	to its probability; its colour is its phase. This is where the Shor
	"staircase" and "four peaks" appear. Built to the chart style sheet and
	visuals/specs/m5-state-grid.md.

	SVG up to 1,024 cells (the 16 x 16 Shor grid has 256), so it prerenders and is
	readable without the picture; Canvas above that. The grid is one keyboard tab
	stop: arrow keys move a current cell (Home and End to the row ends, Page Up
	and Page Down four rows), shown with a tooltip, or on a phone in a readout.
-->
<script lang="ts">
	import { cubicOut } from 'svelte/easing';
	import { Tween, prefersReducedMotion } from 'svelte/motion';
	import ChartFigure from './ChartFigure.svelte';
	import { phaseLabel, phaseToColour } from './colour';
	import { probabilityTick, topIndices } from './format';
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
	const TOP = 4;

	let cols = $derived(2 ** countingBits);
	let rows = $derived(2 ** targetBits);
	// Laid out in real pixels from the measured width, so labels stay at 11 px
	// or more on a phone: a 26 px pitch (24 px cells, 2 px gaps), or 18 on a phone.
	let frameWidth = $state(560);
	let phone = $derived(frameWidth < 480);
	let LEFT = $derived(phone ? 24 : 48);
	let cell = $derived(
		cols <= 16
			? phone
				? Math.max(14, Math.min(18, Math.floor((frameWidth - LEFT - 4) / cols)))
				: 26
			: Math.max(2, Math.floor(Math.min(640, frameWidth - LEFT - 8) / cols))
	);
	let W = $derived(LEFT + cols * cell + 4);
	let H = $derived(TOP + rows * cell + 22);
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
	let litCols = $derived(new Set(lit.map((i) => i % cols)));
	let litRows = $derived(new Set(lit.map((i) => Math.floor(i / cols))));
	// Axis numbers: all of them when there is room; on a phone every 4th, the
	// last, and every value that holds probability.
	let labelled = (v: number, count: number, held: Set<number>): boolean =>
		count <= 32 && (!phone || v % 4 === 0 || v === count - 1 || held.has(v));

	let summary = $derived.by(() => {
		if (lit.length === 0) return 'No cell has any probability.';
		const xs = [...litCols].sort((a, b) => a - b);
		const ys = [...litRows].sort((a, b) => a - b);
		const list = (v: number[]): string =>
			v.length > 8 ? `${v.slice(0, 8).join(', ')} and ${v.length - 8} more` : v.join(', ');
		return `${lit.length} of ${probabilities.length} cells have probability. Counting values: ${list(xs)}. Target values: ${list(ys)}.`;
	});

	// The current cell: moved by keyboard or pointer; on a phone the readout
	// starts on the most probable cell.
	let cursor: { x: number; y: number } | undefined = $state();
	let start = $derived.by(() => {
		const i = topIndices(probabilities, 1)[0] ?? 0;
		return { x: i % cols, y: Math.floor(i / cols) };
	});
	let current = $derived(cursor ?? (phone ? start : undefined));

	function describe(at: { x: number; y: number }) {
		const i = index(at.x, at.y);
		const p = probabilities[i] ?? 0;
		return {
			title: `Counting ${at.x}, target ${at.y}`,
			probability: probabilityTick(p),
			phase: p > 1e-9 ? phaseLabel(phases[i]) : undefined,
			chip: p > 1e-9 ? phaseToColour(phases[i]) : undefined
		};
	}
	let info = $derived(current ? describe(current) : undefined);
	let announcement = $derived(
		cursor && info
			? `${info.title}: probability ${info.probability}${info.phase ? `, phase ${info.phase}` : ''}`
			: ''
	);

	function onkeydown(event: KeyboardEvent): void {
		const at = cursor ?? start;
		const moves: Record<string, (c: { x: number; y: number }) => { x: number; y: number }> = {
			ArrowLeft: (c) => ({ x: c.x - 1, y: c.y }),
			ArrowRight: (c) => ({ x: c.x + 1, y: c.y }),
			ArrowUp: (c) => ({ x: c.x, y: c.y - 1 }),
			ArrowDown: (c) => ({ x: c.x, y: c.y + 1 }),
			Home: (c) => ({ x: 0, y: c.y }),
			End: (c) => ({ x: cols - 1, y: c.y }),
			PageUp: (c) => ({ x: c.x, y: c.y - 4 }),
			PageDown: (c) => ({ x: c.x, y: c.y + 4 })
		};
		if (event.key === 'Escape') {
			cursor = undefined;
			return;
		}
		const move = moves[event.key];
		if (!move) return;
		event.preventDefault();
		const next = cursor === undefined ? at : move(at);
		cursor = {
			x: Math.min(cols - 1, Math.max(0, next.x)),
			y: Math.min(rows - 1, Math.max(0, next.y))
		};
	}

	function cellAt(event: PointerEvent): { x: number; y: number } | undefined {
		const svg = event.currentTarget as SVGSVGElement;
		const box = svg.getBoundingClientRect();
		const px = ((event.clientX - box.left) / box.width) * W;
		const py = ((event.clientY - box.top) / box.height) * H;
		const x = Math.floor((px - LEFT) / cell);
		const y = Math.floor((py - TOP) / cell);
		return x >= 0 && x < cols && y >= 0 && y < rows ? { x, y } : undefined;
	}

	// The tooltip sits 8 px above the current cell, kept inside the frame, and
	// flips below it near the top.
	let tipStyle = $derived.by(() => {
		if (!current) return '';
		const cx = LEFT + current.x * cell + cell / 2;
		const top = TOP + current.y * cell;
		const left = Math.min(Math.max(cx, 90), Math.max(90, W - 90));
		return top > 80
			? `left:${left}px;top:${top - 8}px;transform:translate(-50%,-100%)`
			: `left:${left}px;top:${top + cell + 8}px;transform:translate(-50%,0)`;
	});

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

	let sortedLit = $derived(
		[...lit].sort((a, b) => (a % cols) - (b % cols) || Math.floor(a / cols) - Math.floor(b / cols))
	);
</script>

<ChartFigure {title} {summary} phaseKey>
	{#snippet chart()}
		<div class="qte-grid-wrap" bind:clientWidth={frameWidth}>
			{#if phone}
				<p class="qte-axis-name">Rows: target register value / Columns: counting register value</p>
			{:else}
				<p class="qte-axis-name">
					Target register value <span class="qte-axis-tag">· Rows</span>
				</p>
			{/if}
			<!-- role="application" is the ARIA role for a custom keyboard widget such as
			     this arrow-key cursor; Svelte's lint does not count it as interactive.
			     The end-to-end axe scan checks the result. -->
			<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
			<div
				class="qte-grid-frame"
				role="application"
				tabindex="0"
				aria-roledescription="state grid"
				aria-label="{title}. Point at a cell, or use the arrow keys to read individual cells."
				{onkeydown}
				onblur={() => (cursor = undefined)}
				style:width="{W}px"
			>
				{#if cols * rows <= SVG_CELL_LIMIT}
					<svg
						class="qte-grid-svg"
						viewBox="0 0 {W} {H}"
						width={W}
						height={H}
						aria-hidden="true"
						onpointermove={(e) => {
							if (e.pointerType === 'mouse') cursor = cellAt(e);
						}}
						onpointerdown={(e) => {
							const c = cellAt(e);
							if (c) cursor = c;
						}}
						onpointerleave={(e) => {
							if (e.pointerType === 'mouse') cursor = undefined;
						}}
					>
						{#each Array.from({ length: rows }, (_, y) => y) as y (y)}
							{#if labelled(y, rows, litRows)}
								<text
									class="qte-tick"
									class:qte-held={litRows.has(y)}
									x={LEFT - 8}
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
									rx="2"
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
							{#if labelled(x, cols, litCols)}
								<text
									class="qte-tick"
									class:qte-held={litCols.has(x)}
									x={LEFT + x * cell + cell / 2}
									y={TOP + rows * cell + 15}
									text-anchor="middle">{x}</text
								>
							{/if}
						{/each}
						{#if current}
							<rect
								class="qte-cursor"
								x={LEFT + current.x * cell - 2}
								y={TOP + current.y * cell - 2}
								width={cell + 4}
								height={cell + 4}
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
				{#if info && !phone}
					<div class="qte-tip" style={tipStyle} aria-hidden="true">
						<p class="qte-tip-title">{info.title}</p>
						<p class="qte-tip-row">
							<span>Probability</span><span class="mono">{info.probability}</span>
						</p>
						{#if info.phase}
							<p class="qte-tip-row">
								<span>Phase</span><span class="mono"
									><i class="qte-chip" style:background={info.chip}></i>{info.phase}</span
								>
							</p>
						{/if}
					</div>
				{/if}
			</div>
			{#if !phone}
				<p class="qte-axis-name qte-axis-cols" style:padding-left="{LEFT}px">
					Counting register value <span class="qte-axis-tag">· Columns</span>
				</p>
			{/if}
			{#if phone && info}
				<div class="qte-readout" aria-hidden="true">
					<p class="qte-tip-row"><span>Counting</span><span class="mono">{current?.x}</span></p>
					<p class="qte-tip-row"><span>Target</span><span class="mono">{current?.y}</span></p>
					<p class="qte-tip-row">
						<span>Probability</span><span class="mono">{info.probability}</span>
					</p>
					{#if info.phase}
						<p class="qte-tip-row">
							<span>Phase</span><span class="mono"
								><i class="qte-chip" style:background={info.chip}></i>{info.phase}</span
							>
						</p>
					{/if}
				</div>
			{/if}
			<p class="qte-visually-hidden" aria-live="polite">{announcement}</p>
		</div>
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
				{#each sortedLit.slice(0, 512) as i (i)}
					<tr>
						<td>{i % cols}</td>
						<td>{Math.floor(i / cols)}</td>
						<td>{probabilityTick(probabilities[i])}</td>
						<td
							><i class="qte-chip" style:background={phaseToColour(phases[i])}></i>{phaseLabel(
								phases[i]
							)}</td
						>
					</tr>
				{/each}
			</tbody>
		</table>
	{/snippet}
</ChartFigure>

<style>
	.qte-grid-wrap {
		position: relative;
		display: grid;
		gap: 8px;
		min-width: 0;
	}

	.qte-axis-name {
		margin: 0;
		font-size: 12px;
		color: var(--muted);
	}

	.qte-axis-tag {
		font-family: var(--font-mono);
		font-size: 10.5px;
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}

	.qte-grid-frame {
		position: relative;
		max-width: 100%;
		overflow: visible;
		border-radius: 2px;
	}

	.qte-grid-frame:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 4px;
	}

	.qte-grid-svg {
		display: block;
		max-width: 100%;
		height: auto;
		touch-action: none;
	}

	.qte-cell-bg {
		fill: var(--qte-chart-empty, #eef1ee);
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

	.qte-tick.qte-held {
		fill: var(--text);
	}

	.qte-tip {
		position: absolute;
		z-index: 2;
		width: max-content;
		min-width: 10rem;
		padding: 8px 12px;
		background: var(--surface);
		border: 1px solid var(--border-strong);
		border-radius: 4px;
		pointer-events: none;
	}

	.qte-readout {
		padding: 8px 12px;
		background: var(--surface-inset);
		border-radius: 4px;
	}

	.qte-tip-title {
		margin: 0 0 4px;
		font-size: 12px;
		font-weight: 600;
		color: var(--text);
	}

	.qte-tip-row {
		display: flex;
		justify-content: space-between;
		gap: 1.25rem;
		margin: 0;
		font-size: 12px;
		line-height: 20px;
		color: var(--muted);
	}

	.qte-tip-row .mono {
		color: var(--text);
	}

	.qte-chip {
		display: inline-block;
		width: 8px;
		height: 8px;
		margin-right: 6px;
		border-radius: 2px;
	}

	.qte-visually-hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
</style>
