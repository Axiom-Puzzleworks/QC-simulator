<!--
	LOCAL STAND-IN for the Axiom-verity.com root layout. NOT PORTED.

	On the live site, its own +layout.svelte supplies the skip link, sticky
	masthead, breadcrumb and footer around every page, including the explorer.
	This plain version only stands in for them, so the explorer can be seen
	locally inside something shaped like the site. See docs/PORTING.md.
-->
<script lang="ts">
	import './site-standin.css';
	import { resolve } from '$app/paths';

	let { children } = $props();
</script>

<a class="skip-link" href="#main-content">Skip to content</a>

<header class="standin-masthead">
	<div class="standin-inner">
		<a class="standin-wordmark" href={resolve('/labs/quantum-threat-explorer')}>
			Axiom <span>Verity</span>
		</a>
		<p class="mono">Local stand-in for the site masthead</p>
	</div>
</header>

<main id="main-content">
	{@render children()}
</main>

<footer class="standin-footer">
	<div class="standin-inner">
		<p class="mono">Local build · not yet published on Axiom-verity.com</p>
	</div>
</footer>

<style>
	.standin-masthead {
		border-top: 3px solid var(--navy);
		border-bottom: 1px solid var(--border);
		background: rgba(247, 247, 245, 0.96);
	}

	.standin-inner {
		width: min(calc(100% - 2rem), var(--content-width));
		margin: 0 auto;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem 1.5rem;
		padding: 0.6rem 0;
		color: var(--muted);
		font-size: 0.8rem;
	}

	.standin-wordmark {
		font-family: var(--font-serif);
		font-size: 1.2rem;
		font-weight: 600;
		color: var(--text);
		text-decoration: none;
	}

	.standin-wordmark span {
		color: var(--accent-ink);
	}

	.standin-footer {
		border-top: 1px solid var(--border);
	}

	.standin-footer .standin-inner {
		padding: 1.5rem 0 2.5rem;
	}
</style>
