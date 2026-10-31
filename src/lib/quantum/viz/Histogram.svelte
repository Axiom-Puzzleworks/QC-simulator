<!--
	Measurement histogram: navy bars for what the quantum state predicts, gold
	lines for what repeated measurement has actually produced. Navy and
	gold-bronze only: this chart shows outcomes, not phase. Built to the chart
	style sheet (visuals/specs/chart-style-sheet.md).
-->
<script lang="ts">
	import BandPlot, { type Tip } from './BandPlot.svelte';
	import ChartFigure from './ChartFigure.svelte';
	import { probabilityTick, probabilityTicks, percent, topIndices } from './format';

	type Props = {
		title: string;
		/** Predicted probability of each outcome. */
		distribution: ArrayLike<number>;
		/** Observed tallies, if any measurements have been made. */
		counts?: ArrayLike<number>;
		/** Bits per outcome, for labels. */
		bits: number;
		/** Add the "Phase x/2^bits" column (Shor's counting register). */
		phaseColumn?: boolean;
	};

	let { title, distribution, counts, bits, phaseColumn = false }: Props = $props();

	let n = $derived(distribution.length);
	// Tallies that do not match the distribution (for example, left over from a
	// different circuit for a moment) are ignored rather than drawn as NaN.
	let tallies = $derived(counts && counts.length === n ? counts : undefined);
	let shots = $derived(tallies ? Array.from(tallies).reduce((a, b) => a + b, 0) : 0);
	let observed = $derived(
		Array.from({ length: n }, (_, i) => (shots && tallies ? tallies[i] / shots : 0))
	);
	let top = $derived(Math.max(1e-9, ...Array.from(distribution), ...observed));
	let ticks = $derived(probabilityTicks(top, false));
	let bitsOf = (i: number): string => i.toString(2).padStart(bits, '0');
	let leader = $derived(topIndices(distribution, 1)[0] ?? 0);

	function tip(i: number): Tip {
		const rows = [
			{ label: 'Binary', value: bitsOf(i) },
			{ label: 'Probability', value: probabilityTick(distribution[i]) }
		];
		if (shots) rows.push({ label: 'Observed', value: `${tallies![i]} of ${shots}` });
		return { title: `Outcome ${i}`, rows };
	}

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
	{#snippet legend()}
		<span class="qte-key"><i class="qte-key-predicted"></i>Predicted</span>
		{#if shots}<span class="qte-key"
				><i class="qte-key-observed"></i>Observed, {shots} measurement{shots === 1 ? '' : 's'}</span
			>{/if}
	{/snippet}
	{#snippet chart()}
		<BandPlot
			name={title}
			{n}
			values={distribution}
			{top}
			{ticks}
			tickLabel={(t) => probabilityTick(t)}
			fill={() => 'var(--navy)'}
			possible={(i) => distribution[i] > 1e-9}
			label={(i) => String(i)}
			binary={bitsOf}
			observed={shots ? observed : undefined}
			{tip}
			start={leader}
		/>
	{/snippet}
	{#snippet table()}
		<table>
			<thead>
				<tr>
					<th scope="col">Measured</th>
					<th scope="col">Binary</th>
					<th scope="col">Probability</th>
					{#if phaseColumn}<th scope="col">Phase x/{2 ** bits}</th>{/if}
					{#if shots}<th scope="col">Observed</th>{/if}
				</tr>
			</thead>
			<tbody>
				{#each Array.from({ length: n }, (_, i) => i).filter((i) => distribution[i] > 1e-9 || observed[i] > 0) as i (i)}
					<tr>
						<td>{i}</td>
						<td>{bitsOf(i)}</td>
						<td>{probabilityTick(distribution[i])}</td>
						{#if phaseColumn}<td>{i / 2 ** bits}</td>{/if}
						{#if shots}<td>{tallies![i]}</td>{/if}
					</tr>
				{/each}
			</tbody>
		</table>
	{/snippet}
</ChartFigure>

<style>
	.qte-key {
		display: inline-flex;
		align-items: center;
		gap: 6px;
	}

	.qte-key i {
		display: inline-block;
	}

	.qte-key-predicted {
		width: 10px;
		height: 10px;
		border-radius: 2px;
		background: var(--navy);
	}

	.qte-key-observed {
		width: 14px;
		height: 3px;
		background: var(--accent);
	}
</style>
