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
	let tip: HTMLSpanElement | undefined = $state();
	/** Sideways shift that keeps the open definition inside the viewport. */
	let shift = $state(0);
	$effect(() => {
		if (!open || !tip) {
			shift = 0;
			return;
		}
		const box = tip.getBoundingClientRect();
		const margin = 12;
		const over = box.right - (document.documentElement.clientWidth - margin);
		shift = over > 0 ? -Math.min(over, Math.max(0, box.left - margin)) : 0;
	});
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
		><span
			id="qte-term-{uid}"
			role="tooltip"
			class="qte-term-tip"
			class:qte-open={open}
			bind:this={tip}
			style:translate={shift ? `${shift}px 0` : undefined}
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

	/* Closed, the definition takes no space (so it can never push the page
	   sideways) but stays in the accessibility tree as the description. */
	.qte-term-tip {
		position: absolute;
		left: 0;
		top: calc(100% + 0.3rem);
		z-index: 5;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
		pointer-events: none;
	}

	.qte-term-tip.qte-open {
		width: max-content;
		max-width: min(22rem, calc(100vw - 24px));
		height: auto;
		overflow: visible;
		clip-path: none;
		white-space: normal;
		padding: 0.5rem 0.7rem;
		background: var(--surface);
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-xs);
		box-shadow: 0 4px 12px rgb(0 0 0 / 0.08);
		font-size: 0.85rem;
		line-height: 1.45;
		color: var(--text);
	}
</style>
