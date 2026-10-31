<!--
	Grover's algorithm as a rotation in two dimensions, built to
	visuals/specs/m6-rotation.md: one axis is "everything else", the other is
	"the answer". The state starts almost flat on the first and each iteration
	turns it by the same step towards the second; turn too far and it swings
	past. Past positions are filled dots, future ones hollow, each with its
	iteration number; the only gold is the current state's tip. No angles are
	printed: the readout gives the iteration and the chance of the right key.
-->
<script lang="ts">
	import { cubicOut } from 'svelte/easing';
	import { Tween, prefersReducedMotion } from 'svelte/motion';
	import { optimalIterations, rotationAngle, successProbability } from '../../algorithms/grover';
	import { percent } from '../../viz/format';

	type Props = { N: number; iterations: number; M?: number; maxIterations?: number };
	let { N, iterations, M = 1, maxIterations }: Props = $props();

	const R = 160;
	const CX = 190;
	const CY = 210;

	let theta = $derived(rotationAngle(N, M));
	let best = $derived(optimalIterations(N, M));
	let last = $derived(maxIterations ?? 2 * best + 1);
	let angleOf = (k: number) => Math.min(Math.PI, (2 * k + 1) * theta);
	const turn = Tween.of(() => angleOf(iterations), {
		duration: () => (prefersReducedMotion.current ? 0 : 400),
		easing: cubicOut
	});
	const onServer = typeof window === 'undefined';
	let angle = $derived(onServer ? angleOf(iterations) : turn.current);
	const at = (a: number, r = R): [number, number] => [CX + r * Math.cos(a), CY - r * Math.sin(a)];
	let tip = $derived(at(angle));
	// Every iteration's position, while there are few enough to label.
	let dots = $derived(
		last <= 16
			? Array.from({ length: last + 1 }, (_, k) => k).filter((k) => (2 * k + 1) * theta <= Math.PI)
			: []
	);
	let p = $derived(successProbability(N, iterations, M));
	let sentence = $derived(
		iterations === best
			? `Each iteration turns the state the same step towards the answer. At iteration ${best} it is almost straight up.`
			: iterations > best
				? `${iterations - best === 1 ? 'One step' : `${iterations - best} steps`} further it has passed the answer, and the chance falls back to ${percent(p)}.`
				: 'Each iteration turns the state the same step towards the answer.'
	);
</script>

<figure class="qte-rotation">
	<figcaption>Turning towards the answer</figcaption>
	<svg
		viewBox="0 0 380 250"
		role="img"
		aria-label="After {iterations} iteration{iterations === 1
			? ''
			: 's'} the chance of the right key is {percent(p)}. {sentence}"
	>
		<path class="qte-half" d="M{CX - R},{CY} A{R},{R} 0 0 1 {CX + R},{CY}" />
		<line class="qte-axis" x1={CX - R - 18} x2={CX + R + 18} y1={CY} y2={CY} />
		<line class="qte-answer-axis" x1={CX} x2={CX} y1={CY} y2={CY - R - 30} />
		<text x={CX + R + 18} y={CY + 22} text-anchor="end">everything else</text>
		<text x={CX + 8} y={CY - R - 22}>the answer</text>
		{#each dots as k (k)}
			{@const [x, y] = at(angleOf(k))}
			{@const [lx, ly] = at(angleOf(k), R + 16)}
			<g>
				<title>Iteration {k} · {percent(successProbability(N, k, M))} right key</title>
				<circle class="qte-dot" class:qte-future={k > iterations} cx={x} cy={y} r="3.5" />
				<text
					class="qte-dot-label"
					class:qte-current={k === iterations}
					x={lx}
					y={ly}
					text-anchor="middle"
					dominant-baseline="middle">{k}</text
				>
			</g>
		{/each}
		<line class="qte-state" x1={CX} y1={CY} x2={tip[0]} y2={tip[1]} />
		<circle class="qte-origin" cx={CX} cy={CY} r="3.5" />
		<circle class="qte-tip" cx={tip[0]} cy={tip[1]} r="7" />
	</svg>
	<dl class="qte-rotation-readout">
		<dt>Iteration</dt>
		<dd class="mono">{iterations}</dd>
		<dt>Right key</dt>
		<dd class="mono">{percent(p)}</dd>
	</dl>
	<p class="qte-rotation-sentence">{sentence}</p>
</figure>

<style>
	.qte-rotation {
		display: grid;
		gap: 12px;
		margin: 0;
		padding: 16px;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: 6px;
		min-width: 0;
	}

	figcaption {
		font-family: var(--font-serif);
		font-size: 18px;
		line-height: 24px;
		font-weight: 600;
	}

	svg {
		display: block;
		width: 100%;
		max-width: 26rem;
		height: auto;
		justify-self: center;
		overflow: visible;
	}

	.qte-half {
		fill: none;
		stroke: var(--border-strong);
	}

	.qte-axis {
		stroke: var(--border-strong);
	}

	.qte-answer-axis {
		stroke: var(--navy);
		stroke-dasharray: 4 3;
	}

	text {
		font-family: var(--font-sans);
		font-size: 13px;
		fill: var(--text);
	}

	.qte-dot {
		fill: var(--border-strong);
	}

	.qte-dot.qte-future {
		fill: var(--surface);
		stroke: var(--border-strong);
		stroke-width: 1;
		r: 3px;
	}

	.qte-dot-label {
		font-family: var(--font-mono);
		font-size: 10.5px;
		fill: var(--muted);
	}

	.qte-dot-label.qte-current {
		fill: var(--text);
	}

	.qte-state {
		stroke: var(--navy);
		stroke-width: 2.5;
		stroke-linecap: round;
	}

	.qte-origin {
		fill: var(--navy);
	}

	.qte-tip {
		fill: var(--accent);
	}

	.qte-rotation-readout {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 4px 16px;
		margin: 0;
		padding: 10px 14px;
		background: var(--surface-inset);
		border-radius: 4px;
		font-size: 13px;
	}

	.qte-rotation-readout dt {
		color: var(--muted);
	}

	.qte-rotation-readout dd {
		margin: 0;
	}

	.qte-rotation-sentence {
		margin: 0;
		font-size: 14px;
	}
</style>
