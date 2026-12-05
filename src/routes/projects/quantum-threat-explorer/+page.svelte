<script lang="ts">
	import { resolve } from '$app/paths';
	import SeoHead from '$lib/components/SeoHead.svelte';
	import { EXPLORER_PATH, executiveMinutes, modules, totalMinutes } from '$lib/quantum/modules';
	import Visual from '$lib/quantum/visuals/Visual.svelte';

	const firstExecutive = modules.find((m) => m.executivePath)!;
</script>

<SeoHead
	title="Quantum Threat Explorer | Axiom Verity"
	description="Watch a simulated quantum computer break a tiny RSA key and shrink a symmetric key search, step by step, in your browser."
	path={EXPLORER_PATH}
/>

<article class="page">
	<section class="hero">
		<h1>Watch a quantum computer break a (tiny) RSA key.</h1>
		<p class="hero-copy">
			This explorer runs a real, if small, quantum computer simulation in your browser. You will
			factor a toy RSA key with Shor's algorithm, shrink a symmetric key search with Grover's
			algorithm, and see why the same trick at full scale matters to every bank.
		</p>
		<div class="qte-button-row">
			<a
				class="button"
				href={resolve('/projects/quantum-threat-explorer/[module]', {
					module: firstExecutive.slug
				})}
			>
				Executive path, about {executiveMinutes} minutes
			</a>
			<a
				class="button-secondary"
				href={resolve('/projects/quantum-threat-explorer/[module]', { module: modules[0].slug })}
			>
				Full journey, about {totalMinutes} minutes
			</a>
		</div>
		<Visual id="landing-hero" />
	</section>

	<section class="section" aria-labelledby="modules-heading">
		<h2 id="modules-heading">The journey</h2>
		<p class="section-lead">
			Eight short modules. The executive path covers modules 0, 5 and 7. Every module has a
			plain-English layer, with the mathematics one click away for those who want it.
		</p>
		<ol class="card-grid module-list">
			{#each modules as m (m.slug)}
				<li>
					<a
						class="card"
						href={resolve('/projects/quantum-threat-explorer/[module]', { module: m.slug })}
					>
						<Visual id="module-thumbnails" file="module-thumbnails-{m.number}" />
						<span class="eyebrow">
							Module {m.number} · {m.minutes} min{m.executivePath ? ' · executive path' : ''}
						</span>
						<h3>{m.title}</h3>
						<p>{m.summary}</p>
					</a>
				</li>
			{/each}
		</ol>
	</section>
</article>

<style>
	.module-list {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.module-list li {
		display: grid;
	}

	/* Thumbnails are small; keep their placeholders compact. */
	.module-list :global(.qte-visual-placeholder) {
		min-height: 5rem;
	}

	.module-list :global(.qte-visual-placeholder .qte-visual-purpose),
	.module-list :global(.qte-visual-placeholder .qte-visual-meta) {
		display: none;
	}
</style>
