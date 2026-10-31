<script lang="ts">
	import type { Snippet } from 'svelte';
	import LabelledAsset from './LabelledAsset.svelte';
	import { aspectRatio, assetUrl, getVisual, labelsFor, specUrl } from './registry';

	type Props = {
		/** A visual id from visuals/manifest.json. */
		id: string;
		/** For icon sets with several files, the file name without extension. */
		file?: string;
		/** Alternative text for a delivered asset. Defaults to the manifest title. */
		alt?: string;
		/** Rendered instead of the striped placeholder until the asset is delivered. */
		fallback?: Snippet;
	};

	let { id, file, alt, fallback }: Props = $props();

	let entry = $derived(getVisual(id));
	let fileName = $derived(file ?? id);
	let asset = $derived(entry?.delivery === 'asset' ? assetUrl(fileName) : undefined);
	let spec = $derived(specUrl(fileName));
	let ratio = $derived(entry ? aspectRatio(entry.size) : undefined);

	const statusText: Record<string, string> = {
		placeholder: 'not started',
		'in-progress': 'in progress',
		'draft-for-review': 'draft for review',
		approved: 'approved'
	};
</script>

{#if !entry}
	<p class="qte-visual-missing" role="alert">Unknown visual id: <code>{id}</code></p>
{:else if asset}
	<LabelledAsset src={asset} alt={alt ?? entry.title} sheet={labelsFor(fileName)} />
{:else if fallback}
	{@render fallback()}
{:else}
	<figure class="qte-visual-placeholder" style:aspect-ratio={ratio} data-visual-id={entry.id}>
		{#if spec}
			<img class="qte-visual-spec" src={spec} alt="Design mockup for {entry.title}" />
		{/if}
		<figcaption>
			<span class="eyebrow">
				{entry.delivery === 'spec' ? 'Interactive, to be built' : 'Artwork to come'} · design {statusText[
					entry.status
				] ?? entry.status}
			</span>
			<strong>{entry.title}</strong>
			<span class="qte-visual-purpose">{entry.purpose}</span>
			<span class="qte-visual-meta mono">{entry.id} · {entry.size}</span>
		</figcaption>
	</figure>
{/if}

<style>
	.qte-visual-placeholder {
		position: relative;
		display: grid;
		align-content: end;
		min-height: 9rem;
		margin: 0;
		overflow: hidden;
		border: 1px dashed var(--border-strong);
		border-radius: var(--radius-md);
		background: repeating-linear-gradient(
			135deg,
			var(--surface) 0 14px,
			var(--qte-placeholder-stripe, rgba(14, 42, 74, 0.05)) 14px 28px
		);
	}

	.qte-visual-spec {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: contain;
		opacity: 0.9;
	}

	figcaption {
		position: relative;
		display: grid;
		gap: 0.25rem;
		margin: 0.75rem;
		padding: 0.75rem 0.9rem;
		max-width: 36rem;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: var(--radius-xs);
	}

	.qte-visual-purpose {
		color: var(--muted);
		font-size: var(--text-small);
	}

	.qte-visual-meta {
		color: var(--muted);
		font-size: 0.78rem;
	}

	.qte-visual-missing {
		color: #8a1c1c;
	}
</style>
