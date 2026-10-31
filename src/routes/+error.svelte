<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
</script>

<svelte:head>
	<title>{page.status} · Quantum Threat Explorer</title>
</svelte:head>

<article class="page">
	<section class="hero">
		<span class="label">Error {page.status}</span>
		<h1>{page.status === 404 ? 'That page does not exist.' : 'Something went wrong.'}</h1>
		<p class="hero-copy">
			<a href={resolve('/')}>Return to the start of the explorer.</a>
		</p>
	</section>
</article>
