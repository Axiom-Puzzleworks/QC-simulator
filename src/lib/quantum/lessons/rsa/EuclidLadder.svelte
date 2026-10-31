<!--
	How the private exponent d is found: the extended Euclidean algorithm, one
	division per rung, then the rungs read back as e x d - phi x k = 1.
-->
<script lang="ts">
	import { extendedGcd } from '../../algorithms/number-theory';

	type Props = { e: number; phi: number };
	let { e, phi }: Props = $props();

	let result = $derived(extendedGcd(e, phi));
	let d = $derived(((result.x % phi) + phi) % phi);
</script>

<div class="qte-ladder-wrap">
	<table class="qte-euclid">
		<caption>Finding d: divide, keep the remainder, repeat until it is 0</caption>
		<thead>
			<tr>
				<th scope="col">Step</th>
				<th scope="col">Division</th>
				<th scope="col">Quotient</th>
				<th scope="col">Remainder</th>
			</tr>
		</thead>
		<tbody>
			{#each result.steps as step, i (i)}
				<tr>
					<td class="mono">{i + 1}</td>
					<td class="mono">{step.a} ÷ {step.b}</td>
					<td class="mono">{step.quotient}</td>
					<td class="mono">{step.remainder}</td>
				</tr>
			{/each}
		</tbody>
	</table>
	<p>
		Working back up the ladder gives
		<span class="mono"
			>{e} × {result.x} {result.y < 0 ? '−' : '+'} {phi} × {Math.abs(result.y)} = 1</span
		>, so <strong class="mono">d = {d}</strong>: check
		<span class="mono">{e} × {d} = {e * d} = {Math.floor((e * d) / phi)} × {phi} + 1</span>.
	</p>
</div>

<style>
	.qte-ladder-wrap {
		display: grid;
		gap: 0.6rem;
	}

	table {
		border-collapse: collapse;
		font-size: 0.9rem;
	}

	caption {
		text-align: left;
		font-weight: 600;
		padding-bottom: 0.3rem;
	}

	th,
	td {
		padding: 0.3rem 0.8rem;
		border-bottom: 1px solid var(--border);
		text-align: left;
	}

	thead th {
		background: var(--surface-inset);
	}
</style>
