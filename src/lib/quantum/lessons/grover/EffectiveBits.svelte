<!--
	What Grover's algorithm does to a key's strength: an n-bit key needs about
	2^(n-1) classical guesses but only about 2^(n/2) quantum iterations, so it
	behaves like an n/2-bit key. Shown for the toy key in use, then for AES.
	Every figure here is arithmetic, not an estimate of real hardware.
-->
<script lang="ts">
	import { effectiveBits, optimalIterations } from '../../algorithms/grover';

	type Props = { keyBits: number };
	let { keyBits }: Props = $props();

	const rows = $derived([
		{ name: `This toy key (${keyBits} bits)`, bits: keyBits },
		{ name: 'AES-128', bits: 128 },
		{ name: 'AES-256', bits: 256 }
	]);

	const fmt = (bits: number): string =>
		bits <= 20 ? (2 ** bits).toLocaleString('en-GB') : `2^${bits}`;
	let toyIterations = $derived(optimalIterations(2 ** keyBits));
</script>

<div class="qte-bits">
	<table>
		<caption class="visually-hidden">Key strength before and after Grover's algorithm</caption>
		<thead>
			<tr>
				<th scope="col">Key</th>
				<th scope="col">Classical guesses, on average</th>
				<th scope="col">Grover iterations</th>
				<th scope="col">Effective strength</th>
			</tr>
		</thead>
		<tbody>
			{#each rows as row (row.name)}
				<tr>
					<th scope="row">{row.name}</th>
					<td class="mono">{fmt(row.bits - 1)}</td>
					<td class="mono"
						>{row.bits === keyBits && row.name.startsWith('This')
							? toyIterations.toLocaleString('en-GB')
							: `about ${fmt(effectiveBits(row.bits))}`}</td
					>
					<td>
						<span class="qte-gauge" aria-hidden="true">
							<span class="qte-gauge-full" style:width="{Math.min(100, (row.bits / 256) * 100)}%"
							></span>
							<span
								class="qte-gauge-half"
								style:width="{Math.min(100, (effectiveBits(row.bits) / 256) * 100)}%"
							></span>
						</span>
						<span class="mono">{row.bits} → {effectiveBits(row.bits)} bits</span>
					</td>
				</tr>
			{/each}
		</tbody>
	</table>

	<ul class="qte-caveats">
		<li>
			<strong>AES-256 stays safe.</strong> Halving 256 bits leaves 128, the strength AES-128 has today
			against ordinary computers.
		</li>
		<li>
			<strong>Grover does not split well across machines.</strong> Sharing the search between 1,000 quantum
			computers makes each run only about √1,000 ≈ 32 times shorter, not 1,000 times.
		</li>
		<li>
			<strong>The iterations run one after another.</strong> At an assumed billion iterations a second,
			purely for illustration, 2^64 iterations would take about 585 years.
		</li>
	</ul>
</div>

<style>
	.qte-bits {
		display: grid;
		gap: 0.75rem;
		overflow-x: auto;
	}

	table {
		border-collapse: collapse;
		font-size: 0.9rem;
	}

	th,
	td {
		padding: 0.4rem 0.7rem;
		border-bottom: 1px solid var(--border);
		text-align: left;
		vertical-align: middle;
	}

	thead th {
		background: var(--surface-inset);
	}

	.qte-gauge {
		position: relative;
		display: inline-block;
		width: 8rem;
		height: 0.6rem;
		margin-right: 0.5rem;
		background: var(--surface-inset);
		border-radius: 2px;
		vertical-align: middle;
	}

	.qte-gauge-full,
	.qte-gauge-half {
		position: absolute;
		left: 0;
		top: 0;
		bottom: 0;
		border-radius: 2px;
	}

	.qte-gauge-full {
		background: var(--border-strong);
	}

	.qte-gauge-half {
		background: var(--navy);
	}

	.qte-caveats {
		display: grid;
		gap: 0.4rem;
		margin: 0;
		padding-left: 1.2rem;
		max-width: var(--content-narrow);
	}
</style>
