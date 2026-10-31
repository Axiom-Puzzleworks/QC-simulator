<script lang="ts">
	import type { Snippet } from 'svelte';
	import { aspectRatio, assetUrl, getVisual, specUrl } from './registry';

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
	<p class="visual-missing" role="alert">Unknown visual id: <code>{id}</code></p>
{:else if asset}
	<img class="visual-asset" src={asset} alt={alt ?? entry.title} />
{:else if fallback}
	{@render fallback()}
{:else}
	<figure class="visual-placeholder" style:aspect-ratio={ratio} data-visual-id={entry.id}>
		{#if spec}
			<img class="visual-spec" src={spec} alt="Design mockup for {entry.title}" />
		{/if}
		<figcaption>
			<span class="label">
				{entry.delivery === 'spec' ? 'Interactive, to be built' : 'Artwork to come'} · design {statusText[
					entry.status
				] ?? entry.status}
			</span>
			<strong>{entry.title}</strong>
			<span class="purpose">{entry.purpose}</span>
			<span class="meta mono">{entry.id} · {entry.size}</span>
		</figcaption>
	</figure>
{/if}

<style>
	.visual-asset {
		display: block;
		width: 100%;
		height: auto;
	}

	.visual-placeholder {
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
			var(--qte-placeholder-stripe) 14px 28px
		);
	}

	.visual-spec {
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

	.purpose {
		color: var(--muted);
		font-size: var(--text-small);
	}

	.meta {
		color: var(--muted);
		font-size: 0.78rem;
	}

	.visual-missing {
		color: #8a1c1c;
	}
</style>
