<!-- LOCAL STAND-IN for the site's error page. NOT PORTED. -->
<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
</script>

<svelte:head>
	<title>{page.status} | Quantum Threat Explorer</title>
</svelte:head>

<article class="page">
	<section class="hero">
		<span class="eyebrow">Error {page.status}</span>
		<h1>{page.status === 404 ? 'That page does not exist.' : 'Something went wrong.'}</h1>
		<p class="hero-copy">
			<a href={resolve('/projects/quantum-threat-explorer')}>Return to the start of the explorer.</a
			>
		</p>
	</section>
</article>
