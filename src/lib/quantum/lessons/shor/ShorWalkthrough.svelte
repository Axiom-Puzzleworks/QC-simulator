<!--
	Module 5's centrepiece: Shor's algorithm on a real (simulated) 8-qubit
	register, stage by stage, ending with the toy RSA private key recovered and a
	message decrypted. DESIGN.md section 4, module 5.

	Prerendering shows stage 1 with the real state. In the browser the circuit
	runs in a Web Worker. A failed run is shown as failed, with a retry, never
	quietly replaced by a good one (DESIGN.md section 3.3).
-->
<script lang="ts">
	import { encrypt, createKey } from '../../algorithms/rsa-toy';
	import { SHOR_PRESETS, postProcess, type ShorParameters } from '../../algorithms/shor';
	import { randomSeed } from '../../core/measure';
	import CircuitDiagram from '../../viz/CircuitDiagram.svelte';
	import Histogram from '../../viz/Histogram.svelte';
	import PhaseWheel from '../../viz/PhaseWheel.svelte';
	import StateGrid from '../../viz/StateGrid.svelte';
	import { ShorSession } from '../../worker/session.svelte';
	import BatchRunner from './BatchRunner.svelte';
	import ContinuedFractionLadder from './ContinuedFractionLadder.svelte';
	import FactorPanel from './FactorPanel.svelte';
	import KeyPanel from './KeyPanel.svelte';
	import OrderTable from './OrderTable.svelte';
	import PeriodCases from './PeriodCases.svelte';
	import StageStrip from './StageStrip.svelte';
	import { LAST_QUANTUM_STAGE, STAGE_TITLES, narrate } from './narration';

	type Preset = 'rsa15' | 'rsa21';

	/** The toy keys: the specification's for N = 15, and a second one for N = 21. */
	const KEYS = {
		rsa15: { key: createKey(3, 5, 3), message: 7 },
		rsa21: { key: createKey(3, 7, 5), message: 4 }
	} as const;

	let preset: Preset = $state('rsa15');
	let base = $state(7);

	let params: ShorParameters = $derived(
		preset === 'rsa15' ? { ...SHOR_PRESETS.rsa15, a: base } : SHOR_PRESETS.rsa21
	);
	let session = $derived(
		// Open on the state after setup (frame 1), which is what stage 1 describes.
		new ShorSession(params, { mode: preset === 'rsa15' ? 'ops' : 'stages', start: 1 })
	);
	let toy = $derived(KEYS[preset]);
	let ciphertext = $derived(encrypt(toy.message, toy.key));

	let stage = $state(0);
	let measured: number | undefined = $state();
	let tally: Uint32Array | undefined = $state();
	/** How many measurements have completed, exposed for tests as data-measurements. */
	let measurements = $state(0);
	let measuring = $state(false);
	let outcome = $derived(measured === undefined ? undefined : postProcess(measured, params));
	/** Whether each counting value leads to the key, for the success counter. */
	let successes = $derived(
		Array.from({ length: 2 ** params.t }, (_, x) => postProcess(x, params).success)
	);
	/** The case whose worked steps are shown under the cases panel; this run's by default. */
	let chosenCase: number | undefined = $state();
	let shownCase = $derived(chosenCase ?? measured);
	let shownOutcome = $derived(
		shownCase === undefined
			? undefined
			: shownCase === measured
				? outcome
				: postProcess(shownCase, params)
	);

	// Run the simulation in a Web Worker once the page is live.
	$effect(() => {
		const current = session;
		stage = 0;
		measured = undefined;
		tally = undefined;
		measurements = 0;
		chosenCase = undefined;
		current.connect();
		return () => current.destroy();
	});

	/** End of each quantum stage, as an operation index for the playhead. */
	let stageEnds = $derived(
		['setup', 'superposition', 'modexp', 'iqft'].map((id) =>
			session.circuit.ops.findLastIndex((o) => o.stage === id)
		)
	);

	function go(next: number): void {
		stage = next;
		if (next <= LAST_QUANTUM_STAGE) session.seekAfterOp(stageEnds[next]);
		else session.seek(session.frames.length - 1);
	}

	// The quantum stages and Measure are always open. Each later stage opens
	// only once the previous one has produced what it needs.
	let reachable = $derived(
		outcome?.success ? 7 : outcome?.order !== undefined ? 6 : measured !== undefined ? 5 : 4
	);

	let canAdvance = $derived(
		stage < LAST_QUANTUM_STAGE + 1 ||
			(stage === 4 && measured !== undefined) ||
			(stage === 5 && outcome?.order !== undefined) ||
			(stage === 6 && outcome?.success === true)
	);

	async function measure(): Promise<void> {
		measuring = true;
		const counts = await session.sample(1, randomSeed());
		const x = counts.findIndex((c) => c > 0);
		const next = new Uint32Array(counts.length);
		for (let i = 0; i < counts.length; i++) next[i] = (tally?.[i] ?? 0) + counts[i];
		tally = next;
		measured = x;
		chosenCase = undefined;
		measurements += 1;
		measuring = false;
	}

	async function measureAgain(): Promise<void> {
		await measure();
		stage = 5;
	}

	function chooseBase(a: number): void {
		base = a;
	}
</script>

<section class="qte-walkthrough" aria-labelledby="qte-walkthrough-title">
	<div class="qte-walkthrough-head">
		<h2 id="qte-walkthrough-title">Run Shor's algorithm</h2>
		<p class="mono qte-params" data-backend={session.backend}>
			N = {params.N} · a = {params.a} · {session.circuit.qubits} qubits ·
			{session.backend === 'worker' ? 'running in your browser' : 'ready'}
		</p>
	</div>

	<StageStrip
		stages={STAGE_TITLES}
		current={stage}
		{reachable}
		lastQuantum={LAST_QUANTUM_STAGE + 1}
		onselect={go}
	/>

	<div class="qte-narration" aria-live="polite">
		<p>{narrate(stage, params, session.finalDistribution)}</p>
	</div>

	{#if stage <= LAST_QUANTUM_STAGE}
		<CircuitDiagram
			title="The circuit"
			circuit={session.circuit}
			afterOp={session.afterOp}
			onseek={(p) => session.seekAfterOp(p)}
			measure={Array.from(
				{ length: session.circuit.counting.size },
				(_, q) => session.circuit.counting.offset + q
			)}
		/>
		<div class="qte-grid-row">
			<StateGrid
				title="Both registers"
				probabilities={session.frame.probabilities}
				phases={session.frame.phases}
				countingBits={session.circuit.counting.size}
				targetBits={session.circuit.target.size}
			/>
			<PhaseWheel />
		</div>
	{:else if stage === 4}
		<Histogram
			title="What a measurement can give"
			distribution={session.finalDistribution}
			counts={tally}
			bits={session.circuit.counting.size}
			axisTop={preset === 'rsa15' ? 0.5 : undefined}
			successOf={(x) => successes[x]}
		>
			{#snippet action()}
				<div class="qte-measure" data-measurements={measurements}>
					<button class="button" type="button" disabled={measuring} onclick={measure}>
						{measured === undefined ? 'Measure' : 'Measure again'}
					</button>
				</div>
			{/snippet}
		</Histogram>
		{#if measured !== undefined}
			<p class="qte-measured" role="status">
				You measured <span class="mono">{measured}</span>, which is
				<span class="mono">{outcome?.bits}</span> in binary.
			</p>
		{/if}
	{:else if outcome && stage === 5}
		<div class="panel">
			<PeriodCases
				{params}
				distribution={session.finalDistribution}
				{measured}
				selected={chosenCase}
				onselect={(v) => (chosenCase = v)}
			/>
		</div>
		<div class="panel">
			<h3 class="qte-worked">
				{shownCase === measured
					? `Worked steps for this run: ${measured}`
					: `Worked steps if the measurement had been ${shownCase}`}
			</h3>
			{#if shownOutcome}<ContinuedFractionLadder outcome={shownOutcome} {params} />{/if}
			{#if outcome.order === undefined}
				<button class="button qte-retry" type="button" disabled={measuring} onclick={measureAgain}
					>Run the circuit again</button
				>
			{/if}
		</div>
	{:else if outcome && stage === 6}
		<div class="panel">
			<FactorPanel {outcome} {params} />
			{#if !outcome.success && preset === 'rsa15'}
				<p class="qte-hint">Try another base in the table below.</p>
			{/if}
		</div>
	{:else if outcome?.factors && stage === 7}
		<div class="panel">
			<KeyPanel factors={outcome.factors} key={toy.key} message={toy.message} {ciphertext} />
		</div>
	{/if}

	<div class="qte-button-row qte-stage-nav">
		<button
			class="button-secondary"
			type="button"
			disabled={stage === 0}
			onclick={() => go(stage - 1)}>Back</button
		>
		<button
			class="button"
			type="button"
			disabled={!canAdvance || stage === 7}
			onclick={() => go(stage + 1)}>Next: {STAGE_TITLES[Math.min(stage + 1, 7)]}</button
		>
	</div>

	<div class="qte-explore">
		<details>
			<summary>The intercepted message</summary>
			<p>
				The attacker has the public key <span class="mono">(N = {toy.key.n}, e = {toy.key.e})</span>
				and an intercepted ciphertext <span class="mono">C = {ciphertext}</span>. The message was
				<span class="mono">M = {toy.message}</span>, encrypted as
				<span class="mono">{toy.message}^{toy.key.e} mod {toy.key.n} = {ciphertext}</span>. The
				attacker does not know <span class="mono">M</span> or the private key.
			</p>
		</details>
		{#if preset === 'rsa15'}
			<details>
				<summary>Change the base a</summary>
				<p>
					Shor's method picks a number a that shares no factor with N. Most choices work; some fail
					in ways the method can detect. Choosing a base restarts the walkthrough.
				</p>
				<OrderTable N={15} selected={base} onselect={chooseBase} />
			</details>
		{/if}
		<details>
			<summary>Run it 100 times</summary>
			<p>
				One run can fail. This runs the whole algorithm a hundred times, measurement and arithmetic
				included, and counts how often it breaks the key.
			</p>
			<BatchRunner {session} />
		</details>
		<details>
			<summary>{preset === 'rsa15' ? 'Try a bigger number: N = 21' : 'Back to N = 15'}</summary>
			<p>
				{preset === 'rsa15'
					? 'N = 15 is special: every possible period divides 16, so the peaks are exact. N = 21 needs 15 qubits and 32,768 amplitudes; its peaks are sharp but not perfect, which is how Shor’s algorithm behaves in general.'
					: 'Return to the specification’s 8-qubit example.'}
			</p>
			<button
				class="button-secondary"
				type="button"
				onclick={() => (preset = preset === 'rsa15' ? 'rsa21' : 'rsa15')}
				>{preset === 'rsa15' ? 'Switch to N = 21' : 'Switch to N = 15'}</button
			>
		</details>
	</div>
</section>

<style>
	.qte-walkthrough {
		display: grid;
		gap: 1rem;
		min-width: 0;
	}

	.qte-walkthrough-head {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.25rem 1rem;
	}

	.qte-params {
		color: var(--muted);
		font-size: 0.8rem;
	}

	.qte-narration {
		display: grid;
		gap: 0.3rem;
		max-width: var(--content-narrow);
		min-height: 5rem;
	}

	.qte-narration p {
		font-size: 1.05rem;
	}

	.qte-grid-row {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		gap: 1rem;
		align-items: start;
	}

	@media (max-width: 700px) {
		.qte-grid-row {
			grid-template-columns: 1fr;
		}
	}

	.qte-measure {
		display: grid;
	}

	.qte-measured {
		margin: 0;
	}

	.panel {
		display: grid;
		gap: 0.75rem;
	}

	.qte-worked {
		margin: 0;
		font-family: var(--font-serif);
		font-size: 16px;
		font-weight: 600;
	}

	.qte-retry {
		justify-self: start;
	}

	.qte-hint {
		color: var(--muted);
	}

	.qte-stage-nav {
		justify-content: space-between;
	}

	.qte-explore {
		display: grid;
		gap: 0.5rem;
	}

	.qte-explore details {
		border: 1px solid var(--border);
		border-radius: var(--radius-md);
		background: var(--surface);
	}

	.qte-explore summary {
		padding: 0.7rem 1rem;
		font-weight: 600;
		color: var(--navy);
		cursor: pointer;
	}

	.qte-explore details > :not(summary) {
		margin: 0 1rem 1rem;
	}
</style>
