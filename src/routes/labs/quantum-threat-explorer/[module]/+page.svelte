<script lang="ts">
	import type { Component } from 'svelte';
	import { resolve } from '$app/paths';
	import SeoHead from '$lib/components/SeoHead.svelte';
	import { modulePath } from '$lib/quantum/modules';
	import Visual from '$lib/quantum/visuals/Visual.svelte';

	let { data } = $props();
	let m = $derived(data.module);

	// One .svx lesson per module, named by its slug. Modules without a lesson yet
	// show their placeholder visuals instead.
	const lessons = import.meta.glob('$lib/quantum/lessons/*.svx', { eager: true }) as Record<
		string,
		{ default: Component }
	>;
	let Lesson = $derived(
		Object.entries(lessons).find(([path]) => path.endsWith(`/${m.slug}.svx`))?.[1].default
	);
</script>

<SeoHead
	title="{m.title} | Quantum Threat Explorer | Axiom Verity"
	description={m.summary}
	path={modulePath(m.slug)}
/>

<article class="page">
	<section class="hero">
		<span class="eyebrow">Module {m.number} · about {m.minutes} minutes</span>
		<h1>{m.title}</h1>
		<p class="hero-copy">{m.summary}</p>
	</section>

	{#if Lesson}
		<div class="qte-lesson">
			<Lesson />
		</div>
	{:else}
		<section class="section callout" aria-labelledby="board-summary">
			<h2 id="board-summary" class="eyebrow">What this means for the board</h2>
			<p>
				Board summary to be written in phase 6. This module's core visual is
				<strong>{m.coreVisual.toLowerCase()}</strong>, and it supports learning outcomes
				<span class="mono">{m.outcomes.join(', ')}</span>.
			</p>
		</section>

		<section class="section" aria-labelledby="visuals-heading">
			<h2 id="visuals-heading">Visuals in this module</h2>
			<p class="section-lead">
				Placeholders until the finished artwork and interactive components arrive. Each one names
				what it must show.
			</p>
			<div class="visual-stack">
				{#each m.visuals as id (id)}
					<Visual {id} />
				{/each}
			</div>
		</section>
	{/if}

	<nav class="qte-button-row module-nav" aria-label="Module navigation">
		{#if data.previous}
			<a
				class="button-secondary"
				href={resolve('/labs/quantum-threat-explorer/[module]', { module: data.previous.slug })}
			>
				Previous: {data.previous.title}
			</a>
		{/if}
		{#if data.next}
			<a
				class="button"
				href={resolve('/labs/quantum-threat-explorer/[module]', { module: data.next.slug })}
			>
				Next: {data.next.title}
			</a>
		{/if}
	</nav>
</article>

<style>
	.visual-stack {
		display: grid;
		gap: 1.25rem;
	}

	.module-nav {
		justify-content: space-between;
	}

	/* Lesson prose: a readable measure, with interactive blocks allowed full width. */
	.qte-lesson {
		display: grid;
		gap: 1.25rem;
		min-width: 0;
	}

	.qte-lesson > :global(p),
	.qte-lesson > :global(ul),
	.qte-lesson > :global(ol) {
		max-width: var(--content-narrow);
	}

	.qte-lesson > :global(h2) {
		margin-top: 0.75rem;
	}
</style>
