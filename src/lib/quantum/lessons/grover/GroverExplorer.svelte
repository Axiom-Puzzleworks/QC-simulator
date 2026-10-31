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
	/** The one key that fits every known pair (marked is a 0/1 mask over all keys). */
	let rightKey = $derived(marked.indexOf(1));
	let best = $derived(optimalIterations(N));
	let maxIterations = $derived(2 * best + 1);
	let qstate = $derived(groverState(n, marked, iterations));
	let pRight = $derived(successProbability(N, iterations));
	let circuit = $derived(buildGroverCircuit(n, marked, iterations));
	let barsSummary = $derived(
		iterations === 0
			? `${N.toLocaleString('en-GB')} keys, all equal: each has probability 1/${N.toLocaleString('en-GB')} (${percent(1 / N)}).`
			: iterations === best
				? `After ${iterations} iterations, the peak: the right key has ${percent(pRight)}.`
				: iterations > best
					? `After ${iterations} iterations, the overshoot: the right key has fallen back to ${percent(pRight)}.`
					: `After ${iterations} iteration${iterations === 1 ? '' : 's'}: the right key has ${percent(pRight)}.`
	);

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
		{#if iterations > best}
			<p class="qte-overshoot" role="status">
				Past the best point: each extra iteration now turns the state away from the answer, and the
				chance falls. Stopping at the right moment is part of the algorithm.
			</p>
		{/if}
	</div>

	{#snippet panel()}
		<div class="qte-iter-panel">
			<p class="qte-kicker">Grover iterations</p>
			<p class="qte-iter-count">
				<span class="mono">{iterations}</span> of {maxIterations} · the peak is at {best}
			</p>
			<input
				type="range"
				aria-label="Grover iterations"
				min="0"
				max={maxIterations}
				step="1"
				value={iterations}
				style:--qte-fill="{(iterations / maxIterations) * 100}%"
				oninput={(e) => go(Number((e.currentTarget as HTMLInputElement).value))}
			/>
			{#if maxIterations <= 24}
				<p class="qte-kicker">Chance of the right key, by iteration</p>
				<svg
					class="qte-strip"
					viewBox="0 0 {(maxIterations + 1) * 16} 64"
					role="img"
					aria-label="Chance of the right key at each iteration, rising to {percent(
						successProbability(N, best)
					)} at {best} and falling after"
				>
					{#each Array.from({ length: maxIterations + 1 }, (_, k) => k) as k (k)}
						{@const h = successProbability(N, k) * 44}
						<g>
							<title>Iteration {k} · {percent(successProbability(N, k))}</title>
							<rect
								class:qte-now={k === iterations}
								x={k * 16 + 3}
								y={46 - h}
								width="10"
								height={Math.max(1, h)}
								rx="1"
							/>
							{#if maxIterations <= 13 || k % 2 === 0}
								<text x={k * 16 + 8} y="60" class:qte-now-label={k === iterations}>{k}</text>
							{/if}
						</g>
					{/each}
					<line x1="0" x2={(maxIterations + 1) * 16} y1="46.5" y2="46.5" />
				</svg>
			{/if}
			<dl class="qte-readouts" aria-live="polite">
				<dt>Right key</dt>
				<dd class="mono">{percent(pRight)}</dd>
				<dt>Iterations</dt>
				<dd class="mono">{iterations}</dd>
				<dt>Classical</dt>
				<dd class="mono">{classicalExpectedTries(N).toLocaleString('en-GB')} tries on average</dd>
			</dl>
		</div>
	{/snippet}

	<div class="qte-grover-charts">
		<AmplitudeBars
			title="Every possible key"
			probabilities={qstate.probabilities()}
			phases={qstate.phases()}
			bits={n}
			scale="unit"
			summary={barsSummary}
			marker={rightKey >= 0 ? { index: rightKey, text: 'the right key' } : undefined}
			labelEvery={N >= 32 ? N / 8 : undefined}
			bracket={iterations === 0 ? 'every key equal' : undefined}
			tipTitle={(i) => `Key ${i}`}
			aside={panel}
			asideWidth="20rem"
		/>
		<GroverRotation {N} {iterations} {maxIterations} />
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
		<h3 id="qte-effective-title">What Grover does to key strength</h3>
		<EffectiveBits />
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

	/* The iteration side panel (m6-amplitude-bars). */
	.qte-iter-panel {
		display: grid;
		gap: 8px;
		padding-left: 16px;
		border-left: 1px solid var(--border);
	}

	.qte-kicker {
		margin: 4px 0 0;
		font-family: var(--font-mono);
		font-size: 10.5px;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--muted);
	}

	.qte-iter-count {
		margin: 0;
		font-size: 14px;
		color: var(--muted);
	}

	.qte-iter-count .mono {
		font-size: 28px;
		color: var(--text);
	}

	.qte-strip {
		display: block;
		width: 100%;
		height: auto;
	}

	.qte-strip rect {
		fill: var(--border-strong);
	}

	.qte-strip rect.qte-now {
		fill: var(--navy);
	}

	.qte-strip text {
		font-family: var(--font-mono);
		font-size: 8px;
		text-anchor: middle;
		fill: var(--muted);
	}

	.qte-strip text.qte-now-label {
		fill: var(--text);
	}

	.qte-strip line {
		stroke: var(--border-strong);
	}

	.qte-readouts {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 4px 16px;
		margin: 0;
		padding: 10px 14px;
		background: var(--surface-inset);
		border-radius: 4px;
		font-size: 13px;
	}

	.qte-readouts dt {
		color: var(--muted);
	}

	.qte-readouts dd {
		margin: 0;
	}

	input[type='range'] {
		width: 100%;
		height: 24px;
		margin: 0;
		background: transparent;
		appearance: none;
		cursor: grab;
	}

	input[type='range']::-webkit-slider-runnable-track {
		height: 4px;
		border-radius: 2px;
		background: linear-gradient(
			to right,
			var(--navy) var(--qte-fill, 0%),
			var(--surface-inset) var(--qte-fill, 0%)
		);
	}

	input[type='range']::-moz-range-track {
		height: 4px;
		border-radius: 2px;
		background: linear-gradient(
			to right,
			var(--navy) var(--qte-fill, 0%),
			var(--surface-inset) var(--qte-fill, 0%)
		);
	}

	input[type='range']::-webkit-slider-thumb {
		width: 16px;
		height: 16px;
		margin-top: -6px;
		border: 0;
		border-radius: 50%;
		background: var(--accent);
		appearance: none;
	}

	input[type='range']::-moz-range-thumb {
		width: 16px;
		height: 16px;
		border: 0;
		border-radius: 50%;
		background: var(--accent);
	}

	input[type='range']:focus {
		outline: none;
	}

	input[type='range']:focus-visible::-webkit-slider-thumb {
		box-shadow:
			0 0 0 2px var(--surface),
			0 0 0 4px var(--accent);
	}

	@media (max-width: 899px) {
		.qte-iter-panel {
			padding-left: 0;
			border-left: 0;
		}
	}

	.qte-overshoot {
		max-width: var(--content-narrow);
		font-weight: 600;
	}

	.qte-grover-charts {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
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
		gap: 12px;
		max-width: 44rem;
		padding: 16px;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: 6px;
	}

	.qte-effective h3 {
		margin: 0;
		font-family: var(--font-serif);
		font-size: 18px;
		line-height: 24px;
		font-weight: 600;
	}
</style>
