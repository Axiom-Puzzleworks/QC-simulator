<!--
	LOCAL ONLY, NOT PORTED. The phase 2 component gallery and milestone M2
	demonstration: every visual primitive driven by a live Shor run, with the
	simulation in a Web Worker. Lives outside /projects/quantum-threat-explorer, so
	the port (which copies only that path) never includes it.
-->
<script lang="ts">
	import '$lib/quantum/tokens.css';
	import { onMount } from 'svelte';
	import { SHOR_PRESETS } from '$lib/quantum/algorithms/shor';
	import { createRng } from '$lib/quantum/core/measure';
	import { randomSeed } from '$lib/quantum/core/measure';
	import { StateVector } from '$lib/quantum/core/state-vector';
	import AmplitudeBars from '$lib/quantum/viz/AmplitudeBars.svelte';
	import BlochSphere from '$lib/quantum/viz/BlochSphere.svelte';
	import CircuitDiagram from '$lib/quantum/viz/CircuitDiagram.svelte';
	import Histogram from '$lib/quantum/viz/Histogram.svelte';
	import PhaseWheel from '$lib/quantum/viz/PhaseWheel.svelte';
	import StateGrid from '$lib/quantum/viz/StateGrid.svelte';
	import { ShorSession } from '$lib/quantum/worker/session.svelte';

	type PresetKey = keyof typeof SHOR_PRESETS;
	let presetKey: PresetKey = $state('rsa15');

	// N = 15 keeps a frame after every gate; the 15-qubit N = 21 circuit keeps stage ends only.
	let session = $derived(
		new ShorSession(SHOR_PRESETS[presetKey], {
			mode: presetKey === 'rsa15' ? 'ops' : 'stages',
			start: 'start'
		})
	);
	let ready = $state(false);

	$effect(() => {
		const current = session;
		ready = false;
		current.connect().then(() => (ready = true));
		return () => current.destroy();
	});

	let counts: Uint32Array | undefined = $state();
	let measuring = $state(false);
	$effect(() => {
		void session;
		counts = undefined;
	});

	async function measure(shots: number): Promise<void> {
		measuring = true;
		const fresh = await session.sample(shots, randomSeed());
		const total = new Uint32Array(fresh.length);
		for (let i = 0; i < fresh.length; i++) total[i] = (counts?.[i] ?? 0) + fresh[i];
		counts = total;
		measuring = false;
	}

	let playing = $state(false);
	$effect(() => {
		if (!playing) return;
		const timer = setInterval(() => {
			if (session.position >= session.frames.length - 1) playing = false;
			else session.seek(session.position + 1);
		}, 650);
		return () => clearInterval(timer);
	});

	// A 10-qubit random state: 1,024 bars, which exercises the Canvas path.
	const big = new StateVector(10);
	const rng = createRng(2026);
	for (let i = 0; i < big.dimension; i++) {
		big.re[i] = rng() - 0.5;
		big.im[i] = rng() - 0.5;
	}
	big.normalise();

	onMount(() => {
		document.documentElement.dataset.galleryMounted = 'true';
	});
</script>

<svelte:head>
	<title>Component gallery | Quantum Threat Explorer (local)</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<div class="qte">
	<article class="page">
		<section class="hero">
			<span class="eyebrow">Local development page · not ported</span>
			<h1>Component gallery</h1>
			<p class="hero-copy">
				Every visual primitive, driven by a live run of Shor's algorithm. Drag the gold playhead, or
				focus it and use the arrow keys, Home, End, Page Up and Page Down.
			</p>
			<div class="qte-button-row">
				<label class="qte-field">
					Circuit
					<select bind:value={presetKey}>
						<option value="rsa15">N = 15, a = 7, 8 qubits (the specification)</option>
						<option value="rsa21">N = 21, a = 2, 15 qubits (stage ends only)</option>
					</select>
				</label>
				<p class="mono qte-backend" data-backend={session.backend} data-ready={ready}>
					{session.backend === 'worker'
						? 'Simulation running in a Web Worker'
						: 'Simulation running on the main thread'}
				</p>
			</div>
		</section>

		<CircuitDiagram
			title="Order-finding circuit, N = {session.params.N}, a = {session.params.a}"
			circuit={session.circuit}
			afterOp={session.afterOp}
			onseek={(p) => session.seekAfterOp(p)}
		/>

		<div class="qte-button-row">
			<button class="button-secondary" type="button" onclick={() => session.seek(0)}>Start</button>
			<button
				class="button-secondary"
				type="button"
				onclick={() => session.seek(session.position - 1)}>Back</button
			>
			<button class="button" type="button" onclick={() => (playing = !playing)}
				>{playing ? 'Pause' : 'Play'}</button
			>
			<button
				class="button-secondary"
				type="button"
				onclick={() => session.seek(session.position + 1)}>Next</button
			>
			<button
				class="button-secondary"
				type="button"
				onclick={() => session.seek(session.frames.length - 1)}>End</button
			>
		</div>

		<div class="gallery-row">
			<StateGrid
				title="Joint state of both registers"
				probabilities={session.frame.probabilities}
				phases={session.frame.phases}
				countingBits={session.circuit.counting.size}
				targetBits={session.circuit.target.size}
			/>
			<PhaseWheel />
		</div>

		<AmplitudeBars
			title="Counting register at this point in the circuit"
			probabilities={session.countingDistribution}
			bits={session.circuit.counting.size}
		/>

		<Histogram
			title="Measuring the counting register"
			distribution={session.finalDistribution}
			{counts}
			bits={session.circuit.counting.size}
		/>
		<div class="qte-button-row">
			<button class="button" type="button" disabled={measuring} onclick={() => measure(1)}
				>Measure once</button
			>
			<button
				class="button-secondary"
				type="button"
				disabled={measuring}
				onclick={() => measure(100)}>Measure 100 times</button
			>
			<button class="button-secondary" type="button" onclick={() => (counts = undefined)}
				>Clear</button
			>
		</div>

		<section class="panel" aria-label="Bloch sphere">
			<BlochSphere />
		</section>

		<AmplitudeBars
			title="Canvas path: a random 10-qubit state (1,024 amplitudes)"
			probabilities={big.probabilities()}
			phases={big.phases()}
		/>
	</article>
</div>

<style>
	.gallery-row {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		gap: 1rem;
		align-items: start;
	}

	@media (max-width: 700px) {
		.gallery-row {
			grid-template-columns: 1fr;
		}
	}

	.qte-field {
		display: grid;
		gap: 0.2rem;
		font-size: 0.85rem;
		color: var(--muted);
	}

	select {
		font: inherit;
		padding: 0.4rem;
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-xs);
		background: var(--surface);
		color: var(--text);
	}

	.qte-backend {
		align-self: end;
		font-size: 0.8rem;
		color: var(--muted);
	}
</style>
