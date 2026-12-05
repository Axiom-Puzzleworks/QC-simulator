<!--
	The explorer's own shell. PORTED to the same path in the site repository.

	Everything inside sits in a .qte element: the explorer's tokens and utility
	classes are scoped to it, so nothing here can restyle the rest of the site.
	Shared layout classes (.page, .hero, .section ...) come from the site's
	stylesheet, or locally from the stand-in. See docs/PORTING.md section 4.
-->
<script lang="ts">
	import '$lib/quantum/tokens.css';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { modules } from '$lib/quantum/modules';
	import Visual from '$lib/quantum/visuals/Visual.svelte';

	let { children } = $props();

	let current = $derived(page.params.module);
</script>

<div class="qte">
	<div class="qte-header">
		<div class="qte-header-inner">
			<a class="qte-wordmark" href={resolve('/projects/quantum-threat-explorer')}>
				<Visual id="brand-mark" alt="Quantum Threat Explorer">
					{#snippet fallback()}
						<span class="qte-wordmark-text">Quantum Threat <em>Explorer</em></span>
					{/snippet}
				</Visual>
			</a>
			<p class="qte-honest-label">Simulated on your device. No quantum hardware involved.</p>
		</div>
		<nav class="qte-rail" aria-label="Explorer modules">
			<ol>
				{#each modules as m (m.slug)}
					<li>
						<a
							href={resolve('/projects/quantum-threat-explorer/[module]', { module: m.slug })}
							aria-current={current === m.slug ? 'page' : undefined}
						>
							<span class="mono">{m.number}</span>
							<span class="qte-rail-title">{m.title}</span>
						</a>
					</li>
				{/each}
			</ol>
		</nav>
	</div>

	{@render children()}

	<p class="qte-footnote">
		Quantum Threat Explorer is a learning aid. It runs a classical simulation of a small, noise-free
		quantum computer in your browser and sends nothing anywhere.
	</p>
</div>

<style>
	.qte-header {
		background: var(--surface);
		border-bottom: 1px solid var(--border);
	}

	.qte-header-inner {
		width: min(calc(100% - 2rem), var(--content-width));
		margin: 0 auto;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem 1.5rem;
		padding: 0.75rem 0;
	}

	.qte-wordmark {
		display: block;
		width: 16rem;
		text-decoration: none;
	}

	/* Text stand-in until the brand-mark asset is delivered by Cowork. */
	.qte-wordmark-text {
		font-family: var(--font-serif);
		font-size: 1.35rem;
		font-weight: 600;
		color: var(--text);
		white-space: nowrap;
	}

	/* Gold ink, not the lighter accent: the accent fails AA for text this size. */
	.qte-wordmark-text em {
		font-style: normal;
		color: var(--accent-ink);
	}

	.qte-honest-label {
		font-family: var(--font-mono);
		font-size: var(--text-label);
		color: var(--muted);
	}

	.qte-rail {
		border-top: 1px solid var(--border);
		overflow-x: auto;
	}

	.qte-rail ol {
		width: min(calc(100% - 2rem), var(--content-width));
		margin: 0 auto;
		padding: 0;
		list-style: none;
		display: flex;
		gap: 0.25rem;
	}

	.qte-rail a {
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

	.qte-rail a:hover {
		color: var(--text);
	}

	.qte-rail a[aria-current='page'] {
		color: var(--text);
		border-bottom-color: var(--accent);
	}

	.qte-rail .mono {
		color: var(--accent-ink);
	}

	@media (max-width: 860px) {
		.qte-rail-title {
			display: none;
		}
	}

	.qte-footnote {
		width: min(calc(100% - 2rem), var(--content-width));
		margin: 0 auto 2rem;
		color: var(--muted);
		font-size: var(--text-small);
	}
</style>
