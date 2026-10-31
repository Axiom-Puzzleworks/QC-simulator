<!--
	What a real machine would need to break RSA-2048. Figures come only from
	content/estimates.json, each with a verified citation; until then every
	row says TBC rather than showing an uncited number.
-->
<script lang="ts">
	import estimates from '../../content/estimates.json';
	import Cite from '../components/Cite.svelte';

	type Estimate = {
		id: string;
		label: string;
		expected: string;
		range: string | null;
		citation: string | null;
	};
	const rows = estimates.estimates as Estimate[];
	const reviewed = estimates.lastReviewed as string | null;
</script>

<section class="panel qte-estimates" aria-labelledby="qte-estimates-heading">
	<h3 id="qte-estimates-heading">What a real machine would need for RSA-2048</h3>
	<table>
		<thead>
			<tr>
				<th scope="col">Resource</th>
				<th scope="col">Order of magnitude</th>
				<th scope="col">Published range</th>
			</tr>
		</thead>
		<tbody>
			{#each rows as row (row.id)}
				<tr>
					<th scope="row">{row.label}</th>
					<td>{row.expected}</td>
					<td class="mono">
						{#if row.range && row.citation}{row.range} <Cite id={row.citation} />{:else}TBC{/if}
					</td>
				</tr>
			{/each}
		</tbody>
	</table>
	<p class="qte-reviewed mono">Last reviewed: {reviewed ?? 'not yet reviewed (TBC)'}</p>
	<p>
		Figures stay marked TBC until each is taken from a published source and cited. Nobody can say
		with confidence when a machine of this size will exist, and published views differ.
	</p>
</section>

<style>
	.qte-estimates {
		display: grid;
		gap: 0.6rem;
	}

	table {
		border-collapse: collapse;
		font-size: 0.9rem;
	}

	th,
	td {
		padding: 0.35rem 0.8rem;
		border-bottom: 1px solid var(--border);
		text-align: left;
	}

	thead th {
		background: var(--surface-inset);
	}

	.qte-reviewed {
		color: var(--muted);
		font-size: 0.8rem;
	}
</style>
