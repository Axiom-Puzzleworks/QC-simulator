<!--
	A one-question self-check at the end of a module. Nothing is recorded or
	sent anywhere; it only tells the visitor whether they have the idea.
-->
<script lang="ts">
	type Option = { label: string; correct?: boolean; explanation: string };
	type Props = { question: string; options: Option[] };

	let { question, options }: Props = $props();

	const uid = $props.id();
	let chosen: number | undefined = $state();
	let picked = $derived(chosen === undefined ? undefined : options[chosen]);
</script>

<section class="panel qte-selfcheck" aria-labelledby="qte-check-{uid}">
	<h2 id="qte-check-{uid}" class="eyebrow">Check your understanding</h2>
	<fieldset>
		<legend>{question}</legend>
		{#each options as option, i (i)}
			<label class:qte-chosen={chosen === i}>
				<input type="radio" name="qte-check-{uid}" value={i} bind:group={chosen} />
				{option.label}
			</label>
		{/each}
	</fieldset>
	<p class="qte-feedback" aria-live="polite">
		{#if picked}
			<strong>{picked.correct ? 'Yes.' : 'Not quite.'}</strong>
			{picked.explanation}
		{/if}
	</p>
</section>

<style>
	.qte-selfcheck {
		display: grid;
		gap: 0.6rem;
	}

	/* The site styles every .panel h2 as a heading (1.5rem); this one is a label. */
	h2.eyebrow {
		margin: 0;
		font-size: var(--t-label, var(--text-label));
	}

	fieldset {
		display: grid;
		gap: 0.4rem;
		margin: 0;
		padding: 0;
		border: 0;
	}

	legend {
		margin-bottom: 0.4rem;
		font-weight: 600;
	}

	label {
		display: flex;
		gap: 0.5rem;
		align-items: baseline;
		padding: 0.45rem 0.6rem;
		border: 1px solid var(--border);
		border-radius: var(--radius-xs);
		cursor: pointer;
	}

	label.qte-chosen {
		border-color: var(--accent);
		background: var(--accent-tint);
	}

	.qte-feedback {
		min-height: 1.5em;
	}
</style>
