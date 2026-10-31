<!--
	The small phase key (40 px) at the top right of every phase-coloured chart,
	so hue is explained where it is used (chart style sheet, section 2). It is
	decorative: the summary, tooltip and table give every phase in words. The
	labelled 96 px wheel (PhaseWheel) appears once per page.
-->
<script lang="ts">
	import { assetUrl } from '../visuals/registry';
	import { phaseToColour } from './colour';

	const src = assetUrl('phase-colour-map');
	const SEGMENTS = 48;
	const point = (r: number, a: number) =>
		`${(20 + r * Math.cos(a)).toFixed(2)},${(20 - r * Math.sin(a)).toFixed(2)}`;
	const segments = Array.from({ length: SEGMENTS }, (_, k) => {
		const a0 = (k / SEGMENTS) * 2 * Math.PI;
		const a1 = ((k + 1.05) / SEGMENTS) * 2 * Math.PI;
		return {
			d: `M${point(18, a0)} L${point(18, a1)} L${point(11, a1)} L${point(11, a0)} Z`,
			fill: phaseToColour((k + 0.5) * ((2 * Math.PI) / SEGMENTS))
		};
	});
</script>

{#if src}
	<img class="qte-phase-key" {src} alt="" width="40" height="40" />
{:else}
	<svg class="qte-phase-key" viewBox="0 0 40 40" width="40" height="40" aria-hidden="true">
		{#each segments as s, i (i)}<path d={s.d} fill={s.fill} />{/each}
	</svg>
{/if}

<style>
	.qte-phase-key {
		display: block;
		width: 40px;
		height: 40px;
		flex: none;
	}
</style>
