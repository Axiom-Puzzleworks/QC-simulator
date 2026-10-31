<!--
	One qubit on the Bloch sphere. Drag the gold handle, use the arrow keys, or
	pick a named state. The bars show the two probabilities, coloured by phase.
	"Measure" collapses the qubit to |0> or |1>; "Measure 100 copies" prepares
	100 identical qubits and measures each, which is how probabilities show up
	in practice. Flat SVG, no 3D engine (DESIGN.md section 5.1).
-->
<script lang="ts">
	import { createRng, randomSeed, sampleCounts } from '../core/measure';
	import AmplitudeBars from './AmplitudeBars.svelte';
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
	import { phaseLabel } from './colour';

	type Props = { initial?: BlochAngles };
	let { initial = { theta: Math.PI / 3, phi: Math.PI / 4 } }: Props = $props();

	const R = 100;
	const C = 130;
	const sx = (x: number): number => C + R * x;
	const sy = (y: number): number => C - R * y;

	// svelte-ignore state_referenced_locally
	let angles: BlochAngles = $state(clampAngles(initial));
	let prepared: BlochAngles | undefined = $state();
	let lastOutcome: 0 | 1 | undefined = $state();
	let tally: [number, number] | undefined = $state();

	let point = $derived(project(angles));
	let probs = $derived(probabilities(angles));
	let amps = $derived(amplitudesFromAngles(angles));

	type Path = { front: string; back: string };
	/**
	 * A great circle as two SVG paths: the half facing the viewer (solid) and
	 * the half behind the sphere (dashed). Consecutive sample points on the same
	 * side form one run; each run becomes one "M ... L ..." subpath.
	 */
	function circle(at: (s: number) => [number, number, number]): Path {
		const points = Array.from({ length: 97 }, (_, k) => projectPoint(at((k / 96) * 2 * Math.PI)));
		const runs: { front: boolean; pts: string[] }[] = [];
		for (const p of points) {
			const front = p.depth >= 0;
			const xy = `${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`;
			const last = runs.at(-1);
			if (last && last.front === front) last.pts.push(xy);
			else {
				// Start the new run at the previous point, so the halves join up.
				runs.push({ front, pts: last ? [last.pts.at(-1)!, xy] : [xy] });
			}
		}
		const join = (front: boolean): string =>
			runs
				.filter((r) => r.front === front && r.pts.length > 1)
				.map((r) => `M${r.pts.join(' L')}`)
				.join(' ');
		return { front: join(true), back: join(false) };
	}

	const guides = [
		circle((s) => [Math.cos(s), Math.sin(s), 0]), // equator
		circle((s) => [Math.sin(s), 0, Math.cos(s)]), // meridian through |+> and |->
		circle((s) => [0, Math.sin(s), Math.cos(s)]) // meridian through |+i> and |-i>
	];

	const labels = [
		{ text: '|0⟩', at: projectPoint([0, 0, 1.14]) },
		{ text: '|1⟩', at: projectPoint([0, 0, -1.18]) },
		{ text: '|+⟩', at: projectPoint([1.22, 0, 0]) },
		{ text: '|+i⟩', at: projectPoint([0, 1.22, 0]) }
	];

	let dragging = false;
	function fromPointer(event: PointerEvent): void {
		const svg = event.currentTarget as SVGSVGElement;
		const box = svg.getBoundingClientRect();
		const px = ((event.clientX - box.left) / box.width) * 260;
		const py = ((event.clientY - box.top) / box.height) * 260;
		set(unproject((px - C) / R, (C - py) / R));
	}

	function set(next: BlochAngles): void {
		angles = clampAngles(next);
		prepared = undefined;
		lastOutcome = undefined;
		tally = undefined;
	}

	function onkeydown(event: KeyboardEvent): void {
		const step = Math.PI / 36;
		const moves: Record<string, BlochAngles> = {
			ArrowUp: { theta: angles.theta - step, phi: angles.phi },
			ArrowDown: { theta: angles.theta + step, phi: angles.phi },
			ArrowLeft: { theta: angles.theta, phi: angles.phi - 3 * step },
			ArrowRight: { theta: angles.theta, phi: angles.phi + 3 * step }
		};
		const next = moves[event.key];
		if (!next) return;
		event.preventDefault();
		set(next);
	}

	function measure(): void {
		const counts = sampleCounts(probs, 1, createRng(randomSeed()));
		const outcome: 0 | 1 = counts[0] === 1 ? 0 : 1;
		prepared ??= angles;
		lastOutcome = outcome;
		angles = { theta: outcome === 0 ? 0 : Math.PI, phi: 0 };
	}

	function measureCopies(): void {
		const source = prepared ?? angles;
		const counts = sampleCounts(probabilities(source), 100, createRng(randomSeed()));
		tally = [counts[0], counts[1]];
	}

	function restore(): void {
		if (prepared) angles = prepared;
		prepared = undefined;
		lastOutcome = undefined;
	}

	const f = (v: number): string => (Math.abs(v) < 0.005 ? '0.00' : v.toFixed(2));
	let formula = $derived(
		`|ψ⟩ = ${f(amps[0])}|0⟩ + (${f(amps[2])} ${amps[3] < 0 ? '−' : '+'} ${f(Math.abs(amps[3]))}i)|1⟩`
	);
	let readout = $derived(
		`θ = ${Math.round((angles.theta * 180) / Math.PI)}°, phase ${phaseLabel(angles.phi)}. P(0) = ${percent(probs[0])}, P(1) = ${percent(probs[1])}.`
	);
</script>

<div class="qte-bloch">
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
				viewBox="0 0 260 260"
				aria-hidden="true"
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
				{#each labels as l (l.text)}
					<text x={sx(l.at.x)} y={sy(l.at.y) + 4} text-anchor="middle">{l.text}</text>
				{/each}
				<line
					class="qte-arrow"
					class:qte-behind={point.depth < 0}
					x1={C}
					y1={C}
					x2={sx(point.x)}
					y2={sy(point.y)}
				/>
				<circle class="qte-centre" cx={C} cy={C} r="2.5" />
				<circle
					class="qte-handle"
					class:qte-behind={point.depth < 0}
					cx={sx(point.x)}
					cy={sy(point.y)}
					r="8"
				/>
			</svg>
		</div>
		<p id="qte-bloch-readout" class="qte-bloch-readout mono" aria-live="polite">{readout}</p>
	</div>

	<div class="qte-bloch-side">
		<div class="qte-presets" role="group" aria-label="Named states">
			{#each PRESETS as p (p.label)}
				<button type="button" onclick={() => set(p.angles)}>{p.label}</button>
			{/each}
		</div>
		<p class="mono qte-formula">{formula}</p>
		<AmplitudeBars
			title="Probabilities"
			probabilities={Float64Array.from(probs)}
			phases={Float64Array.from([0, angles.phi])}
			bits={1}
			scale="unit"
		/>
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
	</div>
</div>

<style>
	.qte-bloch {
		display: grid;
		grid-template-columns: minmax(14rem, 22rem) minmax(0, 1fr);
		gap: 1.25rem;
		align-items: start;
	}

	@media (max-width: 760px) {
		.qte-bloch {
			grid-template-columns: 1fr;
		}
	}

	.qte-bloch-frame {
		border-radius: var(--radius-md);
	}

	svg {
		display: block;
		width: 100%;
		height: auto;
		touch-action: none;
		cursor: grab;
	}

	.qte-sphere {
		fill: var(--surface);
		stroke: var(--border-strong);
		stroke-width: 1.2;
	}

	.qte-guide {
		fill: none;
		stroke: var(--border-strong);
		stroke-width: 1;
	}

	.qte-guide-back {
		fill: none;
		stroke: var(--border);
		stroke-dasharray: 3 3;
	}

	text {
		font-family: var(--font-mono);
		font-size: 11px;
		fill: var(--muted);
	}

	.qte-arrow {
		stroke: var(--navy);
		stroke-width: 2.5;
	}

	.qte-centre {
		fill: var(--navy);
	}

	.qte-handle {
		fill: var(--accent);
		stroke: var(--surface);
		stroke-width: 2;
		cursor: grab;
	}

	.qte-behind {
		opacity: 0.45;
	}

	.qte-bloch-readout {
		font-size: 0.8rem;
		color: var(--muted);
	}

	.qte-bloch-side {
		display: grid;
		gap: 0.75rem;
		min-width: 0;
	}

	.qte-presets,
	.qte-measure-row {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}

	.qte-presets button {
		padding: 0.3rem 0.65rem;
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-xs);
		background: var(--surface);
		color: var(--text);
		font-family: var(--font-mono);
		cursor: pointer;
	}

	.qte-formula {
		font-size: 0.85rem;
	}

	.qte-measure-result {
		display: grid;
		gap: 0.4rem;
		min-height: 1.5em;
	}
</style>
