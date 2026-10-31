<!--
	Build a real (tiny) RSA key, then use it. Starts on the specification's key
	(p = 3, q = 5, e = 3, so d = 3) and message 7, which encrypts to 13.
-->
<script lang="ts">
	import { createKey, decrypt, encrypt, validPublicExponents } from '../../algorithms/rsa-toy';
	import { powerPath } from '../logic';
	import ClockDial, { type DialMode } from './ClockDial.svelte';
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

	/** The whole sum on one line: 7³ = 343 = 22 × 15 + 13, or the short form for big powers. */
	function sum(base: number, exp: number, n: number, result: number, form: 'quotient' | 'mod') {
		const power = base ** exp;
		if (power >= 1e6) return `${base}${sup(exp)} mod ${n} = ${result}`;
		return form === 'quotient'
			? `${base}${sup(exp)} = ${power} = ${Math.floor(power / n)} × ${n} + ${result}`
			: `${base}${sup(exp)} mod ${n} = ${power} mod ${n} = ${result}`;
	}
	let dialModes: DialMode[] = $derived(
		key
			? [
					{
						id: 'encrypt',
						label: 'Encrypt',
						title: `Encrypting: ${mUsed}${sup(key.e)} on a ${key.n}-hour clock`,
						steps: powerPath(mUsed, key.e, key.n),
						sum: sum(mUsed, key.e, key.n, c, 'quotient')
					},
					...(key.d <= 40
						? [
								{
									id: 'decrypt',
									label: 'Decrypt',
									title: `Decrypting: ${c}${sup(key.d)} on a ${key.n}-hour clock`,
									steps: powerPath(c, key.d, key.n),
									sum: sum(c, key.d, key.n, back, 'mod')
								}
							]
						: [])
				]
			: []
	);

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
		<section class="qte-key-panel" aria-labelledby="qte-key-title" aria-live="polite">
			<h3 id="qte-key-title">The whole toy key</h3>
			<div class="qte-key-halves">
				<div class="qte-key-half">
					<div class="qte-key-head">
						<svg class="qte-key-icon" viewBox="0 0 24 24" aria-hidden="true"
							><path class="qte-icon-line" d="M7,11 V7 a5,5 0 0 1 10,0 V11" /><rect
								class="qte-icon-line"
								x="5"
								y="11"
								width="14"
								height="10"
								rx="2"
							/><circle class="qte-icon-dot-navy" cx="12" cy="15.5" r="1.5" /></svg
						>
						<p><strong>Public key</strong><span>share it with anyone</span></p>
					</div>
					<dl>
						<div class="qte-key-row">
							<dt>N</dt>
							<dd class="qte-key-value">{key.n}</dd>
							<dd class="qte-key-work">modulus</dd>
						</div>
						<div class="qte-key-row">
							<dt>e</dt>
							<dd class="qte-key-value">{key.e}</dd>
							<dd class="qte-key-work">public exponent</dd>
						</div>
					</dl>
				</div>
				<div class="qte-key-half qte-private">
					<div class="qte-key-head">
						<svg class="qte-key-icon" viewBox="0 0 24 24" aria-hidden="true"
							><circle class="qte-icon-gold" cx="6" cy="12" r="4" /><circle
								class="qte-icon-gold-fill"
								cx="6"
								cy="12"
								r="1.2"
							/><path class="qte-icon-gold" d="M10,12 H22 M18,12 V15 M21,12 V14.5" /></svg
						>
						<p><strong>Private key</strong><span class="qte-secret">keep it secret</span></p>
					</div>
					<dl>
						<div class="qte-key-row">
							<dt>p, q</dt>
							<dd class="qte-key-value">{p}, {q}</dd>
							<dd class="qte-key-work">N = {p} × {q}</dd>
						</div>
						<div class="qte-key-row">
							<dt>φ(N)</dt>
							<dd class="qte-key-value">{key.phi}</dd>
							<dd class="qte-key-work">(p − 1)(q − 1) = {p - 1} × {q - 1}</dd>
						</div>
						<div class="qte-key-row">
							<dt>d</dt>
							<dd class="qte-key-value">{key.d}</dd>
							<dd class="qte-key-work">
								{key.e} × {key.d} = {key.e * key.d} = 1 mod {key.phi}
							</dd>
						</div>
					</dl>
				</div>
			</div>
			{#if key.e === key.d}
				<p class="qte-note">
					<strong>Note.</strong> Here e and d are both {key.e}. That is a coincidence of the toy
					size; in a real key they are different and d is enormous.
				</p>
			{/if}
		</section>

		<EuclidLadder e={key.e} phi={key.phi} />

		<p>
			Encrypt <span class="mono">M = {mUsed}</span>:
			<span class="mono">C = {mUsed}{sup(key.e)} mod {key.n} = {working}</span>. Decrypt:
			<span class="mono">{c}{sup(key.d)} mod {key.n} = {back}</span>. The message comes back.
		</p>
		<ClockDial n={key.n} modes={dialModes} />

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

	/* The key panel (visuals/specs/m2-key-panel.md): public half white with a
	   padlock, private half gold tint with a key. */
	.qte-key-panel {
		container-type: inline-size;
		display: grid;
		gap: 12px;
		padding: 16px;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: 6px;
	}

	.qte-key-panel h3 {
		margin: 0;
		font-family: var(--font-serif);
		font-size: 18px;
		line-height: 24px;
		font-weight: 600;
	}

	.qte-key-halves {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 16px;
	}

	.qte-key-half {
		display: grid;
		align-content: start;
		gap: 8px;
		padding: 16px;
		background: var(--surface);
		border: 1px solid var(--border-strong);
		border-radius: 4px;
	}

	.qte-key-half.qte-private {
		background: var(--accent-tint);
		border-color: transparent;
	}

	.qte-key-head {
		display: flex;
		align-items: center;
		gap: 12px;
		padding-bottom: 8px;
		border-bottom: 1px solid var(--border);
	}

	.qte-private .qte-key-head {
		border-bottom-color: rgba(122, 90, 26, 0.2);
	}

	.qte-key-head p {
		display: grid;
		margin: 0;
		font-size: 14px;
	}

	.qte-key-head span {
		color: var(--muted);
	}

	.qte-key-head .qte-secret {
		color: var(--accent-ink);
	}

	.qte-key-icon {
		width: 28px;
		height: 28px;
		flex: none;
	}

	.qte-icon-line {
		fill: none;
		stroke: var(--navy);
		stroke-width: 1.5;
		stroke-linecap: round;
	}

	.qte-icon-dot-navy {
		fill: var(--navy);
	}

	.qte-icon-gold {
		fill: none;
		stroke: var(--accent);
		stroke-width: 1.5;
		stroke-linecap: round;
	}

	.qte-icon-gold-fill {
		fill: var(--accent);
	}

	/* Rows: name (mono 15, muted), value (mono 22, ink), working (mono 12, muted). */
	.qte-key-half dl {
		display: grid;
		margin: 0;
	}

	.qte-key-row {
		display: grid;
		grid-template-columns: 4rem 5.5rem 1fr;
		align-items: baseline;
		padding: 6px 0;
		border-bottom: 1px solid var(--border);
	}

	.qte-private .qte-key-row {
		border-bottom-color: rgba(122, 90, 26, 0.2);
	}

	.qte-key-half dt,
	.qte-key-half dd {
		margin: 0;
		font-family: var(--font-mono);
	}

	.qte-key-half dt {
		font-size: 15px;
		color: var(--muted);
	}

	.qte-key-value {
		font-size: 22px;
		color: var(--text);
	}

	.qte-key-work {
		font-size: 12px;
		color: var(--muted);
	}

	@container (max-width: 640px) {
		.qte-key-halves {
			grid-template-columns: 1fr;
		}

		.qte-key-row {
			grid-template-columns: 4rem 1fr;
		}

		.qte-key-work {
			display: none;
		}
	}

	.qte-note {
		margin: 0;
		color: var(--muted);
		max-width: var(--content-narrow);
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
