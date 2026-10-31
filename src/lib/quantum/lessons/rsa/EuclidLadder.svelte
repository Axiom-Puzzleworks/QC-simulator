<!--
	How the private exponent d is found, built to visuals/specs/m2-euclid-ladder.md:
	the extended Euclidean algorithm as a ladder, one division per rung,
	stepped through with Next step and Back (or the arrow keys). Done rungs are
	white, the current rung has the gold tint, and later rungs are dashed. After
	the last rung, the working back gives d, with its check.
-->
<script lang="ts">
	import { extendedGcd } from '../../algorithms/number-theory';

	type Props = { e: number; phi: number };
	let { e, phi }: Props = $props();

	let result = $derived(extendedGcd(e, phi));
	let d = $derived(((result.x % phi) + phi) % phi);
	let total = $derived(result.steps.length);
	let step = $state(1);
	// A new key starts the ladder again.
	$effect(() => {
		void total;
		void e;
		void phi;
		step = 1;
	});
	let done = $derived(step >= total);

	let workingBack = $derived(
		`${e} × ${result.x < 0 ? `(−${-result.x})` : result.x} ${result.y < 0 ? '−' : '+'} ${Math.abs(result.y)} × ${phi} = 1`
	);

	function onkeydown(ev: KeyboardEvent) {
		if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') step = Math.min(total, step + 1);
		else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') step = Math.max(1, step - 1);
		else return;
		ev.preventDefault();
	}
</script>

<section class="qte-ladder-wrap" aria-labelledby="qte-ladder-title">
	<header>
		<h3 id="qte-ladder-title">Finding d: the inverse of e = {e}, mod {phi}</h3>
		<p class="qte-ladder-status mono" aria-live="polite">Step {step} of {total}</p>
	</header>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
	<ol
		class="qte-ladder"
		tabindex="0"
		aria-label="The divisions, one per rung. Use the arrow keys to step through them."
		{onkeydown}
	>
		{#each result.steps as s, i (i)}
			<li
				class:qte-current={i + 1 === step}
				class:qte-later={i + 1 > step}
				style:margin-left="calc({i} * var(--qte-rung-indent))"
			>
				<span class="qte-rung-n">{i + 1}</span>
				<span>{s.a} ÷ {s.b}</span>
				<span>quotient {s.quotient}</span>
				<span>remainder {s.remainder}</span>
			</li>
		{/each}
	</ol>
	{#if done}
		<div class="qte-ladder-result">
			<p class="mono">Working back: {workingBack}, so <strong>d = {d}</strong></p>
			<p class="mono qte-check">
				Check: {e} × {d} = {e * d} = 1 mod {phi}
			</p>
		</div>
	{:else}
		<p class="qte-ladder-hint">Divide, keep the remainder, and repeat until the remainder is 0.</p>
	{/if}
	<div class="qte-ladder-buttons">
		<button
			class="button-secondary"
			type="button"
			disabled={step <= 1}
			onclick={() => (step = Math.max(1, step - 1))}>Back</button
		>
		<button class="button" type="button" onclick={() => (step = done ? 1 : step + 1)}
			>{done ? 'Start again' : 'Next step'}</button
		>
	</div>
</section>

<style>
	.qte-ladder-wrap {
		--qte-rung-indent: 24px;
		container-type: inline-size;
		display: grid;
		gap: 12px;
		padding: 16px;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: 6px;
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

	.qte-ladder-status {
		margin: 0;
		font-size: 12px;
		color: var(--muted);
	}

	.qte-ladder {
		display: grid;
		gap: 6px;
		margin: 0;
		padding: 0;
		list-style: none;
		border-radius: 2px;
	}

	.qte-ladder:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 4px;
	}

	/* Each rung: 40 px, mono 14, stepped right of the one above. */
	.qte-ladder li {
		display: grid;
		grid-template-columns: 1.5rem 4.5rem 7.5rem 8rem;
		align-items: center;
		max-width: 28rem;
		min-height: 40px;
		padding: 0 12px;
		background: var(--surface);
		border: 1px solid var(--border-strong);
		border-radius: 4px;
		font-family: var(--font-mono);
		font-size: 14px;
		color: var(--text);
		transition:
			background-color var(--qte-motion-fast) ease-out,
			border-color var(--qte-motion-fast) ease-out;
	}

	.qte-rung-n {
		font-size: 12px;
		color: var(--muted);
	}

	.qte-ladder li.qte-current {
		background: var(--accent-tint);
		border-color: transparent;
	}

	/* Later rungs: dashed, in muted ink. The spec's paler text would fail the
	   4.5:1 contrast its own checklist requires, so the dashes carry "not yet". */
	.qte-ladder li.qte-later {
		border: 1px dashed var(--border-strong);
		color: var(--muted);
	}

	.qte-ladder-hint {
		margin: 0;
		font-size: 14px;
		color: var(--muted);
	}

	.qte-ladder-result {
		display: grid;
		gap: 4px;
		animation: qte-result-in 400ms ease-out;
	}

	.qte-ladder-result p {
		margin: 0;
		font-size: 14px;
	}

	.qte-check {
		color: var(--muted);
	}

	.qte-ladder-buttons {
		display: flex;
		justify-content: flex-end;
		gap: 8px;
	}

	@keyframes qte-result-in {
		from {
			opacity: 0;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.qte-ladder-result {
			animation: none;
		}
	}

	@container (max-width: 520px) {
		.qte-ladder-wrap {
			--qte-rung-indent: 12px;
		}

		.qte-ladder li {
			grid-template-columns: 1.25rem 4rem 1fr;
			font-size: 13px;
		}

		.qte-ladder li span:last-child {
			grid-column: 3;
		}

		.qte-ladder-buttons > * {
			flex: 1;
		}
	}
</style>
