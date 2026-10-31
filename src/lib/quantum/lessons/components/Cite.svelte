<!--
	A source marker. Every factual claim in a lesson gets one. Sources live in
	content/citations.json. A source nobody has checked yet is shown as such,
	never silently presented as evidence (scripts/check-content.mjs fails on an
	unknown id, and on any unverified source once content is frozen).
-->
<script lang="ts">
	import citations from '../../content/citations.json';

	type Citation = { id: string; title: string; url: string | null; verified: boolean };

	let { id }: { id: string } = $props();
	let source = $derived(
		(citations.citations as Citation[]).find((c) => c.id === id) ?? {
			id,
			title: `Unknown source "${id}"`,
			url: null,
			verified: false
		}
	);
</script>

{#if source.verified && source.url}
	<a class="qte-cite" href={source.url} target="_blank" rel="external noopener" title={source.title}
		>[source]<span class="visually-hidden"> {source.title} (opens in a new tab)</span></a
	>
{:else}
	<span class="qte-cite qte-cite-pending" title="{source.title}: awaiting verification"
		>[source to be verified]</span
	>
{/if}

<style>
	.qte-cite {
		font-family: var(--font-mono);
		font-size: 0.75em;
		vertical-align: super;
		line-height: 0;
	}

	.qte-cite-pending {
		color: var(--accent-ink);
	}
</style>
