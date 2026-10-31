<!--
	The plot shared by every band chart (amplitude bars and the histogram),
	built to the chart style sheet (visuals/specs/chart-style-sheet.md):

	- A value gutter with ticks at 0 and the top, solid hairline gridlines and
	  a strong baseline. Laid out in real pixels (the measured width), so text
	  is never scaled below 11 px on a phone.
	- One band per outcome; the bar is 60% of the band, 3 to 48 px, with 2 px
	  top corners. Outcome labels in ink if possible, muted if not; binary
	  labels under every band when bands are wide enough, otherwise only under
	  the possible outcomes, and never on a phone.
	- One tab stop. Arrow keys, Home and End move the current mark; Esc hides
	  the tooltip. Pointer hover does the same. On a phone a fixed readout
	  under the plot replaces the tooltip and starts on the most likely mark.
-->
<script lang="ts" module>
	export type TipRow = { label: string; value: string; chip?: string };
	export type Tip = { title: string; rows: TipRow[] };
</script>

<script lang="ts">
	type Props = {
		/** Accessible name of the plot. */
		name: string;
		n: number;
		/** Bar heights, in the same units as `top`. */
		values: ArrayLike<number>;
		top: number;
		ticks: number[];
		tickLabel: (value: number) => string;
		fill: (i: number) => string;
		possible: (i: number) => boolean;
		label: (i: number) => string;
		binary?: (i: number) => string;
		/** Observed frequencies (histogram), drawn as gold-bronze lines. */
		observed?: ArrayLike<number>;
		/** Text above each observed line, such as its count. */
		observedLabel?: (i: number) => string;
		/** A caret and label under one band, such as "the right key". */
		marker?: { index: number; text: string };
		/** A bracket with a label across the plot, such as "every key equal". */
		bracket?: string;
		/** Label every k-th band, instead of as many as fit. */
		labelEvery?: number;
		tip: (i: number) => Tip;
		/** Where the phone readout starts: the most likely mark. */
		start: number;
	};

	let {
		name,
		n,
		values,
		top,
		ticks,
		tickLabel,
		fill,
		possible,
		label,
		binary,
		observed,
		observedLabel,
		marker,
		bracket,
		labelEvery,
		tip,
		start
	}: Props = $props();

	const PLOT_TOP = 8;
	const PLOT_H = 168;
	const BASE = PLOT_TOP + PLOT_H;
	const MONO_12 = 7.3; // advance of one Plex Mono character at 12 px
	const MONO_10 = 6.4; // at 10.5 px

	let width = $state(640);
	let phone = $derived(width < 480);
	let gutter = $derived(phone ? 36 : 44);
	let plotW = $derived(Math.max(40, width - gutter - 4));
	let band = $derived(plotW / Math.max(1, n));
	let barW = $derived(Math.min(48, Math.max(3, band * 0.6)));
	let y = (v: number): number => BASE - (Math.min(v, top) / top) * PLOT_H;
	let cx = (i: number): number => gutter + band * (i + 0.5);

	// Outcome labels: every k-th band, the smallest power of two that fits;
	// at least every 4th on a phone (the style sheet's 0, 4, 8, 12).
	let labelStep = $derived.by(() => {
		if (labelEvery && band * labelEvery >= 24) return labelEvery;
		const widest = Math.max(...Array.from({ length: Math.min(n, 64) }, (_, i) => label(i).length));
		let k = phone && n > 4 ? 4 : 1;
		while (k < n && band * k < widest * MONO_12 + 6) k *= 2;
		return k;
	});
	let binaryShown = $derived.by(() => {
		if (!binary || phone) return () => false;
		const w = binary(0).length * MONO_10 + 6;
		if (band >= Math.max(32, w)) return () => true;
		// Only under possible outcomes, and only if those are far enough apart.
		const lit = Array.from({ length: n }, (_, i) => i).filter(possible);
		const gap = lit.slice(1).reduce((m, v, k) => Math.min(m, v - lit[k]), Infinity);
		return gap * band >= w && lit.length > 0 ? possible : () => false;
	});
	let anyBinary = $derived(Array.from({ length: n }, (_, i) => binaryShown(i)).some(Boolean));
	let H = $derived(BASE + (anyBinary ? 42 : 26) + (marker ? 30 : 0));

	let active: number | undefined = $state();
	let shownIndex = $derived(active ?? (phone ? start : undefined));
	let current = $derived(shownIndex === undefined ? undefined : tip(shownIndex));

	function bar(i: number): string {
		const v = values[i];
		if (!(v > 0)) return '';
		const x = cx(i) - barW / 2;
		// Any bar with probability above 0 is at least 1 px high (chart style sheet).
		const yTop = Math.min(y(v), BASE - 1);
		const h = BASE - yTop;
		const r = Math.min(2, barW / 4, h);
		return `M${x},${BASE}V${yTop + r}Q${x},${yTop} ${x + r},${yTop}H${x + barW - r}Q${x + barW},${yTop} ${x + barW},${yTop + r}V${BASE}Z`;
	}

	function move(to: number) {
		active = Math.max(0, Math.min(n - 1, to));
	}

	function onkeydown(e: KeyboardEvent) {
		const from = active ?? start;
		if (e.key === 'ArrowRight' || e.key === 'ArrowUp') move(active === undefined ? from : from + 1);
		else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown')
			move(active === undefined ? from : from - 1);
		else if (e.key === 'Home') move(0);
		else if (e.key === 'End') move(n - 1);
		else if (e.key === 'Escape') active = undefined;
		else return;
		e.preventDefault();
	}

	function indexAt(e: PointerEvent): number | undefined {
		const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
		const x = e.clientX - rect.left - gutter;
		if (x < 0 || x > plotW) return undefined;
		return Math.min(n - 1, Math.floor(x / band));
	}

	// Tooltip placement: centred over the mark, 8 px above, kept in the panel,
	// flipped below the mark when there is no room above.
	const TIP_W = 184;
	let tipStyle = $derived.by(() => {
		if (shownIndex === undefined) return '';
		const left = Math.min(Math.max(cx(shownIndex), TIP_W / 2), width - TIP_W / 2);
		const markTop = y(values[shownIndex] ?? 0);
		const rows = current?.rows.length ?? 0;
		const tipH = 30 + rows * 20;
		const above = markTop - 8 - tipH >= 0;
		return above
			? `left:${left}px;top:${markTop - 8}px;transform:translate(-50%,-100%)`
			: `left:${left}px;top:${Math.min(markTop, BASE) + 8}px;transform:translate(-50%,0)`;
	});
	let liveText = $derived(
		current
			? `${current.title}. ${current.rows.map((r) => `${r.label} ${r.value}`).join(', ')}`
			: ''
	);
</script>

<div class="qte-band-plot" bind:clientWidth={width}>
	<!-- One tab stop for the whole plot; the arrow keys move between marks.
	     The end-to-end axe scan checks the result. -->
	<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
	<div
		class="qte-band-focus"
		role="group"
		tabindex="0"
		aria-label="{name}. Use the arrow keys to read each outcome."
		{onkeydown}
		onblur={() => (active = undefined)}
		onpointermove={(e) => {
			if (e.pointerType === 'mouse') active = indexAt(e);
		}}
		onpointerdown={(e) => {
			const i = indexAt(e);
			if (i !== undefined) active = i;
		}}
		onpointerleave={(e) => {
			if (e.pointerType === 'mouse') active = undefined;
		}}
	>
		<svg viewBox="0 0 {width} {H}" {width} height={H} style:height="{H}px" aria-hidden="true">
			{#each ticks as t (t)}
				{#if t > 0}
					<line class="qte-gridline" x1={gutter} x2={gutter + plotW} y1={y(t)} y2={y(t)} />
				{/if}
				<text class="qte-tick" x={gutter - 8} y={y(t)} dominant-baseline="middle" text-anchor="end"
					>{tickLabel(t)}</text
				>
			{/each}
			{#if shownIndex !== undefined && !phone}
				{@const markTop = Math.min(y(values[shownIndex] ?? 0), BASE - 1)}
				<rect
					class="qte-hover"
					x={cx(shownIndex) - barW / 2 - 3}
					y={markTop - 3}
					width={barW + 6}
					height={BASE - markTop + 3}
					rx="2"
				/>
			{/if}
			{#each Array.from({ length: n }, (_, i) => i) as i (i)}
				{#if values[i] > 0}
					<path d={bar(i)} fill={fill(i)} />
				{/if}
				{#if observed && observed[i] > 0}
					<line
						class="qte-observed"
						x1={cx(i) - barW / 2 - 4}
						x2={cx(i) + barW / 2 + 4}
						y1={y(observed[i])}
						y2={y(observed[i])}
					/>
					{#if observedLabel}
						<text class="qte-observed-count" x={cx(i)} y={y(observed[i]) - 8}
							>{observedLabel(i)}</text
						>
					{/if}
				{/if}
				{#if i % labelStep === 0}
					<text class="qte-outcome" class:qte-possible={possible(i)} x={cx(i)} y={BASE + 17}
						>{label(i)}</text
					>
				{/if}
				{#if binary && binaryShown(i)}
					<text class="qte-binary" x={cx(i)} y={BASE + 33}>{binary(i)}</text>
				{/if}
			{/each}
			<line class="qte-baseline" x1={gutter} x2={gutter + plotW} y1={BASE} y2={BASE} />
			{#if bracket}
				{@const by = Math.min(...Array.from({ length: n }, (_, i) => y(values[i] ?? 0))) - 14}
				{@const mid = gutter + plotW / 2}
				<path
					class="qte-bracket"
					d="M{gutter + 4},{by + 5} V{by} H{mid - 60} M{mid + 60},{by} H{gutter + plotW - 4} V{by +
						5}"
				/>
				<text class="qte-bracket-label" x={mid} y={by + 4}>{bracket}</text>
			{/if}
			{#if marker}
				{@const my = BASE + (anyBinary ? 42 : 26)}
				<path class="qte-marker" d="M{cx(marker.index)},{my - 6} l4,6 h-8 Z" />
				<text class="qte-marker-label" x={cx(marker.index)} y={my + 12}>{marker.text}</text>
			{/if}
		</svg>
		{#if current && !phone}
			<div class="qte-tip" style={tipStyle} aria-hidden="true">
				<p class="qte-tip-title">{current.title}</p>
				{#each current.rows as row (row.label)}
					<p class="qte-tip-row">
						<span>{row.label}</span>
						<span class="mono"
							>{#if row.chip}<i class="qte-chip" style:background={row.chip}
								></i>{/if}{row.value}</span
						>
					</p>
				{/each}
			</div>
		{/if}
	</div>
	{#if phone && current}
		<div class="qte-readout" aria-hidden="true">
			<p class="qte-tip-title">{current.title}</p>
			{#each current.rows as row (row.label)}
				<p class="qte-tip-row">
					<span>{row.label}</span>
					<span class="mono"
						>{#if row.chip}<i class="qte-chip" style:background={row.chip}
							></i>{/if}{row.value}</span
					>
				</p>
			{/each}
		</div>
	{/if}
	<p class="qte-visually-hidden" aria-live="polite">{active === undefined ? '' : liveText}</p>
</div>

<style>
	.qte-band-plot {
		position: relative;
		min-width: 0;
	}

	.qte-band-focus {
		position: relative;
		border-radius: 2px;
		touch-action: pan-y;
	}

	.qte-band-focus:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}

	svg {
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
	}

	.qte-gridline {
		stroke: var(--border);
	}

	.qte-baseline {
		stroke: var(--border-strong);
	}

	.qte-tick {
		font-family: var(--font-mono);
		font-size: 11px;
		fill: var(--muted);
	}

	.qte-outcome {
		font-family: var(--font-mono);
		font-size: 12px;
		fill: var(--muted);
		text-anchor: middle;
	}

	.qte-outcome.qte-possible {
		fill: var(--text);
	}

	.qte-binary {
		font-family: var(--font-mono);
		font-size: 10.5px;
		fill: var(--muted);
		text-anchor: middle;
	}

	.qte-observed {
		stroke: var(--accent);
		stroke-width: 3;
		stroke-linecap: butt;
	}

	.qte-observed-count {
		font-family: var(--font-mono);
		font-size: 11px;
		fill: var(--accent-ink);
		text-anchor: middle;
		/* A halo keeps the count legible where it sits over a bar. */
		paint-order: stroke;
		stroke: var(--surface);
		stroke-width: 3px;
	}

	.qte-bracket {
		fill: none;
		stroke: var(--navy);
		stroke-width: 1;
	}

	.qte-bracket-label,
	.qte-marker-label {
		font-family: var(--font-sans);
		font-size: 12px;
		fill: var(--text);
		text-anchor: middle;
	}

	.qte-marker {
		fill: var(--text);
	}

	.qte-hover {
		fill: none;
		stroke: var(--text);
		stroke-width: 1;
	}

	.qte-tip {
		position: absolute;
		z-index: 2;
		width: max-content;
		min-width: 9rem;
		padding: 8px 12px;
		background: var(--surface);
		border: 1px solid var(--border-strong);
		border-radius: 4px;
		pointer-events: none;
		animation: qte-fade var(--qte-motion-fast) ease-out;
	}

	.qte-readout {
		margin-top: 8px;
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
		font-size: 12px;
	}

	.qte-chip {
		display: inline-block;
		width: 8px;
		height: 8px;
		margin-right: 6px;
		border-radius: 2px;
		vertical-align: 0;
	}

	.qte-visually-hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	@keyframes qte-fade {
		from {
			opacity: 0;
		}
	}
</style>
