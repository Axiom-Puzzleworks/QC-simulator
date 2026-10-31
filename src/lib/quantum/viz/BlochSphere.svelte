<!--
	One qubit on the Bloch sphere, built to visuals/specs/m3-bloch-sphere.md.
	Drag the gold handle, use the arrow keys (left and right turn the phase in
	pi/4 steps, up and down move theta in 15 degree steps), or pick a named
	state, which turns the arrow along the shorter great circle. Two bars beside
	the sphere give the probabilities, with their values; P(1) takes the
	colour of the |1> amplitude's phase. "Measure" collapses the qubit;
	"Measure 100 copies" prepares 100 identical qubits and measures each.
	Flat SVG, no 3D engine (DESIGN.md section 5.1).
-->
<script lang="ts">
	import { cubicOut } from 'svelte/easing';
	import { prefersReducedMotion } from 'svelte/motion';
	import { createRng, randomSeed, sampleCounts } from '../core/measure';
	import {
		PRESETS,
		amplitudesFromAngles,
		clampAngles,
		probabilities,
		project,
		projectPoint,
		unproject,
		type BlochAngles
	} from './bloch';
	import { percent } from './format';
	import { phaseLabel, phaseToColour } from './colour';

	type Props = { initial?: BlochAngles };
	let { initial = { theta: Math.PI / 3, phi: Math.PI / 4 } }: Props = $props();

	const VB = 300;
	const C = 150;
	const R = 112;
	const sx = (x: number): number => C + R * x;
	const sy = (y: number): number => C - R * y;

	// svelte-ignore state_referenced_locally
	let angles: BlochAngles = $state(clampAngles(initial));
	/** The named state last chosen, until the visitor moves the arrow. */
	let named: number | undefined = $state();
	let prepared: BlochAngles | undefined = $state();
	let lastOutcome: 0 | 1 | undefined = $state();
	let tally: [number, number] | undefined = $state();

	let point = $derived(project(angles));
	let probs = $derived(probabilities(angles));
	let amps = $derived(amplitudesFromAngles(angles));

	type Path = { front: string; back: string };
	/**
	 * A great circle as two SVG paths: the half facing the viewer (solid) and
	 * the half behind the sphere (dashed).
	 */
	function circle(at: (s: number) => [number, number, number]): Path {
		const points = Array.from({ length: 97 }, (_, k) => projectPoint(at((k / 96) * 2 * Math.PI)));
		const runs: { front: boolean; pts: string[] }[] = [];
		for (const p of points) {
			const front = p.depth >= 0;
			const xy = `${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`;
			const last = runs.at(-1);
			if (last && last.front === front) last.pts.push(xy);
			else runs.push({ front, pts: last ? [last.pts.at(-1)!, xy] : [xy] });
		}
		const join = (front: boolean): string =>
			runs
				.filter((r) => r.front === front && r.pts.length > 1)
				.map((r) => `M${r.pts.join(' L')}`)
				.join(' ');
		return { front: join(true), back: join(false) };
	}

	// The equator and the x-z meridian, as hairlines (dashed behind).
	const guides = [
		circle((s) => [Math.cos(s), Math.sin(s), 0]),
		circle((s) => [Math.sin(s), 0, Math.cos(s)])
	];
	const top = projectPoint([0, 0, 1]);
	const bottom = projectPoint([0, 0, -1]);
	const marks = [
		{ text: '|0⟩', dot: top, at: projectPoint([0, 0, 1.17]), anchor: 'middle' },
		{ text: '|1⟩', dot: bottom, at: projectPoint([0, 0, -1.24]), anchor: 'middle' },
		{ text: '|+⟩', dot: projectPoint([1, 0, 0]), at: projectPoint([1.28, 0, 0]), anchor: 'middle' },
		{ text: '|+i⟩', dot: projectPoint([0, 1, 0]), at: projectPoint([0, 1.24, 0]), anchor: 'start' }
	];

	let dragging = $state(false);
	function fromPointer(event: PointerEvent): void {
		const svg = event.currentTarget as SVGSVGElement;
		const box = svg.getBoundingClientRect();
		const px = ((event.clientX - box.left) / box.width) * VB;
		const py = ((event.clientY - box.top) / box.height) * VB;
		set(unproject((px - C) / R, (C - py) / R));
	}

	let animation = 0;
	/** Where a running named-state turn will end; measuring uses it, not the halfway point. */
	let turningTo: BlochAngles | undefined;
	function set(next: BlochAngles, keepName = false): void {
		cancelAnimationFrame(animation);
		turningTo = undefined;
		angles = clampAngles(next);
		if (!keepName) named = undefined;
		prepared = undefined;
		lastOutcome = undefined;
		tally = undefined;
	}

	// Named states: turn along the shorter great circle over 400 ms.
	type Vec = [number, number, number];
	const toVec = ({ theta, phi }: BlochAngles): Vec => [
		Math.sin(theta) * Math.cos(phi),
		Math.sin(theta) * Math.sin(phi),
		Math.cos(theta)
	];
	function choose(index: number): void {
		const target = clampAngles(PRESETS[index].angles);
		const from = toVec(angles);
		const to = toVec(target);
		set(angles);
		named = index;
		turningTo = target;
		const dot = Math.max(-1, Math.min(1, from[0] * to[0] + from[1] * to[1] + from[2] * to[2]));
		if (
			prefersReducedMotion.current ||
			dot > 1 - 1e-9 ||
			typeof requestAnimationFrame === 'undefined'
		) {
			angles = target;
			return;
		}
		// The direction to turn in: towards the target, or any perpendicular if opposite.
		let u: Vec = [to[0] - dot * from[0], to[1] - dot * from[1], to[2] - dot * from[2]];
		let len = Math.hypot(...u);
		if (len < 1e-9) {
			u = Math.abs(from[2]) < 0.9 ? [-from[1], from[0], 0] : [1, 0, 0];
			len = Math.hypot(...u);
		}
		u = [u[0] / len, u[1] / len, u[2] / len];
		const omega = Math.acos(dot);
		const start = performance.now();
		const step = (now: number) => {
			const t = Math.min(1, (now - start) / 400);
			const a = omega * cubicOut(t);
			const v: Vec = [0, 1, 2].map((k) => Math.cos(a) * from[k] + Math.sin(a) * u[k]) as Vec;
			const theta = Math.acos(Math.max(-1, Math.min(1, v[2])));
			const phi = Math.hypot(v[0], v[1]) < 1e-6 ? target.phi : Math.atan2(v[1], v[0]);
			angles = t >= 1 ? target : clampAngles({ theta, phi });
			if (t < 1) animation = requestAnimationFrame(step);
			else turningTo = undefined;
		};
		animation = requestAnimationFrame(step);
	}

	function onkeydown(event: KeyboardEvent): void {
		const theta = Math.PI / 12;
		const phase = Math.PI / 4;
		const moves: Record<string, BlochAngles> = {
			ArrowUp: { theta: angles.theta - theta, phi: angles.phi },
			ArrowDown: { theta: angles.theta + theta, phi: angles.phi },
			ArrowLeft: { theta: angles.theta, phi: angles.phi - phase },
			ArrowRight: { theta: angles.theta, phi: angles.phi + phase }
		};
		const next = moves[event.key];
		if (!next) return;
		event.preventDefault();
		set(next);
	}

	function measure(): void {
		const before = prepared ?? turningTo ?? angles;
		const counts = sampleCounts(probabilities(before), 1, createRng(randomSeed()));
		const outcome: 0 | 1 = counts[0] === 1 ? 0 : 1;
		set({ theta: outcome === 0 ? 0 : Math.PI, phi: 0 });
		prepared = before;
		lastOutcome = outcome;
	}

	function measureCopies(): void {
		const source = prepared ?? turningTo ?? angles;
		const counts = sampleCounts(probabilities(source), 100, createRng(randomSeed()));
		tally = [counts[0], counts[1]];
	}

	function restore(): void {
		if (prepared) set(prepared);
	}

	const f = (v: number): string => (Math.abs(v) < 0.005 ? '0.00' : v.toFixed(2));
	let degrees = $derived(Math.round((angles.theta * 180) / Math.PI));
	let label = $derived(named === undefined ? undefined : PRESETS[named].label);
	let status = $derived(
		label
			? `${label} · phase ${phaseLabel(angles.phi)}`
			: `θ = ${degrees}°, phase ${phaseLabel(angles.phi)}`
	);
	let ket = $derived.by(() => {
		if (label && probs[0] > 1 - 1e-9) return `${label}: certain to give 0`;
		if (label && probs[1] > 1 - 1e-9) return `${label}: certain to give 1`;
		if (label) return `${label}: 50% each, phase ${phaseLabel(angles.phi)}`;
		return `|ψ⟩ = ${f(amps[0])}|0⟩ + (${f(amps[2])} ${amps[3] < 0 ? '−' : '+'} ${f(Math.abs(amps[3]))}i)|1⟩`;
	});
	let readout = $derived(
		`θ = ${degrees}°, phase ${phaseLabel(angles.phi)}. P(0) = ${percent(probs[0])}, P(1) = ${percent(probs[1])}.`
	);
	let oneColour = $derived(phaseToColour(angles.phi));
	const BAR_H = 150;
</script>

<section class="qte-bloch" aria-labelledby="qte-bloch-title">
	<header>
		<h3 id="qte-bloch-title">The qubit</h3>
		<p class="qte-bloch-status mono">{status}</p>
	</header>
	<div class="qte-presets" role="group" aria-label="Named states">
		{#each PRESETS as p, i (p.label)}
			<button type="button" aria-pressed={named === i} onclick={() => choose(i)}>{p.label}</button>
		{/each}
	</div>

	<div class="qte-bloch-body">
		<div class="qte-bloch-sphere">
			<!-- role="application": a custom two-dimensional keyboard control. -->
			<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
			<div
				class="qte-bloch-frame"
				role="application"
				tabindex="0"
				aria-roledescription="Bloch sphere"
				aria-label="Qubit state. Up and Down move between 0 and 1; Left and Right change the phase."
				aria-describedby="qte-bloch-readout"
				{onkeydown}
			>
				<svg
					viewBox="0 0 {VB} {VB}"
					aria-hidden="true"
					class:qte-dragging={dragging}
					onpointerdown={(e) => {
						dragging = true;
						(e.currentTarget as SVGSVGElement).setPointerCapture(e.pointerId);
						fromPointer(e);
					}}
					onpointermove={(e) => dragging && fromPointer(e)}
					onpointerup={() => (dragging = false)}
					onpointercancel={() => (dragging = false)}
				>
					<circle class="qte-sphere" cx={C} cy={C} r={R} />
					{#each guides as g, i (i)}
						<path class="qte-guide-back" d={g.back} />
						<path class="qte-guide" d={g.front} />
					{/each}
					<line
						class="qte-axis"
						x1={sx(top.x)}
						y1={sy(top.y)}
						x2={sx(bottom.x)}
						y2={sy(bottom.y)}
					/>
					{#each marks as m (m.text)}
						<circle class="qte-point" cx={sx(m.dot.x)} cy={sy(m.dot.y)} r="2.5" />
						<text x={sx(m.at.x)} y={sy(m.at.y)} text-anchor={m.anchor} dominant-baseline="middle"
							>{m.text}</text
						>
					{/each}
					<line
						class="qte-arrow"
						class:qte-behind={point.depth < 0}
						x1={C}
						y1={C}
						x2={sx(point.x)}
						y2={sy(point.y)}
					/>
					<circle class="qte-centre" cx={C} cy={C} r="3.5" />
					<g class="qte-handle-g" class:qte-behind={point.depth < 0}>
						<circle class="qte-handle-ring" cx={sx(point.x)} cy={sy(point.y)} r="12" />
						<circle class="qte-handle" cx={sx(point.x)} cy={sy(point.y)} r="8" />
						<circle class="qte-handle-hit" cx={sx(point.x)} cy={sy(point.y)} r="20" />
					</g>
				</svg>
			</div>
			<p class="qte-ket mono">{ket}</p>
		</div>

		<div class="qte-probs">
			<p class="qte-probs-label">Probabilities</p>
			<svg
				viewBox="0 0 150 210"
				role="img"
				aria-label="P(0) {percent(probs[0])}, P(1) {percent(probs[1])}"
			>
				<text class="qte-probs-tick" x="0" y="10">100%</text>
				<line class="qte-probs-grid" x1="0" x2="150" y1="20" y2="20" />
				{#each [0, 1] as k (k)}
					{@const h = probs[k] * BAR_H}
					{@const x = 22 + k * 64}
					<rect
						{x}
						y={170 - h}
						width="36"
						height={h}
						rx={Math.min(2, h / 2)}
						fill={k === 0 ? 'var(--navy)' : oneColour}
					/>
					<text class="qte-probs-value" x={x + 18} y={170 - h - 7}>{percent(probs[k])}</text>
					<text class="qte-probs-ket" x={x + 18} y="190">|{k}⟩</text>
				{/each}
				<line class="qte-probs-base" x1="0" x2="150" y1="170" y2="170" />
			</svg>
		</div>
	</div>

	<!-- On a phone, a readout replaces the bars. -->
	<dl class="qte-bloch-panel">
		<dt>Angle</dt>
		<dd class="mono">θ = {degrees}°</dd>
		<dt>Phase</dt>
		<dd class="mono">
			<i class="qte-chip" style:background={oneColour}></i>{phaseLabel(angles.phi)}
		</dd>
		<dt>P(0)</dt>
		<dd class="mono">{percent(probs[0])}</dd>
		<dt>P(1)</dt>
		<dd class="mono">{percent(probs[1])}</dd>
	</dl>
	<p id="qte-bloch-readout" class="qte-bloch-readout" aria-live="polite">{readout}</p>

	<div class="qte-measure-row">
		<button class="button" type="button" onclick={measure}>Measure</button>
		<button class="button-secondary" type="button" onclick={measureCopies}
			>Measure 100 copies</button
		>
		{#if prepared}
			<button class="button-secondary" type="button" onclick={restore}>Restore</button>
		{/if}
	</div>
	<div aria-live="polite" class="qte-measure-result">
		{#if lastOutcome !== undefined}
			<p>
				Measured <strong class="mono">{lastOutcome}</strong>. The qubit is now exactly
				<span class="mono">|{lastOutcome}⟩</span>: measuring destroyed the mix.
			</p>
		{/if}
		{#if tally}
			<p>
				100 identical copies gave <span class="mono">0</span>
				{tally[0]} times and
				<span class="mono">1</span>
				{tally[1]} times, against the predicted {percent(probabilities(prepared ?? angles)[0])}
				and {percent(probabilities(prepared ?? angles)[1])}.
			</p>
		{/if}
	</div>
</section>

<style>
	.qte-bloch {
		container-type: inline-size;
		display: grid;
		gap: 12px;
		padding: 16px;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: 6px;
	}

	header {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: baseline;
		gap: 4px 16px;
	}

	h3 {
		margin: 0;
		font-family: var(--font-serif);
		font-size: 18px;
		line-height: 24px;
		font-weight: 600;
	}

	.qte-bloch-status {
		margin: 0;
		font-size: 12px;
		color: var(--muted);
	}

	/* Named states: mono 13 secondary buttons; the chosen one navy. */
	.qte-presets {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}

	.qte-presets button {
		min-height: 36px;
		padding: 0 14px;
		border: 1px solid var(--border-strong);
		border-radius: 4px;
		background: var(--surface);
		color: var(--text);
		font-family: var(--font-mono);
		font-size: 13px;
		cursor: pointer;
		transition: background-color var(--qte-motion-fast) ease-out;
	}

	.qte-presets button:hover {
		background: var(--surface-inset);
	}

	.qte-presets button[aria-pressed='true'] {
		background: var(--navy);
		border-color: var(--navy);
		color: #ffffff;
	}

	.qte-presets button:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}

	.qte-bloch-body {
		display: grid;
		grid-template-columns: minmax(0, 22rem) 10rem;
		gap: 24px;
		align-items: center;
	}

	.qte-bloch-frame {
		border-radius: 6px;
	}

	.qte-bloch-frame:focus-visible {
		outline: none;
	}

	.qte-bloch-frame svg {
		display: block;
		width: 100%;
		height: auto;
		touch-action: none;
		cursor: grab;
		overflow: visible;
	}

	.qte-bloch-frame svg.qte-dragging {
		cursor: grabbing;
	}

	.qte-sphere {
		fill: var(--surface);
		stroke: var(--border-strong);
		stroke-width: 1.5;
	}

	.qte-guide {
		fill: none;
		stroke: var(--border-strong);
		stroke-width: 1;
	}

	.qte-guide-back {
		fill: none;
		stroke: var(--border-strong);
		stroke-dasharray: 3 4;
	}

	.qte-axis {
		stroke: var(--border);
	}

	.qte-point {
		fill: var(--muted);
	}

	text {
		font-family: var(--font-mono);
		font-size: 13px;
		fill: var(--text);
	}

	.qte-arrow {
		stroke: var(--navy);
		stroke-width: 2.5;
		stroke-linecap: round;
	}

	.qte-centre {
		fill: var(--navy);
	}

	/* The handle: 8, 10 on hover and while dragging, a 12 px focus ring. */
	.qte-handle {
		fill: var(--accent);
		r: 8px;
		transition: r var(--qte-motion-fast) ease-out;
	}

	.qte-handle-g:hover .qte-handle,
	.qte-dragging .qte-handle {
		r: 10px;
	}

	.qte-handle-ring {
		fill: none;
		stroke: none;
	}

	.qte-bloch-frame:focus-visible .qte-handle-ring {
		stroke: var(--accent);
		stroke-width: 2;
	}

	.qte-handle-hit {
		fill: transparent;
	}

	.qte-behind {
		opacity: 0.45;
	}

	.qte-ket {
		margin: 8px 0 0;
		font-size: 13px;
	}

	.qte-probs-label {
		margin: 0 0 4px;
		font-family: var(--font-mono);
		font-size: 10.5px;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--muted);
	}

	.qte-probs svg {
		display: block;
		width: 100%;
		height: auto;
	}

	.qte-probs-tick,
	.qte-probs-value {
		font-size: 11px;
		fill: var(--muted);
	}

	.qte-probs-value {
		text-anchor: middle;
		fill: var(--text);
	}

	.qte-probs-ket {
		font-size: 12px;
		text-anchor: middle;
	}

	.qte-probs-grid {
		stroke: var(--border);
	}

	.qte-probs-base {
		stroke: var(--border-strong);
	}

	.qte-bloch-panel {
		display: none;
	}

	.qte-chip {
		display: inline-block;
		width: 8px;
		height: 8px;
		margin-right: 6px;
		border-radius: 2px;
	}

	.qte-bloch-readout {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	.qte-measure-row {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}

	.qte-measure-result {
		display: grid;
		gap: 0.4rem;
		min-height: 1.5em;
	}

	.qte-measure-result p {
		margin: 0;
	}

	@container (max-width: 560px) {
		.qte-bloch-body {
			grid-template-columns: 1fr;
		}

		.qte-probs {
			display: none;
		}

		.qte-bloch-panel {
			display: grid;
			grid-template-columns: auto 1fr;
			gap: 4px 16px;
			margin: 0;
			padding: 8px 12px;
			background: var(--surface-inset);
			border-radius: 4px;
			font-size: 13px;
		}

		.qte-bloch-panel dt {
			color: var(--muted);
		}

		.qte-bloch-panel dd {
			margin: 0;
		}

		.qte-handle-hit {
			r: 20px;
		}
	}
</style>
