<!--
	"Run it 100 times": the whole algorithm, start to finish, a hundred times in
	the Web Worker, under both of the specification's acceptance rules. Shows
	that Shor's algorithm is probabilistic and that failure is cheap to retry.
-->
<script lang="ts">
	import { randomSeed } from '../../core/measure';
	import { successProbability } from '../../algorithms/shor';
	import type { ShorBatchResult } from '../../worker/engine';
	import type { ShorSession } from '../../worker/session.svelte';
	import { percent } from '../../viz/format';

	type Props = { session: ShorSession; runs?: number };
	let { session, runs = 100 }: Props = $props();

	let running = $state(false);
	let done = $state(0);
	let withMultiples: ShorBatchResult | undefined = $state();
	let withoutMultiples: ShorBatchResult | undefined = $state();

	let expected = $derived({
		with: successProbability(session.finalDistribution, session.params),
		without: successProbability(session.finalDistribution, session.params, {
			allowMultiples: false
		})
	});

	async function run(): Promise<void> {
		running = true;
		done = 0;
		withMultiples = undefined;
		withoutMultiples = undefined;
		// The same seed for both rules: the same measurements, judged two ways.
		const seed = randomSeed();
		withMultiples = await session.batch(runs, seed, { allowMultiples: true }, (n) => (done = n));
		withoutMultiples = await session.batch(runs, seed, { allowMultiples: false });
		running = false;
	}

	$effect(() => {
		void session;
		withMultiples = undefined;
		withoutMultiples = undefined;
	});

	const failureNames: Record<string, string> = {
		'zero-phase': 'measured 0',
		'no-period': 'no period found',
		'odd-order': 'odd period',
		'trivial-root': 'trivial factors'
	};

	function failures(result: ShorBatchResult): string {
		const parts = Object.entries(result.failures)
			.filter(([, n]) => n > 0)
			.map(([k, n]) => `${n} ${failureNames[k]}`);
		return parts.length ? parts.join(', ') : 'none';
	}
</script>

<div class="qte-batch">
	<button class="button" type="button" disabled={running} onclick={run}>
		{running ? `Running… ${done} of ${runs}` : `Run it ${runs} times`}
	</button>
	{#if running}
		<progress max={runs} value={done} aria-label="Runs completed">{done} of {runs}</progress>
	{/if}
	<div aria-live="polite">
		{#if withMultiples && withoutMultiples}
			<table>
				<thead>
					<tr>
						<th scope="col">Rule</th>
						<th scope="col">Succeeded</th>
						<th scope="col">Expected</th>
						<th scope="col">Failures</th>
					</tr>
				</thead>
				<tbody>
					<tr>
						<td>Also try multiples of the period</td>
						<td class="mono">{withMultiples.successes} of {runs}</td>
						<td class="mono">{percent(expected.with)}</td>
						<td>{failures(withMultiples)}</td>
					</tr>
					<tr>
						<td>Use the fraction as it comes</td>
						<td class="mono">{withoutMultiples.successes} of {runs}</td>
						<td class="mono">{percent(expected.without)}</td>
						<td>{failures(withoutMultiples)}</td>
					</tr>
				</tbody>
			</table>
			<p class="qte-batch-note">
				Every failure costs one more run of the circuit. Even at a 50% success rate, a few runs are
				almost certain to break the key.
			</p>
		{/if}
	</div>
</div>

<style>
	.qte-batch {
		display: grid;
		gap: 0.7rem;
		justify-items: start;
	}

	progress {
		width: min(100%, 24rem);
		accent-color: var(--navy);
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
	}

	.qte-batch-note {
		color: var(--muted);
		font-size: 0.9rem;
	}
</style>
