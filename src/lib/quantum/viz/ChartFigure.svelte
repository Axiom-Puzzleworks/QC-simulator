<!--
	Wraps every chart with what makes it accessible and honest without sight of
	the picture: a visible title, a one-sentence summary (rendered on the server,
	so it is in the prerendered HTML), and a button that reveals the numbers as a
	table. DESIGN.md section 5.4.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import PhaseKey from './PhaseKey.svelte';

	type Props = {
		title: string;
		/** One or two sentences saying what the chart shows right now. */
		summary: string;
		chart: Snippet;
		table: Snippet;
		/** Extra content under the chart, such as controls or a readout. */
		footer?: Snippet;
		/** Legend entries, shown above the plot under the summary. */
		legend?: Snippet;
		/** Show the 40 px phase key at the top right (charts coloured by phase). */
		phaseKey?: boolean;
		/** A side panel beside the chart (below it on narrow screens), such as a counter. */
		aside?: Snippet;
		/** Width of the side panel column (206 px by default). */
		asideWidth?: string;
		/** Announce the summary when it changes, for charts the reader drives with controls. */
		live?: boolean;
	};

	let {
		title,
		summary,
		chart,
		table,
		footer,
		legend,
		phaseKey = false,
		aside,
		asideWidth,
		live = false
	}: Props = $props();

	// $props.id() is identical on the server and in the browser, so hydration matches.
	const uid = $props.id();
	const tableId = `qte-table-${uid}`;
	let showTable = $state(false);
</script>

<figure class="qte-chart" class:qte-has-aside={!!aside} style:--qte-aside-width={asideWidth}>
	<figcaption class:qte-with-key={phaseKey}>
		<span class="qte-chart-title">{title}</span>
		<span class="qte-chart-summary" aria-live={live ? 'polite' : undefined}>{summary}</span>
	</figcaption>
	{#if phaseKey}<span class="qte-chart-key"><PhaseKey /></span>{/if}
	{#if legend}<p class="qte-chart-legend">{@render legend()}</p>{/if}
	{@render chart()}
	{#if aside}<div class="qte-chart-aside">{@render aside()}</div>{/if}
	{#if footer}{@render footer()}{/if}
	<button
		type="button"
		class="qte-chart-toggle"
		aria-expanded={showTable}
		aria-controls={tableId}
		onclick={() => (showTable = !showTable)}
	>
		{showTable ? 'Hide the numbers' : 'Show the numbers'}
	</button>
	<div id={tableId} class="qte-chart-table" hidden={!showTable}>
		{@render table()}
	</div>
</figure>

<style>
	/* Chart style sheet, section 2: the chart panel. */
	.qte-chart {
		display: grid;
		gap: 12px;
		margin: 0;
		padding: 16px;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: 6px;
		min-width: 0;
	}

	.qte-chart {
		position: relative;
	}

	/* With a side panel: the panel takes a 206 px column beside every other row. */
	@media (min-width: 900px) {
		.qte-has-aside {
			grid-template-columns: minmax(0, 1fr) var(--qte-aside-width, 206px);
			column-gap: 24px;
		}

		.qte-has-aside > :not(.qte-chart-aside) {
			grid-column: 1;
		}

		.qte-chart-aside {
			grid-column: 2;
			grid-row: 1 / span 6;
			align-self: start;
		}
	}

	.qte-chart-key {
		position: absolute;
		top: 16px;
		right: 16px;
	}

	/* With a side panel, the key sits at the right of the chart column instead. */
	@media (min-width: 900px) {
		.qte-has-aside .qte-chart-key {
			right: calc(16px + var(--qte-aside-width, 206px) + 24px);
		}
	}

	figcaption.qte-with-key {
		padding-right: 52px;
	}

	figcaption {
		display: grid;
		gap: 4px;
	}

	.qte-chart-title {
		font-family: var(--font-serif);
		font-size: 18px;
		line-height: 24px;
		font-weight: 600;
		color: var(--text);
	}

	.qte-chart-summary {
		color: var(--muted);
		font-size: 14px;
		line-height: 20px;
	}

	.qte-chart-legend {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 16px;
		margin: -4px 0 -4px;
		color: var(--muted);
		font-size: 12px;
	}

	.qte-chart-toggle {
		justify-self: start;
		min-height: 36px;
		padding: 0 12px;
		background: var(--surface);
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-xs);
		color: var(--text);
		font: inherit;
		font-size: 14px;
		font-weight: 600;
		cursor: pointer;
	}

	.qte-chart-toggle:hover {
		background: var(--surface-inset);
	}

	.qte-chart-toggle:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}

	@media (max-width: 480px) {
		.qte-chart-toggle {
			justify-self: stretch;
		}
	}

	.qte-chart-table {
		max-height: 20rem;
		overflow: auto;
		animation: qte-table-in var(--qte-motion-fast) ease-out;
	}

	@keyframes qte-table-in {
		from {
			opacity: 0;
		}
	}

	/* Section 7: the data table. */
	.qte-chart-table :global(table) {
		border-collapse: collapse;
	}

	.qte-chart-table :global(th) {
		padding: 6px 12px;
		background: var(--surface-inset);
		border-bottom: 1px solid var(--border-strong);
		font-family: var(--font-sans);
		font-size: 11.5px;
		font-weight: 600;
		color: var(--text);
		text-align: right;
		vertical-align: bottom;
	}

	.qte-chart-table :global(td) {
		height: 32px;
		padding: 0 12px;
		border-bottom: 1px solid var(--border);
		font-family: var(--font-mono);
		font-size: 12px;
		text-align: right;
	}
</style>
