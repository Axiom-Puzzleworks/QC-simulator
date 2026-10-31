<!--
	The final check: five questions across the key outcomes, then a plain-text
	summary to copy. Nothing is stored or sent; answers live only in this page.
-->
<script lang="ts">
	import { FINAL_QUIZ, quizScore, summaryText } from '../logic';

	const uid = $props.id();
	let answers: (number | undefined)[] = $state(FINAL_QUIZ.map(() => undefined));
	let submitted = $state(false);
	let score = $derived(quizScore(answers));
	let complete = $derived(answers.every((a) => a !== undefined));
	let copied = $state(false);

	async function copy() {
		try {
			await navigator.clipboard.writeText(summaryText(score));
			copied = true;
		} catch {
			copied = false;
		}
	}
</script>

<section class="panel qte-final" aria-labelledby="qte-final-{uid}">
	<h2 id="qte-final-{uid}">Final check</h2>
	<form
		onsubmit={(e) => {
			e.preventDefault();
			submitted = true;
		}}
	>
		{#each FINAL_QUIZ as q, i (q.id)}
			<fieldset>
				<legend>{i + 1}. {q.question}</legend>
				{#each q.options as option, j (j)}
					<label
						class:qte-right={submitted && option.correct}
						class:qte-wrong={submitted && answers[i] === j && !option.correct}
					>
						<input
							type="radio"
							name="qte-final-{uid}-{q.id}"
							value={j}
							bind:group={answers[i]}
							onchange={() => (submitted = false)}
						/>
						{option.label}
					</label>
				{/each}
				{#if submitted}
					<p class="qte-explain">
						<strong>{q.options[answers[i] ?? -1]?.correct ? 'Yes.' : 'Not quite.'}</strong>
						{q.explanation}
					</p>
				{/if}
			</fieldset>
		{/each}
		<div>
			<button class="button" type="submit" disabled={!complete}>Check my answers</button>
		</div>
	</form>
	{#if submitted}
		<div class="qte-summary" aria-live="polite">
			<p>
				<strong>You scored {score} of {FINAL_QUIZ.length}.</strong> Your summary, to paste into notes
				or a paper:
			</p>
			<pre class="mono">{summaryText(score)}</pre>
			<button class="button-secondary" type="button" onclick={copy}
				>{copied ? 'Copied' : 'Copy summary'}</button
			>
		</div>
	{/if}
</section>

<style>
	.qte-final {
		display: grid;
		gap: 0.8rem;
	}

	form {
		display: grid;
		gap: 1rem;
	}

	fieldset {
		display: grid;
		gap: 0.35rem;
		margin: 0;
		padding: 0;
		border: 0;
	}

	legend {
		font-weight: 600;
		margin-bottom: 0.3rem;
	}

	label {
		display: flex;
		gap: 0.5rem;
		align-items: baseline;
	}

	.qte-right {
		font-weight: 600;
	}

	.qte-wrong {
		color: var(--accent-ink);
	}

	.qte-explain {
		color: var(--muted);
		font-size: 0.9rem;
	}

	pre {
		white-space: pre-wrap;
		padding: 0.8rem;
		background: var(--surface-inset);
		border-radius: var(--radius-xs);
		font-size: 0.85rem;
	}
</style>
