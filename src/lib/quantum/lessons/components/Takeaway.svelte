<!-- "What this means for you": the card that closes every module (DESIGN.md section 3.1). -->
<script lang="ts">
	import type { Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();
	const uid = $props.id();
	const id = `qte-takeaway-${uid}`;
</script>

<section class="panel qte-takeaway" aria-labelledby={id}>
	<h2 {id} class="eyebrow">What this means for you</h2>
	<div class="qte-takeaway-body">{@render children()}</div>
</section>

<style>
	.qte-takeaway {
		display: grid;
		gap: 0.5rem;
	}

	/* The site styles every .panel h2 as a heading (1.5rem); this one is a label. */
	h2.eyebrow {
		margin: 0;
		font-size: var(--t-label, var(--text-label));
	}

	.qte-takeaway-body {
		display: grid;
		gap: 0.5rem;
	}
</style>
