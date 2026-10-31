<!--
	Build a real (tiny) RSA key, then use it. Starts on the specification's key
	(p = 3, q = 5, e = 3, so d = 3) and message 7, which encrypts to 13.
-->
<script lang="ts">
	import { createKey, decrypt, encrypt, validPublicExponents } from '../../algorithms/rsa-toy';
	import { powerPath } from '../logic';
	import ClockDial from './ClockDial.svelte';
	import EuclidLadder from './EuclidLadder.svelte';

	const PRIMES = [3, 5, 7, 11, 13];
	const SUPERSCRIPT = '⁰¹²³⁴⁵⁶⁷⁸⁹';
	/** An exponent as superscript digits, so 7^3 reads as 7³ in text and titles. */
	const sup = (n: number) =>
		String(n)
			.split('')
			.map((d) => SUPERSCRIPT[Number(d)])
			.join('');

	let p = $state(3);
	let q = $state(5);
	let e = $state(3);
	let message = $state(7);

	let valid = $derived(p !== q);
	let phi = $derived((p - 1) * (q - 1));
	let exponents = $derived(validPublicExponents(phi).slice(0, 6));
	// Keep e and the message valid as p and q change.
	let eUsed = $derived(exponents.includes(e) ? e : exponents[0]);
	let key = $derived(valid ? createKey(p, q, eUsed) : undefined);
	let mUsed = $derived(key ? Math.min(message, key.n - 1) : 0);
	let c = $derived(key ? encrypt(mUsed, key) : 0);
	let back = $derived(key ? decrypt(c, key) : 0);
	// The full working when the power is small enough to write out: 343 mod 15 = 13, since ...
	let working = $derived.by(() => {
		if (!key) return '';
		const power = mUsed ** key.e;
		if (power >= 1e6) return String(c);
		return `${power} mod ${key.n} = ${c}, since ${power} = ${Math.floor(power / key.n)} × ${key.n} + ${c}`;
	});

	// The exercise: encrypt 2 with the current public key, by hand.
	let guess = $state('');
	let checked = $state(false);
	let answer = $derived(key ? encrypt(2, key) : 0);
	let correct = $derived(Number(guess) === answer && guess.trim() !== '');
</script>

<div class="qte-keybuilder">
	<div class="qte-key-inputs">
		<label>
			Prime p
			<select bind:value={p}
				>{#each PRIMES as v (v)}<option value={v}>{v}</option>{/each}</select
			>
		</label>
		<label>
			Prime q
			<select bind:value={q}
				>{#each PRIMES as v (v)}<option value={v}>{v}</option>{/each}</select
			>
		</label>
		{#if key}
			<label>
				Public exponent e
				<select
					value={eUsed}
					onchange={(ev) => (e = Number((ev.currentTarget as HTMLSelectElement).value))}
				>
					{#each exponents as v (v)}<option value={v}>{v}</option>{/each}
				</select>
			</label>
			<label>
				Message M
				<select
					value={mUsed}
					onchange={(ev) => (message = Number((ev.currentTarget as HTMLSelectElement).value))}
				>
					{#each Array.from({ length: key.n }, (_, v) => v) as v (v)}<option value={v}>{v}</option
						>{/each}
				</select>
			</label>
		{/if}
	</div>

	{#if !key}
		<p class="callout">RSA needs two different primes. Choose another p or q.</p>
	{:else}
		<div class="qte-key-panel" aria-live="polite">
			<div class="qte-key-half">
				<span class="eyebrow">Public key: share it</span>
				<p class="mono">N = {p} × {q} = {key.n}</p>
				<p class="mono">e = {key.e}</p>
			</div>
			<div class="qte-key-half qte-private">
				<span class="eyebrow">Private key: keep it secret</span>
				<p class="mono">φ(N) = ({p} − 1) × ({q} − 1) = {key.phi}</p>
				<p class="mono">d = {key.d}</p>
			</div>
		</div>
		{#if key.e === key.d}
			<p class="qte-note">
				Here e and d happen to be equal. That is a coincidence of such a tiny key; with real key
				sizes they are completely different numbers.
			</p>
		{/if}

		<EuclidLadder e={key.e} phi={key.phi} />

		<p>
			Encrypt <span class="mono">M = {mUsed}</span>:
			<span class="mono">C = {mUsed}{sup(key.e)} mod {key.n} = {working}</span>. Decrypt:
			<span class="mono">{c}{sup(key.d)} mod {key.n} = {back}</span>. The message comes back.
		</p>
		<div class="qte-dials">
			<ClockDial
				n={key.n}
				steps={powerPath(mUsed, key.e, key.n)}
				title="Encrypting: {mUsed}{sup(key.e)} on a {key.n}-hour clock"
			/>
			{#if key.d <= 40}
				<ClockDial
					n={key.n}
					steps={powerPath(c, key.d, key.n)}
					title="Decrypting: {c}{sup(key.d)} on a {key.n}-hour clock"
				/>
			{/if}
		</div>

		<form
			class="panel qte-exercise"
			onsubmit={(ev) => {
				ev.preventDefault();
				checked = true;
			}}
		>
			<label for="qte-exercise-answer">
				<strong>Your turn.</strong> Encrypt M = 2 with the public key (N = {key.n}, e = {key.e}).
				What is C?
			</label>
			<div class="qte-exercise-row">
				<input
					id="qte-exercise-answer"
					inputmode="numeric"
					autocomplete="off"
					bind:value={guess}
					oninput={() => (checked = false)}
				/>
				<button class="button" type="submit">Check</button>
			</div>
			<p aria-live="polite">
				{#if checked}
					{#if correct}
						<strong>Right.</strong> 2{sup(key.e)} mod {key.n} = {answer}. Only the holder of d = {key.d}
						can turn {answer} back into 2.
					{:else}
						<strong>Not quite.</strong> Multiply 2 by itself {key.e} times, keeping only the remainder
						after dividing by {key.n} at each step: {powerPath(2, key.e, key.n)
							.map((s) => s.value)
							.join(', then ')}.
					{/if}
				{/if}
			</p>
		</form>
	{/if}
</div>

<style>
	.qte-keybuilder {
		display: grid;
		gap: 1rem;
	}

	.qte-key-inputs {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem;
	}

	label {
		display: grid;
		gap: 0.25rem;
		font-size: 0.85rem;
		color: var(--muted);
	}

	select,
	input {
		font: inherit;
		font-family: var(--font-mono);
		padding: 0.35rem 0.5rem;
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-xs);
		background: var(--surface);
		color: var(--text);
	}

	input {
		width: 6rem;
	}

	.qte-key-panel {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 1rem;
	}

	@media (max-width: 560px) {
		.qte-key-panel {
			grid-template-columns: 1fr;
		}
	}

	.qte-key-half {
		display: grid;
		gap: 0.25rem;
		padding: 1rem;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: var(--radius-md);
	}

	.qte-key-half p {
		font-size: 1.1rem;
	}

	.qte-private {
		background: var(--surface-inset);
	}

	.qte-note {
		color: var(--muted);
		max-width: var(--content-narrow);
	}

	.qte-dials {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));
		gap: 1rem;
	}

	.qte-exercise {
		display: grid;
		gap: 0.5rem;
	}

	.qte-exercise label {
		display: block;
		color: var(--text);
		font-size: 1rem;
	}

	.qte-exercise-row {
		display: flex;
		gap: 0.5rem;
	}
</style>
