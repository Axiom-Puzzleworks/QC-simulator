<!--
	"Show me the maths": the practitioner layer, collapsed by default. A native
	<details> element, so it opens without JavaScript and its content is in the
	prerendered HTML. Nothing in the plain-English layer depends on it.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';

	type Props = { title?: string; children: Snippet };
	let { title = 'Show me the maths', children }: Props = $props();
</script>

<details class="qte-maths">
	<summary>{title}</summary>
	<div class="qte-maths-body">{@render children()}</div>
</details>

<style>
	.qte-maths {
		border: 1px solid var(--border);
		border-radius: var(--radius-md);
		background: var(--surface);
	}

	summary {
		padding: 0.7rem 1rem;
		font-weight: 600;
		cursor: pointer;
		color: var(--navy);
	}

	.qte-maths-body {
		display: grid;
		gap: 0.75rem;
		padding: 0 1rem 1rem;
		max-width: var(--content-narrow);
	}

	.qte-maths-body :global(math[display='block']) {
		margin: 0.5rem 0;
		font-size: 1.1em;
	}
</style>
