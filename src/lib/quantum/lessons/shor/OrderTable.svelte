<!--
	Every base a that could be chosen for N, with its period and what Shor's
	method gets from it (the specification's table). Choosing a row reruns the
	walkthrough with that base. The periods here are found by brute force, which
	is exactly what becomes impossible at real key sizes.
-->
<script lang="ts">
	import { orderTable } from '../../algorithms/shor';

	type Props = { N: number; selected: number; onselect: (a: number) => void };
	let { N, selected, onselect }: Props = $props();

	let rows = $derived(orderTable(N));
	const outcome = {
		factors: 'Finds the factors',
		'odd-order': 'Fails: odd period',
		'trivial-root': 'Fails: trivial factors'
	} as const;
</script>

<div class="qte-table-wrap">
	<table>
		<caption class="visually-hidden">Every base for N = {N}, with its period and the result</caption
		>
		<thead>
			<tr>
				<th scope="col">Base a</th>
				<th scope="col">Period r</th>
				<th scope="col">a^(r/2) mod {N}</th>
				<th scope="col">Result</th>
				<th scope="col"><span class="visually-hidden">Choose</span></th>
			</tr>
		</thead>
		<tbody>
			{#each rows as row (row.a)}
				<tr class:qte-selected={row.a === selected}>
					<td class="mono">{row.a}</td>
					<td class="mono">{row.order}</td>
					<td class="mono">{row.halfPower ?? '—'}</td>
					<td
						>{outcome[row.result]}{row.factors
							? ` (${row.factors[0]} × ${row.factors[1]})`
							: ''}</td
					>
					<td>
						{#if row.a === selected}
							<span class="qte-current">In use</span>
						{:else}
							<button type="button" onclick={() => onselect(row.a)}>Use a = {row.a}</button>
						{/if}
					</td>
				</tr>
			{/each}
		</tbody>
	</table>
</div>

<style>
	.qte-table-wrap {
		overflow-x: auto;
	}

	table {
		border-collapse: collapse;
		font-size: 0.9rem;
	}

	th,
	td {
		padding: 0.35rem 0.7rem;
		border-bottom: 1px solid var(--border);
		text-align: left;
	}

	th {
		background: var(--surface-inset);
		font-weight: 600;
	}

	tr.qte-selected td {
		background: var(--accent-tint);
	}

	button {
		padding: 0.2rem 0.5rem;
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-xs);
		background: var(--surface);
		color: var(--text);
		font: inherit;
		font-size: 0.8rem;
		cursor: pointer;
		white-space: nowrap;
	}

	.qte-current {
		font-size: 0.8rem;
		color: var(--accent-ink);
		font-weight: 600;
	}
</style>
