<!--
	Entanglement in two qubits. The entangled pair (H then CNOT) only ever
	measures 00 or 11: each qubit alone is a fair coin, yet they always agree.
	Two independent coins (H on each) give all four outcomes.
-->
<script lang="ts">
	import { op, runCircuit, type Circuit } from '../../core/circuit';
	import { createRng, randomSeed, sampleCounts, sampleIndex } from '../../core/measure';
	import AmplitudeBars from '../../viz/AmplitudeBars.svelte';
	import CircuitDiagram from '../../viz/CircuitDiagram.svelte';
	import Histogram from '../../viz/Histogram.svelte';

	type Mode = 'entangled' | 'independent';
	let mode: Mode = $state('entangled');

	let circuit: Circuit = $derived({
		qubits: 2,
		registers: [],
		stages: [],
		ops:
			mode === 'entangled'
				? [op.h(0, { label: 'H' }), op.cx(0, 1, { label: 'CNOT' })]
				: [op.h(0, { label: 'H' }), op.h(1, { label: 'H' })]
	});
	let qstate = $derived(runCircuit(circuit).state);
	let distribution = $derived(qstate.probabilities());

	let counts: Uint32Array | undefined = $state();
	let last: number | undefined = $state();

	$effect(() => {
		void mode;
		counts = undefined;
		last = undefined;
	});

	function add(fresh: Uint32Array): void {
		const total = new Uint32Array(4);
		for (let i = 0; i < 4; i++) total[i] = (counts?.[i] ?? 0) + fresh[i];
		counts = total;
	}

	function measureOnce(): void {
		const x = sampleIndex(distribution, createRng(randomSeed()));
		last = x;
		const one = new Uint32Array(4);
		one[x] = 1;
		add(one);
	}

	function measureMany(): void {
		add(sampleCounts(distribution, 100, createRng(randomSeed())));
		last = undefined;
	}

	let pairs = $derived(counts ? counts.reduce((a, b) => a + b, 0) : 0);
	let agree = $derived(counts ? counts[0] + counts[3] : 0);
	const bits = (x: number): string => `${(x >> 1) & 1}${x & 1}`;
</script>

<div class="qte-entangle">
	<div class="qte-button-row" role="group" aria-label="Which pair of qubits">
		<button
			class={mode === 'entangled' ? 'button' : 'button-secondary'}
			type="button"
			aria-pressed={mode === 'entangled'}
			onclick={() => (mode = 'entangled')}>Entangled pair</button
		>
		<button
			class={mode === 'independent' ? 'button' : 'button-secondary'}
			type="button"
			aria-pressed={mode === 'independent'}
			onclick={() => (mode = 'independent')}>Two independent coins</button
		>
	</div>

	<div class="qte-entangle-charts">
		<CircuitDiagram
			title={mode === 'entangled' ? 'H, then CNOT' : 'H on each qubit'}
			{circuit}
			afterOp={circuit.ops.length - 1}
		/>
		<AmplitudeBars
			title="The pair's state"
			probabilities={distribution}
			phases={qstate.phases()}
			bits={2}
			scale="unit"
		/>
	</div>

	<div class="qte-button-row">
		<button class="button" type="button" onclick={measureOnce}>Measure both</button>
		<button class="button-secondary" type="button" onclick={measureMany}>Measure 100 pairs</button>
	</div>

	<div aria-live="polite" class="qte-entangle-result">
		{#if last !== undefined}
			<p>
				Qubit 1 gave <strong class="mono">{(last >> 1) & 1}</strong> and qubit 0 gave
				<strong class="mono">{last & 1}</strong>: <span class="mono">{bits(last)}</span>.
			</p>
		{/if}
		{#if pairs > 0}
			<p>
				The two qubits agreed in <strong>{agree} of {pairs}</strong> pairs{mode === 'entangled'
					? '. Each qubit on its own is a fair coin, yet they never disagree.'
					: ', about half, as two separate coins would.'}
			</p>
		{/if}
	</div>

	<Histogram title="Measured pairs" {distribution} {counts} bits={2} />
</div>

<style>
	.qte-entangle {
		display: grid;
		gap: 1rem;
	}

	.qte-entangle-charts {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr));
		gap: 1rem;
		align-items: start;
	}

	.qte-entangle-result {
		display: grid;
		gap: 0.3rem;
		min-height: 1.5em;
	}
</style>
