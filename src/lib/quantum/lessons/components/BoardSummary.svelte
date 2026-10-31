<!--
	The board-register summary that opens every module: the implication first,
	in a few short sentences (the site's layered-depth pattern, editorial guide
	section 1). The label is a functional heading, not decoration.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();
	const uid = $props.id();
	const id = `qte-board-${uid}`;
</script>

<section class="callout qte-board" aria-labelledby={id}>
	<h2 {id} class="eyebrow">What this means for the board</h2>
	<div class="qte-board-body">{@render children()}</div>
</section>

<style>
	.qte-board {
		display: grid;
		gap: 0.5rem;
	}

	.qte-board-body {
		display: grid;
		gap: 0.6rem;
		font-size: 1.05rem;
	}
</style>
