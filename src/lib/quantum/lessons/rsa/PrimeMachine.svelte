<!--
	The asymmetry RSA rests on (LO1). Multiplying two primes is one step.
	Splitting the product back by trying divisors takes many steps, and the
	number of steps explodes with the size of the number.
-->
<script lang="ts">
	import { digitsForBits, trialDivision, trialDivisionsExponent } from '../logic';

	const PRIMES = [3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47];

	let p = $state(3);
	let q = $state(5);
	let n = $derived(p * q);
	let split = $derived(p === q ? undefined : trialDivision(n));
	let tried = $derived(split ? Array.from({ length: split.divisions }, (_, i) => i + 2) : []);
	let showSplit = $state(false);

	const scale = [
		{ label: 'This toy key', bits: 4 },
		{ label: 'A 64-bit number', bits: 64 },
		{ label: 'RSA-2048', bits: 2048 }
	];
</script>

<div class="qte-machine">
	<div class="qte-machine-row">
		<label>
			First prime
			<select bind:value={p} onchange={() => (showSplit = false)}>
				{#each PRIMES as v (v)}<option value={v}>{v}</option>{/each}
			</select>
		</label>
		<span class="qte-op mono" aria-hidden="true">×</span>
		<label>
			Second prime
			<select bind:value={q} onchange={() => (showSplit = false)}>
				{#each PRIMES as v (v)}<option value={v}>{v}</option>{/each}
			</select>
		</label>
		<span class="qte-op mono" aria-hidden="true">=</span>
		<output class="qte-product mono" aria-live="polite">{n}</output>
	</div>
	<p class="qte-easy">
		<strong>Easy:</strong> one multiplication.
		{#if p === q}<span class="qte-warn">RSA needs two different primes; choose another.</span>{/if}
	</p>

	<div class="qte-reverse">
		<button
			class="button-secondary"
			type="button"
			disabled={p === q}
			onclick={() => (showSplit = true)}
		>
			Now split {n} back into its primes
		</button>
		{#if showSplit && split}
			<div aria-live="polite">
				<p>
					<strong>Hard:</strong> nobody gives you the primes. Try dividing {n} by 2, 3, 4 and so on:
				</p>
				<ol class="qte-tries mono">
					{#each tried as d (d)}
						<li class:qte-hit={d === split.factor}>
							{n} ÷ {d}{d === split.factor ? ` = ${n / d} exactly` : ': remainder ' + (n % d)}
						</li>
					{/each}
				</ol>
				<p>
					Found after <strong>{split.divisions}</strong> division{split.divisions === 1 ? '' : 's'}: {n}
					= {split.factor} × {n / split.factor}.
				</p>
			</div>
		{/if}
	</div>

	<table class="qte-scale">
		<caption>How the work grows by trying divisors</caption>
		<thead>
			<tr>
				<th scope="col">Number</th>
				<th scope="col">Digits</th>
				<th scope="col">Divisions to try, worst case</th>
			</tr>
		</thead>
		<tbody>
			{#each scale as row (row.label)}
				{@const digits = digitsForBits(row.bits)}
				{@const power = trialDivisionsExponent(digits)}
				{@const mantissa = Math.round(10 ** (power - Math.floor(power)))}
				<tr>
					<th scope="row">{row.label}</th>
					<td class="mono">{digits.toLocaleString('en-GB')}</td>
					<td class="mono"
						>{#if row.bits <= 4}about 4{:else}about {mantissa > 1 ? `${mantissa} × ` : ''}10<sup
								>{Math.floor(power)}</sup
							>{/if}</td
					>
				</tr>
			{/each}
		</tbody>
	</table>
	<p class="qte-note">
		Multiplying stays one step at every size. Better methods than trying divisors exist, but even
		the best known ones are believed to be out of reach for a 617-digit number. That belief is
		exactly what RSA rests on.
	</p>
</div>

<style>
	.qte-machine {
		display: grid;
		gap: 0.9rem;
	}

	.qte-machine-row {
		display: flex;
		flex-wrap: wrap;
		align-items: end;
		gap: 0.75rem;
	}

	label {
		display: grid;
		gap: 0.25rem;
		font-size: 0.85rem;
		color: var(--muted);
	}

	select {
		font: inherit;
		font-family: var(--font-mono);
		font-size: 1.2rem;
		padding: 0.35rem 0.5rem;
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-xs);
		background: var(--surface);
		color: var(--text);
	}

	.qte-op {
		font-size: 1.5rem;
		padding-bottom: 0.25rem;
	}

	.qte-product {
		font-size: 2rem;
		font-weight: 700;
		color: var(--navy);
	}

	.qte-warn {
		color: var(--accent-ink);
		margin-left: 0.5rem;
	}

	.qte-reverse {
		display: grid;
		gap: 0.6rem;
		justify-items: start;
	}

	.qte-tries {
		display: flex;
		flex-wrap: wrap;
		gap: 0.3rem 1.2rem;
		margin: 0.3rem 0;
		padding: 0;
		list-style: none;
		color: var(--muted);
		font-size: 0.9rem;
	}

	.qte-hit {
		color: var(--text);
		font-weight: 700;
	}

	.qte-scale {
		border-collapse: collapse;
		font-size: 0.9rem;
	}

	.qte-scale caption {
		text-align: left;
		font-weight: 600;
		padding-bottom: 0.3rem;
	}

	.qte-scale th,
	.qte-scale td {
		padding: 0.35rem 0.8rem;
		border-bottom: 1px solid var(--border);
		text-align: left;
	}

	.qte-scale thead th {
		background: var(--surface-inset);
	}

	.qte-note {
		color: var(--muted);
		max-width: var(--content-narrow);
	}
</style>
