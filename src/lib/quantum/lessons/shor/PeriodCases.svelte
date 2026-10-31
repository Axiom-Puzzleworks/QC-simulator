<!--
	From a measurement to the period, for every likely measurement at once
	(visuals/specs/m5-continued-fractions.md): each row reads left to right
	through the same steps to a result, so the reader sees why 0 fails and why
	8 still succeeds. This run's row has the gold tint. Rows are a listbox:
	choosing one shows its worked steps below. On a phone the rows become
	cards, with this run's first and open.
-->
<script lang="ts">
	import { postProcess, type ShorOutcome, type ShorParameters } from '../../algorithms/shor';
	import { topIndices } from '../../viz/format';

	type Props = {
		params: ShorParameters;
		/** Probability of each counting value. */
		distribution: Float64Array;
		/** This run's measurement, if there has been one. */
		measured?: number;
		/** The case whose worked steps are shown. */
		selected?: number;
		onselect: (value: number) => void;
	};

	let { params, distribution, measured, selected, onselect }: Props = $props();

	const uid = $props.id();
	const SUPERSCRIPT = '⁰¹²³⁴⁵⁶⁷⁸⁹';
	const sup = (n: number) =>
		String(n)
			.split('')
			.map((d) => SUPERSCRIPT[Number(d)])
			.join('');

	let size = $derived(2 ** params.t);
	// The likely measurements: up to eight of the most probable, in order, and
	// always this run's value.
	let values = $derived.by(() => {
		const top = topIndices(distribution, 8, 0.01);
		if (measured !== undefined && !top.includes(measured)) top.push(measured);
		return top.sort((a, b) => a - b);
	});

	type Case = {
		value: number;
		bits: string;
		phase: string;
		fraction: string;
		candidate: string;
		checks: string[];
		success: boolean;
		reason: string;
	};

	const REASON: Record<string, string> = {
		'zero-phase': 'no information; try again',
		'no-period': 'no period found; try again',
		'odd-order': 'odd period; try another base',
		'trivial-root': 'trivial factors; try another base'
	};

	function describe(o: ShorOutcome): Case {
		const decimal = String(Math.round(o.phaseValue * 10000) / 10000);
		const checks =
			o.measured === 0
				? ['No period to test']
				: o.checks.length === 0
					? [`No candidate below ${params.N}`]
					: o.checks.map((c, k) =>
							k === 0
								? `${params.a}${sup(c.r)} ${c.holds ? '=' : '≠'} 1 · ${c.holds ? 'passes' : 'fails'}`
								: `multiple r = ${c.r} · ${c.holds ? 'passes' : 'fails'}`
						);
		return {
			value: o.measured,
			bits: o.bits,
			phase: `${o.measured}/${size} = ${decimal}`,
			fraction:
				o.measured === 0
					? '0'
					: o.candidate
						? `${o.candidate.numerator}/${o.candidate.denominator}`
						: '—',
			candidate: o.candidate ? `r = ${o.candidate.denominator}` : '—',
			checks,
			success: o.success,
			reason: o.success
				? o.viaMultiple
					? 'via the multiple'
					: ''
				: (REASON[o.failure ?? ''] ?? 'try again')
		};
	}

	let cases = $derived(values.map((v) => describe(postProcess(v, params))));

	// Success rates over the whole distribution, with and without testing
	// multiples of the candidate period.
	let rates = $derived.by(() => {
		let withMultiples = 0;
		let without = 0;
		for (let x = 0; x < distribution.length; x++) {
			const p = distribution[x];
			if (p < 1e-12) continue;
			if (postProcess(x, params).success) withMultiples += p;
			if (postProcess(x, params, { allowMultiples: false }).success) without += p;
		}
		return { withMultiples, without };
	});
	let pct = (p: number) => `${Math.round(p * 100)}%`;

	let focusIndex = $state(0);
	let shownSelected = $derived(selected ?? measured);

	function onkeydown(e: KeyboardEvent) {
		if (e.key === 'ArrowDown') focusIndex = Math.min(cases.length - 1, focusIndex + 1);
		else if (e.key === 'ArrowUp') focusIndex = Math.max(0, focusIndex - 1);
		else if (e.key === 'Home') focusIndex = 0;
		else if (e.key === 'End') focusIndex = cases.length - 1;
		else if (e.key === 'Enter' || e.key === ' ') onselect(cases[focusIndex].value);
		else return;
		e.preventDefault();
	}

	let label = (c: Case) =>
		`Measured ${c.value} (${c.bits}): phase ${c.phase}, fraction ${c.fraction}, candidate ${c.candidate}, ${c.checks.join(', ')}. ${c.success ? 'Success' : 'Fails'}${c.reason ? `, ${c.reason}` : ''}.${c.value === measured ? ' This run.' : ''}`;
</script>

<section class="qte-cases" aria-labelledby="qte-cases-{uid}">
	<header>
		<h3 id="qte-cases-{uid}">From a measurement to the period</h3>
		<p class="qte-cases-status mono" aria-live="polite">
			{measured === undefined ? 'No measurement yet' : `This run measured ${measured}`}
		</p>
	</header>
	<p class="qte-cases-summary">
		The measured value <span class="mono">x</span> gives <span class="mono">x/{size}</span>, close
		to a fraction <span class="mono">s/r</span>. Its denominator is a candidate for the period
		<span class="mono">r</span>, checked by
		<span class="mono">{params.a}^r = 1 mod {params.N}</span>.
	</p>

	<div class="qte-cases-head" aria-hidden="true">
		<span>Measured</span><span></span><span>Phase x/{size}</span><span></span><span>Fraction</span
		><span></span><span>Candidate r</span><span></span><span>Check</span><span></span><span
			>Result</span
		>
	</div>
	<div
		class="qte-cases-list"
		role="listbox"
		tabindex="0"
		aria-label="Possible measurements. Use the up and down arrow keys, then Enter to see a case's steps."
		aria-activedescendant="qte-case-{uid}-{focusIndex}"
		{onkeydown}
	>
		{#each cases as c, i (c.value)}
			{@const run = c.value === measured}
			<div
				id="qte-case-{uid}-{i}"
				role="option"
				aria-selected={c.value === shownSelected}
				aria-label={label(c)}
				class="qte-case"
				class:qte-run={run}
				class:qte-focus={i === focusIndex}
				class:qte-open={run || c.value === selected}
				tabindex="-1"
				onclick={() => {
					focusIndex = i;
					onselect(c.value);
				}}
				onkeydown={() => {}}
			>
				<div class="qte-c-measured">
					<span class="qte-big mono">{c.value}</span> <span class="qte-bits mono">{c.bits}</span>
				</div>
				<span class="qte-arrow" aria-hidden="true">→</span>
				<div class="qte-c-step">
					<span class="qte-lab">Phase x/{size}</span><span class="mono">{c.phase}</span>
				</div>
				<span class="qte-arrow" aria-hidden="true">→</span>
				<div class="qte-c-step">
					<span class="qte-lab">Fraction</span><span class="mono">{c.fraction}</span>
				</div>
				<span class="qte-arrow" aria-hidden="true">→</span>
				<div class="qte-c-step">
					<span class="qte-lab">Candidate</span><span class="mono">{c.candidate}</span>
				</div>
				<span class="qte-arrow" aria-hidden="true">→</span>
				<div class="qte-c-step">
					<span class="qte-lab">Check</span><span class="mono qte-check"
						>{#each c.checks as line, k (k)}<span>{line}</span>{/each}</span
					>
				</div>
				<span class="qte-arrow" aria-hidden="true">→</span>
				<div class="qte-c-result" class:qte-fails={!c.success}>
					<strong>{c.success ? 'Success' : 'Fails'}</strong>
					{#if c.reason}<span>{c.reason}</span>{/if}
				</div>
			</div>
		{/each}
	</div>
	<p class="qte-cases-foot">
		{#if Math.abs(rates.withMultiples - rates.without) < 1e-9}
			Success rate <span class="mono">{pct(rates.withMultiples)}</span>.
		{:else}
			Success rate <span class="mono">{pct(rates.withMultiples)}</span> with the multiple check,
			<span class="mono">{pct(rates.without)}</span> without.
		{/if}
	</p>
</section>

<style>
	.qte-cases {
		container-type: inline-size;
		display: grid;
		gap: 12px;
	}

	header {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: baseline;
		gap: 4px 16px;
	}

	h3 {
		margin: 0;
		font-family: var(--font-serif);
		font-size: 18px;
		line-height: 24px;
		font-weight: 600;
	}

	.qte-cases-status {
		margin: 0;
		font-size: 12px;
		color: var(--muted);
	}

	.qte-cases-summary {
		margin: 0;
		font-size: 14px;
		line-height: 20px;
		color: var(--muted);
	}

	.qte-cases-summary .mono {
		color: var(--text);
	}

	/* Desktop: one row per case, read left to right. */
	.qte-cases-head,
	.qte-case {
		display: grid;
		grid-template-columns: 96px 16px 112px 16px 64px 16px 112px 16px minmax(0, 1fr) 16px 140px;
		column-gap: 10px;
		align-items: center;
		padding: 0 12px;
	}

	.qte-cases-head {
		min-height: 28px;
		background: var(--surface-inset);
		border-bottom: 1px solid var(--border-strong);
		font-family: var(--font-mono);
		font-size: 10.5px;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--muted);
	}

	.qte-cases-list {
		display: grid;
		margin-top: -12px;
		border-radius: 2px;
	}

	.qte-cases-list:focus-visible {
		outline: none;
	}

	.qte-case {
		min-height: 62px;
		border-bottom: 1px solid var(--border);
		cursor: pointer;
		transition: background-color var(--qte-motion-fast) ease-out;
	}

	.qte-case:hover:not(.qte-run) {
		background: var(--surface-inset);
	}

	.qte-case.qte-run {
		background: var(--accent-tint);
	}

	.qte-cases-list:focus-visible .qte-case.qte-focus {
		box-shadow: inset 0 0 0 2px var(--accent);
	}

	.qte-big {
		font-size: 18px;
		color: var(--text);
	}

	.qte-bits {
		font-size: 11px;
		color: var(--muted);
	}

	.qte-arrow {
		color: var(--text);
		text-align: center;
	}

	.qte-c-step .mono {
		font-size: 14px;
	}

	.qte-lab {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	.qte-check {
		display: grid;
		font-size: 12.5px !important;
	}

	.qte-c-result {
		display: grid;
	}

	.qte-c-result strong {
		font-size: 14px;
		font-weight: 600;
		color: var(--text);
	}

	.qte-c-result.qte-fails strong {
		color: var(--muted);
	}

	.qte-c-result span {
		font-size: 11.5px;
		color: var(--muted);
	}

	.qte-cases-foot {
		margin: 0;
		font-size: 14px;
		color: var(--muted);
	}

	.qte-cases-foot .mono {
		color: var(--text);
	}

	/* Phone: stacked cards, this run first and open. */
	@container (max-width: 760px) {
		.qte-cases-head {
			display: none;
		}

		.qte-cases-list {
			gap: 8px;
			margin-top: 0;
		}

		.qte-case {
			grid-template-columns: 1fr auto;
			row-gap: 4px;
			min-height: 0;
			padding: 12px 16px;
			border: 1px solid var(--border);
			border-radius: 4px;
		}

		.qte-case.qte-run {
			order: -1;
			border-color: transparent;
		}

		.qte-arrow {
			display: none;
		}

		.qte-c-measured {
			grid-row: 1;
		}

		.qte-c-result {
			grid-row: 1;
			grid-column: 2;
			text-align: right;
		}

		.qte-c-result span {
			display: none;
		}

		.qte-c-step {
			display: none;
			grid-column: 1 / -1;
			grid-template-columns: 96px 1fr;
			gap: 8px;
		}

		.qte-case.qte-open .qte-c-step {
			display: grid;
		}

		.qte-lab {
			position: static;
			width: auto;
			height: auto;
			overflow: visible;
			clip-path: none;
			font-size: 13px;
			color: var(--muted);
		}
	}
</style>
