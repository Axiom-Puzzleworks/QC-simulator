<!--
	LOCAL STAND-IN for the Axiom-verity.com SeoHead component. NOT PORTED.

	It has the same import path ($lib/components/SeoHead.svelte) and the same
	props as the site's component, so explorer pages port without any change.
	The real component also emits canonical, Open Graph, Twitter and
	BreadcrumbList JSON-LD tags. This stand-in emits only what a local build
	needs; it ignores jsonLd because rendering JSON-LD requires {@html}, which
	this repository forbids. See docs/PORTING.md section 4.
-->
<script lang="ts">
	type Props = {
		title: string;
		description: string;
		path: string;
		ogImagePath?: string;
		jsonLd?: Record<string, unknown>[];
	};

	// jsonLd is accepted so the interface matches the site's component, but the
	// stand-in does not render it (that needs {@html}, which is forbidden here).
	// eslint-disable-next-line svelte/no-unused-props
	let { title, description, path, ogImagePath }: Props = $props();
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<link rel="canonical" href="https://axiom-verity.com{path}" />
	{#if ogImagePath}
		<meta property="og:image" content="https://axiom-verity.com{ogImagePath}" />
	{/if}
</svelte:head>
