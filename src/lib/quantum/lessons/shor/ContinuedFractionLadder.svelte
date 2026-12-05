<!--
	From one measured number to a candidate period, step by step: the phase
	estimate, its continued-fraction convergents, and the checks a^r mod N = 1.
	Pure arithmetic on a classical computer: the quantum work is already done.
-->
<script lang="ts">
	import type { ShorOutcome, ShorParameters } from '../../algorithms/shor';
	import { FAILURE_TEXT } from './failures';

	type Props = { outcome: ShorOutcome; params: ShorParameters };
	let { outcome, params }: Props = $props();

	let size = $derived(2 ** params.t);
	let failure = $derived(
		outcome.failure === 'zero-phase' || outcome.failure === 'no-period'
			? FAILURE_TEXT[outcome.failure]
			: undefined
	);
	let usable = $derived(outcome.convergents.filter((c) => c.denominator < params.N));
</script>

<ol class="qte-ladder">
	<li>
		<span class="qte-step-label">Measured</span>
		<span class="mono">{outcome.measured}</span>, which is
		<span class="mono">{outcome.bits}</span> in binary.
	</li>
	<li>
		<span class="qte-step-label">Phase estimate</span>
		<span class="mono">{outcome.measured}/{size} = {outcome.phaseValue.toFixed(4)}</span>. This
		approximates <span class="mono">s/r</span> for some whole number
		<span class="mono">s</span> and the unknown period <span class="mono">r</span>.
	</li>
	{#if outcome.measured > 0}
		<li>
			<span class="qte-step-label">Continued fraction</span>
			<span class="mono">[{outcome.quotients[0]}; {outcome.quotients.slice(1).join(', ')}]</span>,
			whose convergents are
			<span class="mono"
				>{outcome.convergents.map((c) => `${c.numerator}/${c.denominator}`).join(', ')}</span
			>.
		</li>
		{#if outcome.candidate}
			<li>
				<span class="qte-step-label">Best fraction with a denominator below {params.N}</span>
				<span class="mono">{outcome.candidate.numerator}/{outcome.candidate.denominator}</span>, so
				try <span class="mono">r = {outcome.candidate.denominator}</span>{usable.length > 1
					? ' first'
					: ''}.
			</li>
		{/if}
		{#each outcome.checks as check (check.r)}
			<li class:qte-ok={check.holds} class:qte-no={!check.holds}>
				<span class="qte-step-label">Check r = {check.r}</span>
				<span class="mono">{params.a}^{check.r} mod {params.N} = {check.power}</span>{check.holds
					? `, which is 1. The period is ${check.r}.`
					: `, not 1. ${outcome.checks.at(-1) === check ? '' : `Try the next multiple, ${check.r + outcome.candidate!.denominator}.`}`}
			</li>
		{/each}
	{/if}
</ol>

{#if failure}
	<div class="callout qte-failure" role="status">
		<strong>{failure.title}</strong>
		<p>{failure.body}</p>
	</div>
{:else if outcome.order !== undefined}
	<p class="qte-result" role="status">
		Period found: <span class="mono">r = {outcome.order}</span>{outcome.viaMultiple
			? `, as a multiple of the first candidate. Measuring ${outcome.measured} gave ${outcome.candidate?.numerator}/${outcome.candidate?.denominator}, a fraction already in lowest terms, which hid the true period.`
			: '.'}
	</p>
{/if}

<style>
	.qte-ladder {
		display: grid;
		gap: 0.45rem;
		margin: 0;
		padding-left: 1.4rem;
	}

	.qte-step-label {
		display: block;
		font-size: 0.75rem;
		font-weight: 600;
		color: var(--muted);
	}

	.qte-ok::marker {
		color: var(--navy);
	}

	.qte-no {
		color: var(--muted);
	}

	.qte-failure {
		display: grid;
		gap: 0.3rem;
	}

	.qte-result {
		font-weight: 600;
	}
</style>
