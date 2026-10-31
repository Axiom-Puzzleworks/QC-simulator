<!--
	Measurement histogram: navy bars for what the quantum state predicts, gold
	lines (with their counts) for what repeated measurement has produced. Navy
	and gold-bronze only. Built to the chart style sheet and, for module 5,
	visuals/specs/m5-histogram.md: a fixed axis so the bars keep their height
	between runs, and an optional success counter beside the chart.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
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
		/**
		 * Fix the axis top (for example 1/2), so bars keep their height between
		 * runs. It grows to 3/4 or 1 only if an observed share passes it.
		 */
		axisTop?: number;
		/** Which outcomes count as a success: adds the success counter. */
		successOf?: (outcome: number) => boolean;
		/** Controls at the foot of the counter, such as the Measure button. */
		action?: Snippet;
	};

	let { title, distribution, counts, bits, axisTop, successOf, action }: Props = $props();

	const WORDS = [
		'No',
		'One',
		'Two',
		'Three',
		'Four',
		'Five',
		'Six',
		'Seven',
		'Eight',
		'Nine',
		'Ten'
	];

	let n = $derived(distribution.length);
	// Tallies that do not match the distribution (for example, left over from a
	// different circuit for a moment) are ignored rather than drawn as NaN.
	let tallies = $derived(counts && counts.length === n ? counts : undefined);
	let shots = $derived(tallies ? Array.from(tallies).reduce((a, b) => a + b, 0) : 0);
	let observed = $derived(
		Array.from({ length: n }, (_, i) => (shots && tallies ? tallies[i] / shots : 0))
	);
	let highest = $derived(Math.max(1e-9, ...Array.from(distribution), ...observed));
	let top = $derived(
		axisTop === undefined
			? highest
			: highest <= axisTop + 1e-12
				? axisTop
				: ([0.75, 1].find((v) => v >= highest - 1e-12) ?? 1)
	);
	let ticks = $derived(
		axisTop === undefined ? probabilityTicks(top, false) : [...new Set([0, axisTop / 2, top])]
	);
	let bitsOf = (i: number): string => i.toString(2).padStart(bits, '0');
	let leader = $derived(topIndices(distribution, 1)[0] ?? 0);
	let possible = $derived(
		Array.from({ length: n }, (_, i) => i).filter((i) => distribution[i] > 1e-9)
	);

	/** 0, 4, 8 and 12 */
	function list(values: number[]): string {
		if (values.length <= 1) return values.join('');
		return `${values.slice(0, -1).join(', ')} and ${values.at(-1)}`;
	}

	function tip(i: number): Tip {
		const rows = [{ label: 'Predicted', value: probabilityTick(distribution[i]) }];
		if (shots) rows.push({ label: 'Observed', value: `${tallies![i]} of ${shots}` });
		return { title: `Outcome ${i} · ${bitsOf(i)}`, rows };
	}

	let summary = $derived.by(() => {
		if (shots) {
			const seen = Array.from({ length: n }, (_, i) => i).filter((i) => tallies![i] > 0);
			const same = seen.every((i) => tallies![i] === tallies![seen[0]]);
			const plural = shots === 1 ? '' : 's';
			if (same && seen.length > 1) {
				const c = tallies![seen[0]];
				return `After ${shots} measurement${plural}: ${list(seen)} seen ${c === 1 ? 'once' : `${c} times`} each.`;
			}
			return `After ${shots} measurement${plural}: ${topIndices(observed, 4)
				.map((i) => `${i} seen ${tallies![i]} time${tallies![i] === 1 ? '' : 's'}`)
				.join(', ')}.`;
		}
		const equal = possible.every(
			(i) => Math.abs(distribution[i] - distribution[possible[0]]) < 1e-9
		);
		if (equal && possible.length > 1 && possible.length <= 10) {
			return `${WORDS[possible.length]} outcomes are possible, each with probability ${probabilityTick(distribution[possible[0]])}: ${list(possible)}.`;
		}
		return `Predicted outcomes: ${topIndices(distribution, 6)
			.map((i) => `${i} (${percent(distribution[i])})`)
			.join(', ')}.`;
	});

	let successes = $derived(
		successOf && tallies
			? Array.from(tallies).reduce((sum, c, i) => sum + (successOf(i) ? c : 0), 0)
			: 0
	);
	let goodOutcomes = $derived(successOf ? possible.filter((i) => successOf(i)) : []);
	let badOutcomes = $derived(successOf ? possible.filter((i) => !successOf(i)) : []);
	let rate = $derived(shots ? `${Math.round((successes / shots) * 100)}%` : '–');
</script>

{#snippet counter()}
	{#if successOf}
		<div class="qte-counter">
			<div class="qte-counter-cell qte-counter-total">
				<span class="qte-counter-label"
					><span class="qte-wide">Measurements</span><span class="qte-narrow">Measured</span></span
				>
				<span class="qte-counter-big mono">{shots}</span>
			</div>
			{#if !shots}
				<p class="qte-counter-empty">
					No measurements yet. Each one gives {list(possible).replace(' and ', ' or ')}.
				</p>
			{/if}
			<div class="qte-counter-bar" aria-hidden="true">
				<span style:width="{shots ? (successes / shots) * 100 : 0}%"></span>
			</div>
			<div class="qte-counter-cell">
				<span class="qte-counter-row"
					><span>Successes</span><span class="mono">{shots ? successes : '–'}</span></span
				>
				<span class="qte-counter-note"
					>outcome{goodOutcomes.length === 1 ? '' : 's'} {list(goodOutcomes)}</span
				>
			</div>
			<div class="qte-counter-cell">
				<span class="qte-counter-row"
					><span>Failures</span><span class="mono">{shots ? shots - successes : '–'}</span></span
				>
				<span class="qte-counter-note"
					>outcome{badOutcomes.length === 1 ? '' : 's'} {list(badOutcomes)}</span
				>
			</div>
			<div class="qte-counter-cell">
				<span class="qte-counter-row"
					><span
						><span class="qte-wide">Success rate</span><span class="qte-narrow">Rate</span></span
					><span class="mono">{rate}</span></span
				>
			</div>
			{#if action}<div class="qte-counter-action">{@render action()}</div>{/if}
		</div>
	{:else if action}
		{@render action()}
	{/if}
{/snippet}

<ChartFigure {title} {summary} aside={successOf || action ? counter : undefined}>
	{#snippet legend()}
		<span class="qte-key"><i class="qte-key-predicted"></i>Predicted</span>
		{#if shots}<span class="qte-key"><i class="qte-key-observed"></i>Observed tally</span>{/if}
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
			observedLabel={shots ? (i) => String(tallies![i]) : undefined}
			{tip}
			start={leader}
		/>
	{/snippet}
	{#snippet table()}
		<table>
			<thead>
				<tr>
					<th scope="col">Outcome</th>
					<th scope="col">Binary</th>
					<th scope="col">Predicted</th>
					{#if shots}<th scope="col">Observed</th>{/if}
				</tr>
			</thead>
			<tbody>
				{#each Array.from({ length: n }, (_, i) => i).filter((i) => distribution[i] > 1e-9 || observed[i] > 0) as i (i)}
					<tr>
						<td>{i}</td>
						<td>{bitsOf(i)}</td>
						<td>{probabilityTick(distribution[i])}</td>
						{#if shots}<td>{tallies![i]} ({percent(observed[i])})</td>{/if}
					</tr>
				{/each}
			</tbody>
			{#if shots && successOf}
				<tfoot>
					<tr>
						<th scope="row" colspan="3">Total</th>
						<td>{shots}: {successes} successes, {shots - successes} failures</td>
					</tr>
				</tfoot>
			{/if}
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

	/* The success counter (m5-histogram): surface inset, 4 px corners. */
	.qte-counter {
		display: grid;
		gap: 10px;
		padding: 12px;
		background: var(--surface-inset);
		border-radius: 4px;
	}

	.qte-counter-cell {
		display: grid;
		gap: 2px;
	}

	.qte-counter-label {
		font-family: var(--font-mono);
		font-size: 10.5px;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--muted);
	}

	.qte-counter-big {
		font-size: 28px;
		line-height: 1.1;
		color: var(--text);
	}

	.qte-counter-empty {
		margin: 0;
		font-size: 13px;
		color: var(--muted);
	}

	.qte-counter-bar {
		height: 8px;
		background: var(--surface);
		border: 1px solid var(--border-strong);
		border-radius: 2px;
		overflow: hidden;
	}

	.qte-counter-bar span {
		display: block;
		height: 100%;
		background: var(--navy);
		transition: width 400ms cubic-bezier(0.33, 1, 0.68, 1);
	}

	@media (prefers-reduced-motion: reduce) {
		.qte-counter-bar span {
			transition: none;
		}
	}

	.qte-counter-row {
		display: flex;
		justify-content: space-between;
		font-size: 12px;
		color: var(--muted);
	}

	.qte-counter-row .mono {
		color: var(--text);
	}

	.qte-counter-note {
		font-size: 11px;
		color: var(--muted);
	}

	.qte-counter-action {
		display: grid;
		gap: 8px;
		margin-top: 6px;
	}

	.qte-narrow {
		display: none;
	}

	/* Phone: the counter becomes a row of four figures over the bar. */
	@media (max-width: 899px) {
		.qte-wide {
			display: none;
		}

		.qte-narrow {
			display: inline;
		}

		.qte-counter {
			grid-template-columns: repeat(4, minmax(0, 1fr));
			column-gap: 8px;
			align-items: start;
		}

		.qte-counter-cell,
		.qte-counter-row {
			gap: 2px;
		}

		.qte-counter-empty,
		.qte-counter-bar,
		.qte-counter-action {
			grid-column: 1 / -1;
		}

		.qte-counter-bar {
			order: 1;
		}

		.qte-counter-action {
			order: 2;
		}

		.qte-counter-label {
			font-family: var(--font-sans);
			font-size: 12px;
			letter-spacing: 0;
			text-transform: none;
		}

		.qte-counter-big {
			font-size: 16px;
			line-height: 20px;
		}

		.qte-counter-row {
			flex-direction: column;
		}

		.qte-counter-row .mono {
			font-size: 16px;
			line-height: 20px;
		}

		.qte-counter-note {
			display: none;
		}
	}

	tfoot th,
	tfoot td {
		font-weight: 600;
	}
</style>
