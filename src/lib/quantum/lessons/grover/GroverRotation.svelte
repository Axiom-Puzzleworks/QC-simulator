<!--
	Grover's algorithm as a rotation in two dimensions: one axis is "every wrong
	key", the other is "the right key". The state starts almost flat on the
	first axis and each iteration turns it by the same angle towards the
	second. Turn too far and it swings past.
-->
<script lang="ts">
	import { rotationAngle } from '../../algorithms/grover';

	type Props = { N: number; iterations: number; M?: number };
	let { N, iterations, M = 1 }: Props = $props();

	const R = 150;
	const CX = 170;
	const CY = 175;

	let theta = $derived(rotationAngle(N, M));
	let angle = $derived((2 * iterations + 1) * theta);
	let degrees = $derived((angle * 180) / Math.PI);
	let trail = $derived(
		Array.from({ length: iterations }, (_, k) => (2 * k + 1) * theta).filter((a) => a <= Math.PI)
	);
	const at = (a: number, r = R): [number, number] => [CX + r * Math.cos(a), CY - r * Math.sin(a)];
	let tip = $derived(at(Math.min(angle, Math.PI)));
	let overshot = $derived(angle > Math.PI / 2 + theta);
	let arc = $derived(
		(() => {
			const [x, y] = at(Math.min(angle, Math.PI), 34);
			return `M${CX + 34},${CY} A34,34 0 0 0 ${x.toFixed(1)},${y.toFixed(1)}`;
		})()
	);
</script>

<figure class="qte-rotation">
	<svg
		viewBox="0 0 340 205"
		role="img"
		aria-label="The state is {degrees.toFixed(
			0
		)} degrees from every wrong key; 90 degrees is the right key."
	>
		<path class="qte-half" d="M{CX - R},{CY} A{R},{R} 0 0 1 {CX + R},{CY}" />
		<line class="qte-axis" x1={CX - R - 6} x2={CX + R + 6} y1={CY} y2={CY} />
		<line class="qte-axis qte-answer-axis" x1={CX} x2={CX} y1={CY} y2={CY - R - 8} />
		<text x={CX + R + 4} y={CY + 16} text-anchor="end">every wrong key</text>
		<text x={CX + 6} y={CY - R - 10}>the right key</text>
		{#each trail as a, i (i)}
			{@const [x, y] = at(a)}
			<circle class="qte-trail" cx={x} cy={y} r="3" />
		{/each}
		<path class="qte-arc" d={arc} />
		<line class="qte-state" x1={CX} y1={CY} x2={tip[0]} y2={tip[1]} />
		<circle class="qte-tip" cx={tip[0]} cy={tip[1]} r="6" />
	</svg>
	<figcaption>
		After <span class="mono">{iterations}</span> iteration{iterations === 1 ? '' : 's'} the state is
		<span class="mono">{degrees.toFixed(1)}°</span> from "every wrong key". Each iteration turns it
		a further <span class="mono">{((2 * theta * 180) / Math.PI).toFixed(1)}°</span>; straight up,
		90°, is the right key.{overshot ? ' It has now turned past the answer.' : ''}
	</figcaption>
</figure>

<style>
	.qte-rotation {
		display: grid;
		gap: 0.5rem;
		margin: 0;
		padding: 1rem;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: var(--radius-md);
	}

	svg {
		display: block;
		width: 100%;
		max-width: 26rem;
		height: auto;
	}

	.qte-half {
		fill: none;
		stroke: var(--border);
	}

	.qte-axis {
		stroke: var(--border-strong);
	}

	.qte-answer-axis {
		stroke: var(--accent);
		stroke-dasharray: 4 3;
	}

	text {
		font-family: var(--font-sans);
		font-size: 11px;
		fill: var(--muted);
	}

	.qte-trail {
		fill: var(--border-strong);
	}

	.qte-arc {
		fill: none;
		stroke: var(--accent);
	}

	.qte-state {
		stroke: var(--navy);
		stroke-width: 3;
	}

	.qte-tip {
		fill: var(--navy);
	}

	figcaption {
		font-size: 0.9rem;
		color: var(--muted);
	}
</style>
