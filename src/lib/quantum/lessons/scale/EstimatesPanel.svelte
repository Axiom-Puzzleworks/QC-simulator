<!--
	What a real machine would need to break RSA-2048, built to
	visuals/specs/m7-estimates-timeline.md: each resource as a range bar on a
	shared order-of-magnitude axis written in words, with citation chips at
	the range ends and a last-reviewed stamp. Figures come only from
	content/estimates.json, each with a verified citation; until then every
	range is a placeholder marked TBC, and so is every source.
-->
<script lang="ts">
	import citations from '../../content/citations.json';
	import estimates from '../../content/estimates.json';
	import ChartFigure from '../../viz/ChartFigure.svelte';

	type Estimate = {
		id: string;
		label: string;
		expected: string;
		range: string | null;
		citation: string | null;
	};
	type Citation = { id: string; title: string; url: string | null; verified: boolean };
	const rows = estimates.estimates as Estimate[];
	const reviewed = estimates.lastReviewed as string | null;
	const sources = citations.citations as Citation[];

	const AXIS = [
		'hundreds',
		'thousands',
		'tens of thousands',
		'hundreds of thousands',
		'millions',
		'tens of millions'
	];
	// Rows drawn on the axis: those whose order of magnitude is a word on it.
	const plotted = rows.filter((r) => AXIS.includes(r.expected));
	const others = rows.filter((r) => !AXIS.includes(r.expected));

	// Placeholder spans until cited figures arrive: from just below the
	// expected magnitude to the next one up.
	const span = (r: Estimate) => {
		const i = AXIS.indexOf(r.expected);
		return { from: Math.max(0, i - 0.15), to: Math.min(AXIS.length - 1, i + 1.15) };
	};
	// Citation chips: two per row, numbered in order.
	const chips = plotted.map((r, k) => ({ start: 2 * k + 1, end: 2 * k + 2, row: r }));
	const sourceFor = (r: Estimate) => sources.find((s) => s.id === r.citation && s.verified);

	let width = $state(800);
	let LABEL = $derived(width < 560 ? 0 : Math.min(260, width * 0.28));
	let plotW = $derived(width - LABEL - 90);
	let x = (v: number) => LABEL + 20 + (v / (AXIS.length - 1)) * plotW;
	const ROW = 76;
	let H = $derived(16 + plotted.length * ROW + 40);

	const summary =
		'Published estimates, shown as ranges. Thousands of logical qubits; millions of physical qubits once error correction is counted.';
</script>

<div class="qte-estimates">
	<ChartFigure title="What a real machine would need for RSA-2048" {summary}>
		{#snippet chart()}
			<p class="qte-stamp mono">Last reviewed: {reviewed ?? 'TBC'}</p>
			<div class="qte-est-plot" bind:clientWidth={width}>
				<svg viewBox="0 0 {width} {H}" {width} height={H} style:height="{H}px" aria-hidden="true">
					{#each AXIS as word, i (word)}
						{#if width >= 560 || i % 2 === 1 || i === AXIS.length - 1}
							<line class="qte-est-grid" x1={x(i)} x2={x(i)} y1="8" y2={H - 36} />
							<text class="qte-est-axis" x={x(i)} y={H - 14}>{word}</text>
						{/if}
					{/each}
					<line class="qte-est-base" x1={x(0)} x2={x(AXIS.length - 1)} y1={H - 36} y2={H - 36} />
					{#each chips as c, k (c.row.id)}
						{@const s = span(c.row)}
						{@const ry = 16 + k * ROW + 30}
						{#if LABEL}
							<text class="qte-est-label" x="0" y={ry + 5}>{c.row.label}</text>
						{:else}
							<text class="qte-est-label" x="0" y={ry - 26}>{c.row.label}</text>
						{/if}
						<rect
							class="qte-est-bar"
							x={x(s.from)}
							y={ry - 12}
							width={x(s.to) - x(s.from)}
							height="24"
							rx="2"
						/>
						<text class="qte-est-bar-text" x={(x(s.from) + x(s.to)) / 2} y={ry + 4}
							>{c.row.range ?? 'range TBC'}</text
						>
						{#each [{ n: c.start, at: s.from }, { n: c.end, at: s.to }] as chip (chip.n)}
							<rect
								class="qte-chip-box"
								x={x(chip.at) - 13}
								y={ry - 34}
								width="26"
								height="17"
								rx="2"
							/>
							<text class="qte-chip-text" x={x(chip.at)} y={ry - 22}>[{chip.n}]</text>
						{/each}
					{/each}
				</svg>
			</div>
			<ol class="qte-sources">
				{#each chips as c (c.row.id)}
					{#each [c.start, c.end] as n (n)}
						{@const source = sourceFor(c.row)}
						<li>
							<span class="mono">[{n}]</span>
							{#if source?.url}
								<a href={source.url} target="_blank" rel="external noopener">{source.title}</a>
							{:else}
								source TBC
							{/if}
						</li>
					{/each}
				{/each}
			</ol>
		{/snippet}
		{#snippet table()}
			<table>
				<thead>
					<tr>
						<th scope="col">Resource</th>
						<th scope="col">Order of magnitude</th>
						<th scope="col">Published range</th>
					</tr>
				</thead>
				<tbody>
					{#each [...plotted, ...others] as row (row.id)}
						<tr>
							<th scope="row">{row.label}</th>
							<td>{row.expected}</td>
							<td>{row.range ?? 'TBC'}</td>
						</tr>
					{/each}
				</tbody>
			</table>
			<p class="qte-reviewed">Last reviewed: {reviewed ?? 'not yet reviewed (TBC)'}</p>
		{/snippet}
	</ChartFigure>
	<p class="qte-est-note">
		Figures stay marked TBC until each is taken from a published source and cited. Nobody can say
		with confidence when a machine of this size will exist, and published views differ.
	</p>
</div>

<style>
	.qte-estimates {
		display: grid;
		gap: 8px;
	}

	.qte-stamp {
		position: absolute;
		top: 16px;
		right: 16px;
		margin: 0;
		padding: 4px 10px;
		border: 1px solid var(--accent);
		border-radius: 4px;
		font-size: 11.5px;
		color: var(--accent-ink);
		background: var(--surface);
	}

	.qte-estimates :global(figcaption) {
		padding-right: 11rem;
	}

	@media (max-width: 560px) {
		.qte-stamp {
			position: static;
			justify-self: start;
		}

		.qte-estimates :global(figcaption) {
			padding-right: 0;
		}
	}

	.qte-est-plot {
		min-width: 0;
	}

	svg {
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
	}

	.qte-est-grid {
		stroke: var(--border);
	}

	.qte-est-base {
		stroke: var(--border-strong);
	}

	.qte-est-axis {
		font-family: var(--font-sans);
		font-size: 12px;
		text-anchor: middle;
		fill: var(--muted);
	}

	.qte-est-label {
		font-family: var(--font-sans);
		font-size: 13px;
		font-weight: 600;
		fill: var(--text);
	}

	.qte-est-bar {
		fill: var(--navy);
	}

	.qte-est-bar-text {
		font-family: var(--font-mono);
		font-size: 12px;
		text-anchor: middle;
		fill: #ffffff;
	}

	.qte-chip-box {
		fill: var(--surface);
		stroke: var(--border-strong);
	}

	.qte-chip-text {
		font-family: var(--font-mono);
		font-size: 10.5px;
		text-anchor: middle;
		fill: var(--text);
	}

	.qte-sources {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 28px;
		margin: 0;
		padding: 12px 0 0;
		border-top: 1px solid var(--border);
		list-style: none;
		font-size: 13px;
		color: var(--muted);
	}

	.qte-sources .mono {
		color: var(--text);
		margin-right: 6px;
	}

	.qte-sources a:hover {
		text-decoration: underline;
	}

	.qte-sources a:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}

	.qte-reviewed,
	.qte-est-note {
		margin: 0;
		color: var(--muted);
		font-size: 13px;
	}

	table {
		border-collapse: collapse;
		font-size: 0.9rem;
	}
</style>
