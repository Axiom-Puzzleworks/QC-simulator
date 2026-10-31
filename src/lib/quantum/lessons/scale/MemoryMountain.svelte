<!--
	The scale wall (LO8): memory needed to simulate Shor's algorithm, on a log
	scale, against the specification's scaling table. RSA-512 and RSA-2048 run
	off the top of any chart that can also show a laptop, so they are drawn as
	bars that break through the frame, labelled with their true size.
-->
<script lang="ts">
	import ChartFigure from '../../viz/ChartFigure.svelte';
	import { SCALE_ROWS, formatBytes, log10StateBytes, qubitsForMemory } from '../logic';

	const W = 720;
	const H = 340;
	const TOP = 20;
	const BOTTOM = 290;
	const LEFT = 70;
	const YMAX = 100; // log10 bytes shown on the axis
	const y = (log10: number) => BOTTOM - (Math.min(log10, YMAX) / YMAX) * (BOTTOM - TOP);
	const slot = (W - LEFT - 20) / SCALE_ROWS.length;
	const bx = (i: number) => LEFT + i * slot + slot * 0.2;
	const bw = slot * 0.6;

	const LAPTOP_BYTES = 16 * 1024 ** 3;
	const laptopQubits = qubitsForMemory(LAPTOP_BYTES);
	const horizons = [
		{ label: '16 GB laptop', log10: Math.log10(LAPTOP_BYTES), x: LEFT + 76 },
		{ label: 'One byte per atom in the observable universe', log10: 80, x: LEFT + 6 }
	];
	const ticks = [0, 20, 40, 60, 80, 100];

	const summary = `Memory doubles with every qubit. N = 15 needs 4 KB; RSA-2048 needs a number of bytes ${(Math.floor(SCALE_ROWS[4].log10Bytes) + 1).toLocaleString('en-GB')} digits long, beyond one byte for every atom in the observable universe.`;
</script>

<ChartFigure title="The memory mountain" {summary}>
	{#snippet chart()}
		<svg viewBox="0 0 {W} {H}" role="img" aria-label={summary}>
			{#each ticks as t (t)}
				<line class="qte-grid" x1={LEFT} x2={W - 20} y1={y(t)} y2={y(t)} />
				<text class="qte-axis-label" x={LEFT - 8} y={y(t) + 4} text-anchor="end"
					>10<tspan class="qte-exp" dy="-5">{t}</tspan></text
				>
			{/each}
			<text
				class="qte-axis-label"
				x="14"
				y={TOP + 120}
				transform="rotate(-90 14 {TOP + 120})"
				text-anchor="middle">bytes of memory (log scale)</text
			>

			{#each horizons as h (h.label)}
				<line class="qte-horizon" x1={LEFT} x2={W - 20} y1={y(h.log10)} y2={y(h.log10)} />
				<text class="qte-horizon-label" x={h.x} y={y(h.log10) - 5}>{h.label}</text>
			{/each}

			{#each SCALE_ROWS as row, i (row.label)}
				{@const top = y(row.log10Bytes)}
				{@const off = row.log10Bytes > YMAX}
				<rect
					class="qte-bar"
					class:qte-off={off}
					x={bx(i)}
					y={top}
					width={bw}
					height={BOTTOM - top}
				/>
				{#if off}
					<!-- A jagged cap: the bar continues far above the frame. -->
					<path
						class="qte-break"
						d="M {bx(i)} {TOP + 8} l {bw / 4} -8 l {bw / 4} 8 l {bw / 4} -8 l {bw / 4} 8"
					/>
				{/if}
				<text
					class="qte-value"
					class:qte-on-bar={off}
					visibility={i === 0 ? 'hidden' : undefined}
					x={bx(i) + bw / 2}
					y={off ? TOP + 30 : top - 12}
					text-anchor="middle"
					>{#if off}10<tspan class="qte-exp" dy="-5">{Math.round(row.log10Bytes)}</tspan><tspan
							x={bx(i) + bw / 2}
							dy="19">bytes</tspan
						>{:else}{formatBytes(row.log10Bytes)}{/if}</text
				>
				<text class="qte-row-label" x={bx(i) + bw / 2} y={BOTTOM + 18} text-anchor="middle"
					>{row.label}</text
				>
				<text class="qte-axis-label" x={bx(i) + bw / 2} y={BOTTOM + 34} text-anchor="middle"
					>{row.qubits.toLocaleString('en-GB')} qubits</text
				>
			{/each}

			<!-- You are here: this explorer simulates N = 15 on 8 qubits. -->
			<g class="qte-here">
				<line
					x1={bx(0) + bw / 2}
					x2={bx(0) + bw / 2}
					y1={y(SCALE_ROWS[0].log10Bytes) - 6}
					y2={y(34)}
				/>
				<circle cx={bx(0) + bw / 2} cy={y(SCALE_ROWS[0].log10Bytes)} r="6" />
				<text x={bx(0) + bw / 2} y={y(34) - 6} text-anchor="middle"
					>You are here: {formatBytes(SCALE_ROWS[0].log10Bytes)}</text
				>
				<text class="qte-here-note" x={bx(0) + bw / 2} y={y(34) - 22} text-anchor="middle"
					>this explorer</text
				>
			</g>
		</svg>
	{/snippet}
	{#snippet footer()}
		<p class="qte-tbc">
			Horizon lines for the largest supercomputer and for the atoms in the Earth: to be confirmed
			(TBC) with cited figures.
		</p>
	{/snippet}
	{#snippet table()}
		<table>
			<thead>
				<tr>
					<th scope="col">Modulus</th>
					<th scope="col">Qubits</th>
					<th scope="col">Amplitudes</th>
					<th scope="col">Memory</th>
				</tr>
			</thead>
			<tbody>
				{#each SCALE_ROWS as row (row.label)}
					<tr>
						<th scope="row">{row.label}</th>
						<td class="mono">{row.qubits.toLocaleString('en-GB')}</td>
						<td class="mono"
							>{row.qubits <= 24
								? (2 ** row.qubits).toLocaleString('en-GB')
								: `2^${row.qubits}`}</td
						>
						<td class="mono">{formatBytes(row.log10Bytes)}</td>
					</tr>
				{/each}
				<tr>
					<th scope="row">A 16 GB laptop</th>
					<td class="mono">{laptopQubits}</td>
					<td class="mono">{(2 ** laptopQubits).toLocaleString('en-GB')}</td>
					<td class="mono">{formatBytes(log10StateBytes(laptopQubits))}</td>
				</tr>
			</tbody>
		</table>
		<p class="qte-tbc">Memory uses binary units (1 KB = 1,024 bytes) at 16 bytes per amplitude.</p>
	{/snippet}
</ChartFigure>

<style>
	svg {
		display: block;
		width: 100%;
		height: auto;
	}

	.qte-grid {
		stroke: var(--border);
	}

	.qte-axis-label {
		font-family: var(--font-mono);
		font-size: 10px;
		fill: var(--muted);
	}

	.qte-bar {
		fill: var(--navy);
	}

	.qte-bar.qte-off {
		fill: var(--accent-ink);
	}

	.qte-break {
		fill: none;
		stroke: var(--surface);
		stroke-width: 3;
	}

	.qte-value {
		font-family: var(--font-mono);
		font-size: 11px;
		font-weight: 700;
		fill: var(--text);
	}

	.qte-value:not(.qte-on-bar) {
		paint-order: stroke;
		stroke: var(--surface);
		stroke-width: 4px;
	}

	.qte-value.qte-on-bar {
		fill: var(--surface);
	}

	.qte-row-label {
		font-family: var(--font-sans);
		font-size: 12px;
		fill: var(--text);
	}

	.qte-horizon {
		stroke: var(--text);
		stroke-dasharray: 5 4;
	}

	.qte-horizon-label {
		font-family: var(--font-sans);
		font-size: 11px;
		fill: var(--text);
		paint-order: stroke;
		stroke: var(--surface);
		stroke-width: 3px;
	}

	.qte-exp {
		font-size: 0.75em;
	}

	.qte-here line {
		stroke: var(--text);
	}

	.qte-here text.qte-here-note {
		font-weight: 400;
		fill: var(--muted);
	}

	.qte-here circle {
		fill: var(--accent);
		stroke: var(--text);
	}

	.qte-here text {
		font-family: var(--font-sans);
		font-size: 12px;
		font-weight: 700;
		fill: var(--text);
	}

	.qte-tbc {
		color: var(--muted);
		font-size: 0.85rem;
	}

	table {
		border-collapse: collapse;
		font-size: 0.9rem;
	}

	th,
	td {
		padding: 0.3rem 0.8rem;
		border-bottom: 1px solid var(--border);
		text-align: left;
	}
</style>
