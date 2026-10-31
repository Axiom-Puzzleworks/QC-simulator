<!--
	Wraps every chart with what makes it accessible and honest without sight of
	the picture: a visible title, a one-sentence summary (rendered on the server,
	so it is in the prerendered HTML), and a button that reveals the numbers as a
	table. DESIGN.md section 5.4.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';

	type Props = {
		title: string;
		/** One or two sentences saying what the chart shows right now. */
		summary: string;
		chart: Snippet;
		table: Snippet;
		/** Extra content under the chart, such as a legend or readout. */
		footer?: Snippet;
	};

	let { title, summary, chart, table, footer }: Props = $props();

	// $props.id() is identical on the server and in the browser, so hydration matches.
	const uid = $props.id();
	const tableId = `qte-table-${uid}`;
	let showTable = $state(false);
</script>

<figure class="qte-chart">
	<figcaption>
		<span class="qte-chart-title">{title}</span>
		<span class="qte-chart-summary">{summary}</span>
	</figcaption>
	{@render chart()}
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
	.qte-chart {
		display: grid;
		gap: 0.6rem;
		margin: 0;
		padding: 1rem;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: var(--radius-md);
		min-width: 0;
	}

	figcaption {
		display: grid;
		gap: 0.2rem;
	}

	.qte-chart-title {
		font-family: var(--font-serif);
		font-size: 1.15rem;
		font-weight: 600;
	}

	.qte-chart-summary {
		color: var(--muted);
		font-size: var(--text-small);
	}

	.qte-chart-toggle {
		justify-self: start;
		padding: 0.3rem 0.6rem;
		background: var(--surface);
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-xs);
		color: var(--text);
		font: inherit;
		font-size: 0.8rem;
		cursor: pointer;
	}

	.qte-chart-table {
		max-height: 20rem;
		overflow: auto;
	}

	.qte-chart-table :global(table) {
		border-collapse: collapse;
		font-family: var(--font-mono);
		font-size: 0.8rem;
	}

	.qte-chart-table :global(th),
	.qte-chart-table :global(td) {
		padding: 0.2rem 0.6rem;
		border-bottom: 1px solid var(--border);
		text-align: right;
	}

	.qte-chart-table :global(th) {
		background: var(--surface-inset);
	}
</style>
