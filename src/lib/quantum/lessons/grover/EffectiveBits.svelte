<!--
	What Grover's algorithm does to a key's strength, built to
	visuals/specs/m6-effective-bits.md: an n-bit key behaves like an n/2-bit
	key. Both AES rows sit on one 256-bit scale, the outline for the key's
	length and the navy fill for its strength against Grover, so AES-256's
	remaining 128 bits are visibly the same as AES-128's full length.
-->
<script lang="ts">
	import { effectiveBits } from '../../algorithms/grover';

	const rows = [
		{ name: 'AES-128', bits: 128, safe: true, note: 'approved by NIST; fine for most uses' },
		{ name: 'AES-256', bits: 256, safe: true, note: 'preferred for long-lived data' }
	];
	const pct = (bits: number) => `${(bits / 256) * 100}%`;
</script>

<div class="qte-bits">
	<p class="qte-bits-legend" aria-hidden="true">
		<span><i class="qte-key-length"></i>Key length</span>
		<span><i class="qte-key-effective"></i>Effective strength against Grover (n/2)</span>
	</p>
	<table>
		<caption class="visually-hidden">Key strength before and after Grover's algorithm</caption>
		<thead class="visually-hidden">
			<tr>
				<th scope="col">Key</th>
				<th scope="col">Length</th>
				<th scope="col">Effective strength</th>
			</tr>
		</thead>
		<tbody>
			{#each rows as row (row.name)}
				<tr class:qte-safe={row.safe}>
					<th scope="row">
						<span class="qte-bits-name">{row.name}</span>
						<span class="qte-bits-note">{row.note}</span>
					</th>
					<td class="qte-bits-bar-cell">
						<span class="qte-bits-bar" aria-hidden="true" style:width={pct(row.bits)}>
							<span style:width="{(effectiveBits(row.bits) / row.bits) * 100}%"></span>
						</span>
						<span class="visually-hidden">{row.bits} bits</span>
					</td>
					<td class="qte-bits-value mono">
						{row.bits} → <span class="qte-ink">{effectiveBits(row.bits)}</span> bits
					</td>
				</tr>
			{/each}
		</tbody>
	</table>
	<p class="qte-caveat">
		<strong>Grover does not parallelise cheaply.</strong>
		<span class="qte-caveat-long"
			>Splitting the search across many machines saves far less time than it costs, and the
			iterations must run one after another.</span
		><span class="qte-caveat-short">Splitting the search saves far less time than it costs.</span>
	</p>
</div>

<style>
	.qte-bits {
		container-type: inline-size;
		display: grid;
		gap: 12px;
	}

	.qte-bits-legend {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 20px;
		margin: 0;
		font-size: 12px;
		color: var(--muted);
	}

	.qte-bits-legend span {
		display: inline-flex;
		align-items: center;
		gap: 6px;
	}

	.qte-bits-legend i {
		display: inline-block;
		width: 14px;
		height: 10px;
		border-radius: 2px;
	}

	.qte-key-length {
		border: 1px solid var(--border-strong);
		background: var(--surface);
	}

	.qte-key-effective {
		background: var(--navy);
	}

	table {
		width: 100%;
		border-collapse: separate;
		border-spacing: 0 4px;
	}

	tr > * {
		height: 44px;
		padding: 4px 12px;
		text-align: left;
		vertical-align: middle;
	}

	tr.qte-safe > * {
		background: var(--accent-tint);
	}

	tr.qte-safe > :first-child {
		border-radius: 4px 0 0 4px;
	}

	tr.qte-safe > :last-child {
		border-radius: 0 4px 4px 0;
	}

	th {
		width: 11rem;
		min-width: 10rem;
		white-space: nowrap;
	}

	.qte-bits-name {
		display: block;
		font-size: 14px;
		font-weight: 600;
	}

	.qte-bits-note {
		display: block;
		font-size: 12px;
		font-weight: 400;
		color: var(--accent-ink);
	}

	.qte-bits-bar-cell {
		width: 100%;
	}

	.qte-bits-bar {
		display: block;
		height: 14px;
		background: var(--surface);
		border: 1px solid var(--border-strong);
		border-radius: 2px;
		overflow: hidden;
	}

	.qte-bits-bar span {
		display: block;
		height: 100%;
		background: var(--navy);
	}

	.qte-bits-value {
		white-space: nowrap;
		font-size: 12px;
		color: var(--muted);
	}

	.qte-ink {
		color: var(--text);
	}

	.qte-caveat {
		margin: 0;
		padding-top: 12px;
		border-top: 1px solid var(--border);
		font-size: 13px;
	}

	.qte-caveat-short {
		display: none;
	}

	/* Phone: name, value and note; the bars go, since the numbers carry the meaning. */
	@container (max-width: 420px) {
		.qte-bits-legend,
		.qte-bits-bar-cell {
			display: none;
		}

		tr {
			display: grid;
		}

		tr > * {
			height: auto;
			width: auto;
		}

		.qte-bits-value {
			font-size: 13px;
		}

		.qte-caveat-long {
			display: none;
		}

		.qte-caveat-short {
			display: inline;
		}
	}
</style>
