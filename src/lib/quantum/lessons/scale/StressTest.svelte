<!--
	"Try 24 qubits": a real 24-qubit state vector (16.7 million amplitudes,
	256 MB) built in a worker of its own. Gated behind a warning, a device
	memory check and an explicit choice, as DESIGN.md module 7 requires.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import type { StressResult } from '../../worker/engine';
	import { runStressTest, stressCheck, type StressCheck } from '../../worker/stress';

	const QUBITS = 24;
	let check: StressCheck = $state(stressCheck(QUBITS, undefined));
	let understood = $state(false);
	let status: 'idle' | 'running' | 'done' | 'failed' = $state('idle');
	let result: StressResult | undefined = $state();
	let failure = $state('');

	onMount(() => {
		const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
		check = stressCheck(QUBITS, memory);
	});

	async function run() {
		status = 'running';
		try {
			result = await runStressTest(QUBITS);
			status = 'done';
		} catch (e) {
			failure = e instanceof Error ? e.message : String(e);
			status = 'failed';
		}
	}
</script>

<section class="panel qte-stress" aria-labelledby="qte-stress-heading">
	<h3 id="qte-stress-heading">Try 24 qubits</h3>
	<p>
		This explorer uses 8 qubits for Shor's algorithm. To feel the wall, build a 24-qubit state on
		this device: 16,777,216 amplitudes, the size an 8-bit RSA modulus would need.
	</p>
	<p class="qte-warning">{check.reason}</p>
	{#if check.allowed}
		<label>
			<input type="checkbox" bind:checked={understood} disabled={status === 'running'} />
			I understand this tab may pause for a few seconds.
		</label>
		<div>
			<button
				class="button"
				type="button"
				disabled={!understood || status === 'running'}
				onclick={run}
			>
				{status === 'running' ? 'Building 24 qubits…' : 'Build 24 qubits'}
			</button>
		</div>
	{/if}
	<p aria-live="polite" data-stress-status={status}>
		{#if status === 'done' && result}
			Done: {result.bytes / 1024 ** 2} MB of memory, and {Math.round(
				result.milliseconds
			).toLocaleString('en-GB')} ms to put all 24 qubits into superposition. Every outcome now has a chance
			of 1 in {Math.round(1 / result.eachProbability).toLocaleString('en-GB')}. The memory has been
			released. Each extra qubit would double it.
		{:else if status === 'failed'}
			The browser could not hold the state ({failure}). That is the wall.
		{/if}
	</p>
</section>

<style>
	.qte-stress {
		display: grid;
		gap: 0.6rem;
	}

	.qte-warning {
		color: var(--accent-ink);
	}

	label {
		display: flex;
		gap: 0.5rem;
		align-items: center;
	}
</style>
