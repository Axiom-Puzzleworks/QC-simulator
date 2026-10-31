<!--
	Modular arithmetic as a clock with n hours: multiply, then keep only the
	position on the dial. Raising a number to a power is repeated
	multiplication, one hop around the dial per step.
-->
<script lang="ts">
	import type { PowerStep } from '../logic';

	type Props = { n: number; steps: PowerStep[]; title: string };
	let { n, steps, title }: Props = $props();

	const C = 140;
	const R = 110;
	const pos = (v: number, r = R): [number, number] => {
		const a = (v / n) * 2 * Math.PI - Math.PI / 2;
		return [C + r * Math.cos(a), C + r * Math.sin(a)];
	};
	let drawable = $derived(n <= 40);
	let path = $derived(steps.map((s) => s.value));
</script>

<figure class="qte-dial">
	<figcaption>{title}</figcaption>
	{#if drawable}
		<svg viewBox="0 0 280 280" role="img" aria-label="{title}: {path.join(', then ')}">
			<circle class="qte-face" cx={C} cy={C} r={R} />
			{#each Array.from({ length: n }, (_, v) => v) as v (v)}
				{@const [x, y] = pos(v)}
				{@const [lx, ly] = pos(v, R + 15)}
				<circle
					class="qte-tick"
					class:qte-on={path.includes(v)}
					cx={x}
					cy={y}
					r={path.includes(v) ? 5 : 2.5}
				/>
				{#if n <= 24 || path.includes(v) || v % 5 === 0}
					<text x={lx} y={ly + 4} text-anchor="middle" class:qte-on-label={path.includes(v)}
						>{v}</text
					>
				{/if}
			{/each}
			{#each path.slice(1) as v, i (i)}
				{@const [x1, y1] = pos(path[i])}
				{@const [x2, y2] = pos(v)}
				<line class="qte-hop" {x1} {y1} {x2} {y2} />
			{/each}
			{#if path.length}
				{@const [sx, sy] = pos(path[0])}
				{@const [ex, ey] = pos(path[path.length - 1])}
				<circle class="qte-start" cx={sx} cy={sy} r="7" />
				<circle class="qte-end" cx={ex} cy={ey} r="7" />
			{/if}
		</svg>
	{/if}
	<ol class="qte-steps mono">
		{#each steps as s (s.power)}
			<li>
				{#if s.power === 1}
					start at {s.value}
				{:else}
					{s.previous} × {steps[0].product} = {s.product} → {s.value}
				{/if}
			</li>
		{/each}
	</ol>
</figure>

<style>
	.qte-dial {
		display: grid;
		gap: 0.5rem;
		margin: 0;
		padding: 1rem;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: var(--radius-md);
	}

	figcaption {
		font-family: var(--font-serif);
		font-size: 1.1rem;
		font-weight: 600;
	}

	svg {
		display: block;
		width: 100%;
		max-width: 18rem;
		height: auto;
	}

	.qte-face {
		fill: none;
		stroke: var(--border);
	}

	.qte-tick {
		fill: var(--border-strong);
	}

	.qte-tick.qte-on {
		fill: var(--navy);
	}

	text {
		font-family: var(--font-mono);
		font-size: 10px;
		fill: var(--muted);
	}

	.qte-on-label {
		fill: var(--text);
		font-weight: 700;
	}

	.qte-hop {
		stroke: var(--navy);
		stroke-width: 1.5;
	}

	.qte-start {
		fill: none;
		stroke: var(--navy);
		stroke-width: 2;
	}

	.qte-end {
		fill: none;
		stroke: var(--accent);
		stroke-width: 2.5;
	}

	.qte-steps {
		display: grid;
		gap: 0.15rem;
		margin: 0;
		padding-left: 1.2rem;
		font-size: 0.85rem;
	}
</style>
