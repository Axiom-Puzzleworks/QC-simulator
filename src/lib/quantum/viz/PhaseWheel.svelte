<!--
	Legend for the phase colour map: a ring coloured by phase, labelled at the
	quarter turns. Shown beside every chart that encodes phase as hue.
-->
<script lang="ts">
	import Visual from '../visuals/Visual.svelte';
	import { phaseToColour } from './colour';

	type Props = { size?: number };
	let { size = 96 }: Props = $props();

	const SEGMENTS = 72;
	const c = 60;
	const outer = 34;
	const inner = 22;

	// Phase 0 at the right, increasing anticlockwise, as on the complex plane.
	const point = (r: number, a: number): string =>
		`${(c + r * Math.cos(a)).toFixed(2)},${(c - r * Math.sin(a)).toFixed(2)}`;

	const segments = Array.from({ length: SEGMENTS }, (_, k) => {
		const a0 = (k / SEGMENTS) * 2 * Math.PI;
		const a1 = ((k + 1.05) / SEGMENTS) * 2 * Math.PI;
		return {
			d: `M${point(outer, a0)} L${point(outer, a1)} L${point(inner, a1)} L${point(inner, a0)} Z`,
			fill: phaseToColour((k + 0.5) * ((2 * Math.PI) / SEGMENTS))
		};
	});

	const labels = [
		{ text: '0', x: c + outer + 12, y: c + 4 },
		{ text: 'π/2', x: c, y: c - outer - 8 },
		{ text: 'π', x: c - outer - 12, y: c + 4 },
		{ text: '3π/2', x: c, y: c + outer + 16 }
	];
</script>

<figure class="qte-phase-wheel">
	<!-- The delivered, labelled phase key (phase-colour-map) once it exists;
	     until then the ring drawn here from the same colour map. -->
	<div class="qte-phase-art">
		<Visual
			id="phase-colour-map"
			alt="Phase colour key: a ring that turns from navy at 0 (right) through teal at π/2 (top), olive-ochre at π (left) and brick at 3π/2 (bottom), back to navy."
		>
			{#snippet fallback()}
				<svg
					width={size}
					height={size}
					viewBox="0 0 120 120"
					role="img"
					aria-label="Phase colour key: colour shows the phase of each amplitude, from 0 through π/2, π and 3π/2 back to 0"
				>
					{#each segments as s, i (i)}
						<path d={s.d} fill={s.fill} />
					{/each}
					{#each labels as l (l.text)}
						<text x={l.x} y={l.y} text-anchor="middle">{l.text}</text>
					{/each}
				</svg>
			{/snippet}
		</Visual>
	</div>
	<figcaption>Colour shows phase</figcaption>
</figure>

<style>
	.qte-phase-wheel {
		display: grid;
		justify-items: center;
		gap: 0.2rem;
		margin: 0;
	}

	text {
		font-family: var(--font-mono);
		font-size: 9px;
		fill: var(--muted);
	}

	.qte-phase-art {
		width: 96px;
	}

	figcaption {
		font-size: 12px;
		color: var(--muted);
	}
</style>
