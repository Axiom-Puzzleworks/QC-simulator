<!--
	Module 6's centrepiece: Grover's algorithm searching for a Toy-4 key.
	Choose the key size, step through the iterations (and past the best one),
	watch the right key's bar grow and the state turn, then measure and check
	the key against the known pairs. DESIGN.md section 4, module 6.
-->
<script lang="ts">
	import {
		buildGroverCircuit,
		classicalExpectedTries,
		groverState,
		optimalIterations,
		successProbability
	} from '../../algorithms/grover';
	import {
		MAX_KEY_BITS,
		MIN_KEY_BITS,
		demoKey,
		fittingKeys,
		keyBits,
		keyFits,
		knownPairs
	} from '../../algorithms/toy-cipher';
	import { createRng, randomSeed, sampleIndex } from '../../core/measure';
	import AmplitudeBars from '../../viz/AmplitudeBars.svelte';
	import CircuitDiagram from '../../viz/CircuitDiagram.svelte';
	import { percent } from '../../viz/format';
	import EffectiveBits from './EffectiveBits.svelte';
	import GroverRotation from './GroverRotation.svelte';

	let n = $state(6);
	let iterations = $state(0);

	let N = $derived(2 ** n);
	let secret = $derived(demoKey(n));
	let pairs = $derived(knownPairs(secret, n));
	let marked = $derived(fittingKeys(n, pairs));
	let best = $derived(optimalIterations(N));
	let maxIterations = $derived(2 * best + 1);
	let qstate = $derived(groverState(n, marked, iterations));
	let pRight = $derived(successProbability(N, iterations));
	let circuit = $derived(buildGroverCircuit(n, marked, iterations));

	let guess: { key: number; fits: boolean } | undefined = $state();
	let measurements = $state(0);

	function setSize(bits: number): void {
		n = bits;
		iterations = 0;
		guess = undefined;
		measurements = 0;
	}

	function go(k: number): void {
		iterations = Math.min(maxIterations, Math.max(0, k));
		guess = undefined;
	}

	function measure(): void {
		const key = sampleIndex(qstate.probabilities(), createRng(randomSeed()));
		guess = { key, fits: keyFits(key, n, pairs) };
		measurements += 1;
	}

	const hex = (x: number): string => x.toString(2).padStart(4, '0');
</script>

<div class="qte-grover">
	<div class="qte-grover-setup">
		<label class="qte-field">
			Key size
			<select
				value={n}
				onchange={(e) => setSize(Number((e.currentTarget as HTMLSelectElement).value))}
			>
				{#each Array.from({ length: MAX_KEY_BITS - MIN_KEY_BITS + 1 }, (_, i) => i + MIN_KEY_BITS) as bits (bits)}
					<option value={bits}>{bits} bits ({(2 ** bits).toLocaleString('en-GB')} keys)</option>
				{/each}
			</select>
		</label>
		<div class="qte-pairs">
			<span class="eyebrow">What the attacker knows</span>
			<p>
				{pairs.length} plaintext{pairs.length === 1 ? '' : 's'} and the ciphertext{pairs.length ===
				1
					? ''
					: 's'} Toy-4 made from {pairs.length === 1 ? 'it' : 'them'} with the secret {n}-bit key.
				Exactly one key fits {pairs.length === 1 ? 'this pair' : 'all of them'}.
			</p>
			<ul>
				{#each pairs as p (p.plaintext)}
					<li class="mono">{hex(p.plaintext)} → {hex(p.ciphertext)}</li>
				{/each}
			</ul>
			<p class="qte-not-aes">Toy-4 is a teaching cipher with a 4-bit block. It is not AES.</p>
		</div>
	</div>

	<div class="qte-iterate">
		<label class="qte-field qte-slider">
			<span>Grover iterations: <strong class="mono">{iterations}</strong> of a best {best}</span>
			<input
				type="range"
				min="0"
				max={maxIterations}
				step="1"
				value={iterations}
				oninput={(e) => go(Number((e.currentTarget as HTMLInputElement).value))}
			/>
		</label>
		<div class="qte-button-row">
			<button class="button-secondary" type="button" onclick={() => go(0)}>Start again</button>
			<button
				class="button"
				type="button"
				disabled={iterations >= maxIterations}
				onclick={() => go(iterations + 1)}>One more iteration</button
			>
			<button class="button-secondary" type="button" onclick={() => go(best)}
				>Jump to the best</button
			>
		</div>
		<dl class="qte-readouts" aria-live="polite">
			<div>
				<dt>Chance the right key comes out</dt>
				<dd class="mono">{percent(pRight)}</dd>
			</div>
			<div>
				<dt>Quantum iterations used</dt>
				<dd class="mono">{iterations}</dd>
			</div>
			<div>
				<dt>Classical guesses needed, on average</dt>
				<dd class="mono">{classicalExpectedTries(N).toLocaleString('en-GB')}</dd>
			</div>
		</dl>
		{#if iterations > best}
			<p class="qte-overshoot" role="status">
				Past the best point: each extra iteration now turns the state away from the answer, and the
				chance falls. Stopping at the right moment is part of the algorithm.
			</p>
		{/if}
	</div>

	<div class="qte-grover-charts">
		<AmplitudeBars
			title="Every possible key"
			probabilities={qstate.probabilities()}
			phases={qstate.phases()}
			bits={n}
		/>
		<GroverRotation {N} {iterations} />
	</div>

	<div class="qte-measure-key">
		<button class="button" type="button" onclick={measure}>Measure, then check the key</button>
		<div aria-live="polite">
			{#if guess}
				<p class:qte-found={guess.fits}>
					Measured key <span class="mono">{keyBits(guess.key, n)}</span>.
					{guess.fits
						? `It fits every known pair: the key is found, after ${iterations} iteration${iterations === 1 ? '' : 's'}.`
						: 'It does not fit the known pairs. Run the iterations again and measure again.'}
				</p>
			{/if}
			{#if measurements > 1}
				<p class="qte-count">Runs so far: {measurements}.</p>
			{/if}
		</div>
	</div>

	{#if n <= 8}
		<CircuitDiagram title="The circuit so far" {circuit} afterOp={circuit.ops.length - 1} />
	{/if}

	<section class="qte-effective" aria-labelledby="qte-effective-title">
		<h3 id="qte-effective-title">What this does to key strength</h3>
		<EffectiveBits keyBits={n} />
	</section>
</div>

<style>
	.qte-grover {
		display: grid;
		gap: 1rem;
	}

	.qte-grover-setup {
		display: grid;
		grid-template-columns: minmax(12rem, 16rem) minmax(0, 1fr);
		gap: 1rem;
		align-items: start;
	}

	@media (max-width: 700px) {
		.qte-grover-setup {
			grid-template-columns: 1fr;
		}
	}

	.qte-field {
		display: grid;
		gap: 0.3rem;
		font-size: 0.9rem;
	}

	select {
		font: inherit;
		padding: 0.4rem;
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-xs);
		background: var(--surface);
		color: var(--text);
	}

	.qte-pairs {
		display: grid;
		gap: 0.35rem;
	}

	.qte-pairs ul {
		display: flex;
		flex-wrap: wrap;
		gap: 0.3rem 1rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.qte-not-aes {
		color: var(--muted);
		font-size: 0.85rem;
	}

	.qte-iterate {
		display: grid;
		gap: 0.6rem;
	}

	.qte-slider input {
		accent-color: var(--accent);
		max-width: 32rem;
	}

	.qte-readouts {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem 2rem;
		margin: 0;
	}

	.qte-readouts dt {
		font-size: 0.8rem;
		color: var(--muted);
	}

	.qte-readouts dd {
		margin: 0;
		font-size: 1.3rem;
		font-weight: 700;
	}

	.qte-overshoot {
		max-width: var(--content-narrow);
		font-weight: 600;
	}

	.qte-grover-charts {
		display: grid;
		grid-template-columns: minmax(0, 1.6fr) minmax(16rem, 1fr);
		gap: 1rem;
		align-items: start;
	}

	@media (max-width: 860px) {
		.qte-grover-charts {
			grid-template-columns: 1fr;
		}
	}

	.qte-measure-key {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem 1rem;
		align-items: center;
	}

	.qte-found {
		font-weight: 700;
	}

	.qte-count {
		color: var(--muted);
		font-size: 0.85rem;
	}

	.qte-effective {
		display: grid;
		gap: 0.6rem;
	}

	.qte-effective h3 {
		font-size: 1.2rem;
	}
</style>
