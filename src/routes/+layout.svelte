<script lang="ts">
	import '$lib/quantum/base.css';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { modules } from '$lib/quantum/modules';
	import Visual from '$lib/quantum/visuals/Visual.svelte';

	let { children } = $props();

	let currentSlug = $derived(page.params.slug);
</script>

<a class="skip-link" href="#main-content">Skip to content</a>

<header class="shell-header">
	<div class="shell-inner">
		<a class="wordmark" href={resolve('/')} aria-label="Quantum Threat Explorer, home">
			<Visual id="brand-mark" alt="Quantum Threat Explorer">
				{#snippet fallback()}
					<span class="wordmark-text">Quantum Threat <em>Explorer</em></span>
				{/snippet}
			</Visual>
		</a>
		<p class="honest-label">Simulated on your device. No quantum hardware involved.</p>
	</div>
	<nav class="progress-rail" aria-label="Modules">
		<ol>
			{#each modules as m (m.slug)}
				<li>
					<a
						href={resolve('/modules/[slug]', { slug: m.slug })}
						aria-current={currentSlug === m.slug ? 'page' : undefined}
					>
						<span class="mono">{m.number}</span>
						<span class="rail-title">{m.title}</span>
					</a>
				</li>
			{/each}
		</ol>
	</nav>
</header>

<main id="main-content">
	{@render children()}
</main>

<footer class="shell-footer">
	<div class="shell-inner">
		<p>
			Quantum Threat Explorer is a learning aid. It runs a classical simulation of a small,
			noise-free quantum computer in your browser and sends nothing anywhere.
		</p>
		<p class="mono">Staging build · not yet published on Axiom-verity.com</p>
	</div>
</footer>

<style>
	.shell-header {
		position: sticky;
		top: 0;
		z-index: 5;
		background: rgba(247, 247, 245, 0.96);
		border-bottom: 1px solid var(--border);
	}

	.shell-inner {
		width: min(calc(100% - 2rem), var(--content-width));
		margin: 0 auto;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem 1.5rem;
		padding: 0.75rem 0;
	}

	.wordmark {
		display: block;
		width: 16rem;
		text-decoration: none;
	}

	/* Text stand-in until the brand-mark asset is delivered by Cowork. */
	.wordmark-text {
		font-family: var(--font-serif);
		font-size: 1.35rem;
		font-weight: 600;
		color: var(--text);
		white-space: nowrap;
	}

	/* Gold-ink, not the lighter accent: the accent fails AA for text this size. */
	.wordmark-text em {
		font-style: normal;
		color: var(--accent-ink);
	}

	.honest-label {
		font-family: var(--font-mono);
		font-size: var(--text-label);
		color: var(--muted);
	}

	.progress-rail {
		border-top: 1px solid var(--border);
		overflow-x: auto;
	}

	.progress-rail ol {
		width: min(calc(100% - 2rem), var(--content-width));
		margin: 0 auto;
		padding: 0;
		list-style: none;
		display: flex;
		gap: 0.25rem;
	}

	.progress-rail a {
		display: flex;
		gap: 0.4rem;
		align-items: baseline;
		padding: 0.55rem 0.6rem;
		color: var(--muted);
		font-size: var(--text-small);
		text-decoration: none;
		white-space: nowrap;
		border-bottom: 2px solid transparent;
	}

	.progress-rail a:hover {
		color: var(--text);
	}

	.progress-rail a[aria-current='page'] {
		color: var(--text);
		border-bottom-color: var(--accent);
	}

	.progress-rail .mono {
		color: var(--accent-ink);
	}

	@media (max-width: 860px) {
		.rail-title {
			display: none;
		}
	}

	.shell-footer {
		border-top: 1px solid var(--border);
		color: var(--muted);
		font-size: var(--text-small);
	}

	.shell-footer .shell-inner {
		display: grid;
		gap: 0.4rem;
		padding: 1.5rem 0 2.5rem;
	}
</style>
