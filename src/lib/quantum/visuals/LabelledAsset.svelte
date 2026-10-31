<!--
	A delivered artwork with its labels drawn on top as real text. The labels
	scale with the image: font sizes are expressed as a share of the image's
	width (container query units), so a label stays in place at any width.
	The image's alternative text must already say what the labels say, so the
	labels themselves are hidden from screen readers to avoid reading twice.
-->
<script lang="ts">
	import type { LabelSheet } from './labels';

	type Props = { src: string; alt: string; sheet?: LabelSheet };
	let { src, alt, sheet }: Props = $props();

	const shift = { start: '0%', middle: '-50%', end: '-100%' } as const;
</script>

{#if sheet}
	<figure class="qte-labelled" style:aspect-ratio="{sheet.width} / {sheet.height}">
		<img {src} {alt} />
		<div class="qte-labels" aria-hidden="true">
			{#each sheet.labels as label, i (i)}
				<span
					class="qte-label qte-label-{label.style ?? 'label'}"
					style:left="{(label.x / sheet.width) * 100}%"
					style:top="{(label.y / sheet.height) * 100}%"
					style:font-size="{((label.size ?? 14) / sheet.width) * 100}cqw"
					style:transform="translate({shift[label.align ?? 'start']}, -85%)">{label.text}</span
				>
			{/each}
		</div>
	</figure>
{:else}
	<img class="qte-plain" {src} {alt} />
{/if}

<style>
	.qte-labelled {
		position: relative;
		margin: 0;
		container-type: inline-size;
	}

	img {
		display: block;
		width: 100%;
		height: 100%;
	}

	.qte-plain {
		height: auto;
	}

	.qte-labels {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}

	.qte-label {
		position: absolute;
		white-space: nowrap;
		line-height: 1;
		color: var(--text, #10233a);
	}

	.qte-label-title {
		font-family: var(--font-serif, Georgia, serif);
		font-weight: 600;
	}

	.qte-label-label {
		font-family: var(--font-sans, system-ui, sans-serif);
		color: var(--muted, #4a5a72);
	}

	.qte-label-number {
		font-family: var(--font-mono, ui-monospace, monospace);
	}
</style>
