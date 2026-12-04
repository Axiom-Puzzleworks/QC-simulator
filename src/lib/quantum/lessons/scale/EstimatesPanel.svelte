<!--
	What a real machine would need to break RSA-2048, built to
	visuals/specs/m7-estimates-timeline.md: each resource as a range bar on a
	shared order-of-magnitude axis written in words, with citation chips at
	the range ends and a last-reviewed stamp. Figures come only from
	content/estimates.json, each with verified sources (scripts/check-content.mjs).
-->
<script lang="ts">
	import citations from '../../content/citations.json';
	import estimates from '../../content/estimates.json';
	import ChartFigure from '../../viz/ChartFigure.svelte';
	import Cite from '../components/Cite.svelte';

	type Estimate = {
		id: string;
		label: string;
		expected: string;
		range: string;
		/** Counts of qubits; rows with both are drawn on the axis. */
		low?: number;
		high?: number;
		/** The source for the low end, then the high end. */
		citations: string[];
	};
	type Citation = { id: string; title: string; url: string | null; verified: boolean };
	const rows = estimates.estimates as Estimate[];
	const reviewed = new Date(estimates.lastReviewed).toLocaleDateString('en-GB', {
		day: 'numeric',
		month: 'long',
		year: 'numeric',
		timeZone: 'UTC'
	});

	const AXIS = [
		'hundreds',
		'thousands',
		'tens of thousands',
		'hundreds of thousands',
		'millions',
		'tens of millions'
	];
	const plotted = rows.filter((r) => r.low && r.high);
	const others = rows.filter((r) => !(r.low && r.high));

	// Axis position: "hundreds" is 10², so a count n sits at log10(n) - 2.
	const at = (n: number) => Math.log10(n) - 2;
	const span = (r: Estimate) => ({ from: at(r.low!), to: at(r.high!) });

	// Each source is numbered once, in order of first use.
	const used = [...new Set(rows.flatMap((r) => r.citations))];
	const sources = used.map((id) =>
		(citations.citations as Citation[]).find((c) => c.id === id && c.verified)!
	);
	const num = (id: string) => used.indexOf(id) + 1;
	const refs = (r: Estimate) => r.citations.map((id) => `[${num(id)}]`).join('');

	let width = $state(800);
	let LABEL = $derived(width < 560 ? 0 : Math.min(260, width * 0.28));
	let plotW = $derived(width - LABEL - 90);
	let x = (v: number) => LABEL + 20 + (v / (AXIS.length - 1)) * plotW;
	// On a phone the row label sits above the source chips, so rows are taller.
	let ROW = $derived(LABEL ? 76 : 96);
	let barY = (k: number) => 16 + k * ROW + (LABEL ? 30 : 50);
	let H = $derived(16 + plotted.length * ROW + 40);

	const summary = `Published estimates: ${rows.map((r) => `${r.label.toLowerCase()}, ${r.range}`).join('; ')}.`;
</script>

<div class="qte-estimates">
	<ChartFigure title="What a real machine would need for RSA-2048" {summary}>
		{#snippet chart()}
			<p class="qte-stamp mono">Last reviewed: {reviewed}</p>
			<div class="qte-est-plot" bind:clientWidth={width}>
				<svg viewBox="0 0 {width} {H}" {width} height={H} style:height="{H}px" aria-hidden="true">
					{#each AXIS as word, i (word)}
						{#if width >= 560 || i === 1 || i === 4}
							<line class="qte-est-grid" x1={x(i)} x2={x(i)} y1="8" y2={H - 36} />
							<text class="qte-est-axis" x={x(i)} y={H - 14}>{word}</text>
						{/if}
					{/each}
					<line class="qte-est-base" x1={x(0)} x2={x(AXIS.length - 1)} y1={H - 36} y2={H - 36} />
					{#each plotted as row, k (row.id)}
						{@const sp = span(row)}
						{@const ry = barY(k)}
						{@const right = (sp.from + sp.to) / 2 > (AXIS.length - 1) / 2}
						{#if LABEL}
							<text class="qte-est-label" x="0" y={ry + 5}>{row.label}</text>
						{:else}
							<text class="qte-est-label" x="0" y={ry - 44}>{row.label}</text>
						{/if}
						<rect
							class="qte-est-bar"
							x={x(sp.from)}
							y={ry - 12}
							width={x(sp.to) - x(sp.from)}
							height="24"
							rx="2"
						/>
						<text
							class="qte-est-range"
							x={right ? x(sp.to) : x(sp.from)}
							y={ry + 28}
							text-anchor={right ? 'end' : 'start'}>{row.range}</text
						>
						<!-- Chips sit just outside each end of the bar, so a short bar keeps both readable. -->
						{#each [{ id: row.citations[0], pos: sp.from, side: -1 }, { id: row.citations[1], pos: sp.to, side: 1 }] as chip (chip.pos)}
							{@const cx = x(chip.pos) + chip.side * 13}
							<rect class="qte-chip-box" x={cx - 13} y={ry - 34} width="26" height="17" rx="2" />
							<text class="qte-chip-text" x={cx} y={ry - 22}>[{num(chip.id)}]</text>
						{/each}
					{/each}
				</svg>
			</div>
			<ol class="qte-sources">
				{#each sources as source, i (source.id)}
					<li>
						<span class="mono">[{i + 1}]</span>
						<a href={source.url} target="_blank" rel="external noopener">{source.title}</a>
					</li>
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
						<th scope="col">Sources</th>
					</tr>
				</thead>
				<tbody>
					{#each [...plotted, ...others] as row (row.id)}
						<tr>
							<th scope="row">{row.label}</th>
							<td>{row.expected}</td>
							<td>{row.range}</td>
							<td class="mono">{refs(row)}</td>
						</tr>
					{/each}
				</tbody>
			</table>
			<p class="qte-reviewed">Last reviewed: {reviewed}</p>
		{/snippet}
	</ChartFigure>
	<p class="qte-est-note">
		Estimates keep falling as methods improve: the physical-qubit figure fell from 20 million to
		under a million between 2021 and 2025. Preprints using other kinds of error correction, not yet
		peer-reviewed, claim fewer still: under 100,000 qubits<Cite id="pinnacle-2026" /> and about 23,000
		cat qubits.<Cite id="alice-bob-2026" /> Nobody can say with confidence when a machine of this size
		will exist.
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

	.qte-est-range {
		font-family: var(--font-mono);
		font-size: 12px;
		fill: var(--text);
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
