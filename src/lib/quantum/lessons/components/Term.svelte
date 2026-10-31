<!--
	A glossary term with its definition on hover, focus or tap. The definition
	is in the page (and the prerendered HTML) as an accessible description, so
	it does not depend on the pointer. Terms live in content/glossary.json;
	scripts/check-content.mjs fails on an unknown id.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import glossary from '../../content/glossary.json';

	type Props = { id: string; children?: Snippet };
	let { id, children }: Props = $props();

	const uid = $props.id();
	let entry = $derived(glossary.terms.find((t) => t.id === id));
	let open = $state(false);
</script>

{#if entry}
	<span class="qte-term-wrap">
		<button
			type="button"
			class="qte-term"
			aria-describedby="qte-term-{uid}"
			aria-expanded={open}
			onclick={() => (open = !open)}
			onmouseenter={() => (open = true)}
			onmouseleave={() => (open = false)}
			onfocus={() => (open = true)}
			onblur={() => (open = false)}
			onkeydown={(e) => {
				if (e.key === 'Escape') open = false;
			}}
			>{#if children}{@render children()}{:else}{entry.term.toLowerCase()}{/if}</button
		><span id="qte-term-{uid}" role="tooltip" class="qte-term-tip" class:qte-open={open}
			><strong>{entry.term}.</strong> {entry.definition}</span
		>
	</span>
{:else}
	<span class="qte-term-missing"
		>{#if children}{@render children()}{/if}</span
	>
{/if}

<style>
	.qte-term-wrap {
		position: relative;
		display: inline;
	}

	.qte-term {
		display: inline;
		padding: 0;
		border: 0;
		background: none;
		font: inherit;
		color: inherit;
		text-decoration: underline dotted var(--muted);
		text-underline-offset: 0.2em;
		cursor: help;
	}

	.qte-term:focus-visible {
		outline: 2px solid var(--navy);
		outline-offset: 2px;
	}

	.qte-term-tip {
		position: absolute;
		left: 0;
		top: calc(100% + 0.3rem);
		z-index: 5;
		width: max-content;
		max-width: min(22rem, 80vw);
		padding: 0.5rem 0.7rem;
		background: var(--surface);
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-xs);
		box-shadow: 0 4px 12px rgb(0 0 0 / 0.08);
		font-size: 0.85rem;
		line-height: 1.45;
		color: var(--text);
		/* Hidden visually until opened, but always in the accessibility tree. */
		clip-path: inset(50%);
		opacity: 0;
		pointer-events: none;
	}

	.qte-term-tip.qte-open {
		clip-path: none;
		opacity: 1;
	}
</style>
