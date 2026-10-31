<!--
	Measurement histogram: navy bars for what the quantum state predicts, gold
	markers for what repeated measurement has actually produced. Navy and
	gold-bronze only: this chart shows outcomes, not phase.
-->
<script lang="ts">
	import ChartFigure from './ChartFigure.svelte';
	import { ket, percent, topIndices } from './format';

	type Props = {
		title: string;
		/** Predicted probability of each outcome. */
		distribution: ArrayLike<number>;
		/** Observed tallies, if any measurements have been made. */
		counts?: ArrayLike<number>;
		/** Bits per outcome, for labels. */
		bits: number;
	};

	let { title, distribution, counts, bits }: Props = $props();

	const W = 640;
	const H = 220;
	const TOP = 18;
	const BASE = 178;

	let n = $derived(distribution.length);
	// Tallies that do not match the distribution (for example, left over from a
	// different circuit for a moment) are ignored rather than drawn as NaN.
	let tallies = $derived(counts && counts.length === n ? counts : undefined);
	let shots = $derived(tallies ? Array.from(tallies).reduce((a, b) => a + b, 0) : 0);
	let observed = $derived(
		Array.from({ length: n }, (_, i) => (shots && tallies ? tallies[i] / shots : 0))
	);
	let top = $derived(Math.max(1e-9, ...Array.from(distribution), ...observed));
	let slot = $derived(W / Math.max(1, n));
	let y = (p: number): number => BASE - (p / top) * (BASE - TOP);

	let summary = $derived.by(() => {
		const peaks = topIndices(distribution, 6)
			.map((i) => `${i} (${percent(distribution[i])})`)
			.join(', ');
		const tally = shots
			? ` After ${shots} measurement${shots === 1 ? '' : 's'}: ${topIndices(observed, 4)
					.map((i) => `${i} seen ${tallies![i]} times`)
					.join(', ')}.`
			: ' No measurements yet.';
		return `Predicted outcomes: ${peaks || 'none'}.${tally}`;
	});
</script>

<ChartFigure {title} {summary}>
	{#snippet chart()}
		<svg class="qte-histogram" viewBox="0 0 {W} {H}" role="img" aria-label={summary}>
			<text class="qte-axis" x="0" y="11">{percent(top)}</text>
			<line class="qte-grid" x1="0" x2={W} y1={TOP} y2={TOP} />
			{#each Array.from({ length: n }, (_, i) => i) as i (i)}
				<rect
					class="qte-predicted"
					x={i * slot + slot * 0.18}
					y={y(distribution[i])}
					width={slot * 0.64}
					height={BASE - y(distribution[i])}
				>
					<title>{i} {ket(i, bits)}: predicted {percent(distribution[i])}</title>
				</rect>
				{#if shots && observed[i] > 0}
					<line
						class="qte-observed"
						x1={i * slot + slot * 0.08}
						x2={i * slot + slot * 0.92}
						y1={y(observed[i])}
						y2={y(observed[i])}
					>
						<title>{i}: observed {tallies![i]} of {shots}</title>
					</line>
				{/if}
				{#if n <= 32}
					<text class="qte-tick" x={i * slot + slot / 2} y={BASE + 14} text-anchor="middle"
						>{i}</text
					>
					{#if n <= 16}
						<text
							class="qte-tick qte-bits"
							x={i * slot + slot / 2}
							y={BASE + 28}
							text-anchor="middle">{i.toString(2).padStart(bits, '0')}</text
						>
					{/if}
				{/if}
			{/each}
			<line class="qte-base" x1="0" x2={W} y1={BASE} y2={BASE} />
		</svg>
	{/snippet}
	{#snippet footer()}
		<p class="qte-legend">
			<span class="qte-key qte-key-predicted"></span> Predicted
			{#if shots}<span class="qte-key qte-key-observed"></span> Observed, {shots} measurements{/if}
		</p>
	{/snippet}
	{#snippet table()}
		<table>
			<thead>
				<tr>
					<th scope="col">Outcome</th>
					<th scope="col">Bits</th>
					<th scope="col">Predicted</th>
					{#if shots}<th scope="col">Observed</th>{/if}
				</tr>
			</thead>
			<tbody>
				{#each Array.from({ length: n }, (_, i) => i).filter((i) => distribution[i] > 1e-9 || observed[i] > 0) as i (i)}
					<tr>
						<td>{i}</td>
						<td>{i.toString(2).padStart(bits, '0')}</td>
						<td>{percent(distribution[i])}</td>
						{#if shots}<td>{tallies![i]}</td>{/if}
					</tr>
				{/each}
			</tbody>
		</table>
	{/snippet}
</ChartFigure>

<style>
	.qte-histogram {
		display: block;
		width: 100%;
		height: auto;
	}

	.qte-predicted {
		fill: var(--navy);
	}

	.qte-observed {
		stroke: var(--accent);
		stroke-width: 3;
	}

	.qte-axis,
	.qte-tick {
		font-family: var(--font-mono);
		font-size: 10px;
		fill: var(--muted);
	}

	.qte-bits {
		font-size: 8px;
	}

	.qte-grid {
		stroke: var(--border);
		stroke-dasharray: 3 3;
	}

	.qte-base {
		stroke: var(--border-strong);
	}

	.qte-legend {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.4rem 0.6rem;
		color: var(--muted);
		font-size: 0.8rem;
	}

	.qte-key {
		display: inline-block;
		width: 0.9rem;
		height: 0.6rem;
	}

	.qte-key-predicted {
		background: var(--navy);
	}

	.qte-key-observed {
		height: 3px;
		background: var(--accent);
	}
</style>
