<!--
	From the period to the prime factors, with every step shown:
	  h = a^(r/2) mod N,   p = gcd(h - 1, N),   q = gcd(h + 1, N)
-->
<script lang="ts">
	import { gcd } from '../../algorithms/number-theory';
	import type { ShorOutcome, ShorParameters } from '../../algorithms/shor';
	import { FAILURE_TEXT } from './failures';

	type Props = { outcome: ShorOutcome; params: ShorParameters };
	let { outcome, params }: Props = $props();

	let r = $derived(outcome.order ?? 0);
	let h = $derived(outcome.halfPower);
	let failure = $derived(
		outcome.failure === 'odd-order' || outcome.failure === 'trivial-root'
			? FAILURE_TEXT[outcome.failure]
			: undefined
	);
</script>

<ol class="qte-steps">
	<li>
		The period <span class="mono">r = {r}</span> is
		{r % 2 === 0 ? 'even, so it can be halved.' : 'odd, so it cannot be halved.'}
	</li>
	{#if h !== undefined}
		<li>
			<span class="mono">{params.a}^{r / 2} mod {params.N} = {h}</span>.
			{h === params.N - 1
				? `That is ${params.N} − 1, which is −1 modulo ${params.N}.`
				: `That is neither 1 nor −1 modulo ${params.N}, so it leads to the factors.`}
		</li>
		{#if outcome.factors}
			<li>
				<span class="mono"
					>gcd({h} − 1, {params.N}) = gcd({h - 1}, {params.N}) = {gcd(h - 1, params.N)}</span
				>
			</li>
			<li>
				<span class="mono"
					>gcd({h} + 1, {params.N}) = gcd({h + 1}, {params.N}) = {gcd(h + 1, params.N)}</span
				>
			</li>
		{/if}
	{/if}
</ol>

{#if failure}
	<div class="callout qte-failure" role="status">
		<strong>{failure.title}</strong>
		<p>{failure.body}</p>
	</div>
{:else if outcome.factors}
	<p class="qte-reveal" role="status">
		<span class="mono">{params.N} = {outcome.factors[0]} × {outcome.factors[1]}</span>. The public
		modulus is factored.
	</p>
{/if}

<style>
	.qte-steps {
		display: grid;
		gap: 0.45rem;
		margin: 0;
		padding-left: 1.4rem;
	}

	.qte-failure {
		display: grid;
		gap: 0.3rem;
	}

	.qte-reveal {
		font-size: 1.15rem;
		font-weight: 600;
	}
</style>
