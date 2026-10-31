<!--
	Interference, the single most important idea in the explorer (LO4), built to
	visuals/specs/m3-interference.md. A qubit is split into two paths (H), one
	path is delayed by a phase, and the paths are recombined (H). The layout
	states the idea: Path 1 + Path 2 = Together, on one shared scale, so in
	step the result doubles and half a turn out of step it is a flat line.
	The chance of outcome 0 comes from the simulator running exactly that
	circuit. Gold marks the path you control: the slider handle and the
	delayed wave.
-->
<script lang="ts">
	import { cubicOut } from 'svelte/easing';
	import { prefersReducedMotion } from 'svelte/motion';
	import { op, runCircuit, type Circuit } from '../../core/circuit';
	import AmplitudeBars from '../../viz/AmplitudeBars.svelte';
	import CircuitDiagram from '../../viz/CircuitDiagram.svelte';
	import { phaseLabel } from '../../viz/colour';
	import { percent } from '../../viz/format';

	const uid = $props.id();
	let degrees = $state(0);
	let phase = $derived((degrees * Math.PI) / 180);

	let circuit: Circuit = $derived({
		qubits: 1,
		registers: [],
		stages: [
			{ id: 'split', title: 'Split' },
			{ id: 'delay', title: 'Delay' },
			{ id: 'join', title: 'Recombine' }
		],
		ops: [
			op.h(0, { stage: 'split', label: 'H' }),
			op.phase(0, phase, { stage: 'delay', label: `P(${phaseLabel(phase)})` }),
			op.h(0, { stage: 'join', label: 'H' })
		]
	});
	let qstate = $derived(runCircuit(circuit).state);
	let p0 = $derived(qstate.probability(0));

	const PRESETS = [
		{ label: 'In step', degrees: 0 },
		{ label: 'A quarter turn', degrees: 90 },
		{ label: 'Opposite', degrees: 180 }
	];
	const TICKS = [0, 45, 90, 135, 180];

	// Presets move everything together over 400 ms; dragging is live.
	let animation = 0;
	function goTo(target: number) {
		cancelAnimationFrame(animation);
		if (prefersReducedMotion.current || typeof requestAnimationFrame === 'undefined') {
			degrees = target;
			return;
		}
		const from = degrees;
		const start = performance.now();
		const step = (now: number) => {
			const t = Math.min(1, (now - start) / 400);
			degrees = t >= 1 ? target : Math.round((from + (target - from) * cubicOut(t)) * 10) / 10;
			if (t < 1) animation = requestAnimationFrame(step);
		};
		animation = requestAnimationFrame(step);
	}

	function onkeydown(e: KeyboardEvent) {
		if (e.key === 'PageUp') degrees = Math.min(180, degrees + 45);
		else if (e.key === 'PageDown') degrees = Math.max(0, degrees - 45);
		else return;
		e.preventDefault();
	}

	// All three waves share one scale: each path is half height, so together
	// they reach full height in step and a flat line half a turn apart.
	const W = 320;
	const H = 80;
	const A = (H / 2 - 4) / 2;
	function wave(f: (t: number) => number): string {
		const pts: string[] = [];
		for (let k = 0; k <= 96; k++) {
			const t = (k / 96) * 4 * Math.PI;
			pts.push(`${((k / 96) * W).toFixed(1)},${(H / 2 - A * f(t)).toFixed(1)}`);
		}
		return `M${pts.join(' L')}`;
	}
	let together = $derived(wave((t) => Math.sin(t) + Math.sin(t + phase)));

	let rounded = $derived(Math.round(degrees));
	let verdict = $derived(
		p0 > 0.999
			? 'In step: the paths add up. Outcome 0 every time.'
			: p0 < 0.001
				? 'Opposite: the two paths cancel. Outcome 0 never happens.'
				: Math.abs(p0 - 0.5) < 0.0005
					? 'A quarter turn: outcome 0 half the time.'
					: `Partly in step: outcome 0 ${percent(p0)} of the time.`
	);
	let status = $derived(
		`P(0) = ${percent(p0)}${p0 > 0.999 ? ' · the paths reinforce' : p0 < 0.001 ? ' · the paths cancel' : ''}`
	);
</script>

<div class="qte-interference">
	<section class="qte-interference-panel" aria-labelledby="qte-int-{uid}">
		<header>
			<h3 id="qte-int-{uid}">Two paths to one outcome</h3>
			<p class="qte-int-status mono">{status}</p>
		</header>

		<div class="qte-int-controls">
			<div class="qte-slider">
				<label for="qte-int-slider-{uid}"
					>Delay one path by a phase of <span class="mono">{rounded}°</span></label
				>
				<input
					id="qte-int-slider-{uid}"
					type="range"
					min="0"
					max="180"
					step="1"
					bind:value={degrees}
					aria-valuetext="{rounded} degrees, chance of outcome 0 is {percent(p0)}"
					style:--qte-fill="{(degrees / 180) * 100}%"
					{onkeydown}
				/>
				<div class="qte-ticks mono" aria-hidden="true">
					{#each TICKS as t (t)}<span style:left="{(t / 180) * 100}%">{t}°</span>{/each}
				</div>
			</div>
			<div class="qte-int-presets" role="group" aria-label="Presets">
				{#each PRESETS as p (p.label)}
					<button
						type="button"
						class="button-secondary"
						aria-pressed={rounded === p.degrees}
						onclick={() => goTo(p.degrees)}
						>{p.label}<span class="qte-preset-angle mono"> {p.degrees}°</span></button
					>
				{/each}
			</div>
		</div>

		<div class="qte-waves" aria-hidden="true">
			<div class="qte-wave-tile">
				<span class="qte-wave-label">Path 1</span>
				<svg viewBox="0 0 {W} {H}">
					<line class="qte-axis" x1="0" x2={W} y1={H / 2} y2={H / 2} />
					<path class="qte-wave-a" d={wave(Math.sin)} />
				</svg>
			</div>
			<span class="qte-op mono">+</span>
			<div class="qte-wave-tile">
				<span class="qte-wave-label">Path 2, delayed</span>
				<svg viewBox="0 0 {W} {H}">
					<line class="qte-axis" x1="0" x2={W} y1={H / 2} y2={H / 2} />
					<path class="qte-wave-b" d={wave((t) => Math.sin(t + phase))} />
				</svg>
			</div>
			<span class="qte-op mono">=</span>
			<div class="qte-wave-tile">
				<span class="qte-wave-label">Together</span>
				<svg viewBox="0 0 {W} {H}">
					<line class="qte-axis" x1="0" x2={W} y1={H / 2} y2={H / 2} />
					<path class="qte-wave-sum" d={together} />
				</svg>
			</div>
		</div>

		<div class="qte-int-result">
			<span class="qte-gauge-label">Chance of outcome 0</span>
			<span class="qte-gauge" aria-hidden="true"><span style:width="{p0 * 100}%"></span></span>
			<span class="qte-gauge-value mono">{percent(p0)}</span>
			<p class="qte-verdict" aria-live="polite">{verdict}</p>
		</div>
	</section>

	<div class="qte-interference-charts">
		<CircuitDiagram title="The circuit" {circuit} afterOp={2} />
		<AmplitudeBars
			title="Outcome probabilities"
			probabilities={qstate.probabilities()}
			phases={qstate.phases()}
			bits={1}
			scale="unit"
		/>
	</div>
</div>

<style>
	.qte-interference {
		display: grid;
		gap: 1rem;
	}

	.qte-interference-panel {
		container-type: inline-size;
		display: grid;
		gap: 16px;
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

	.qte-int-status {
		margin: 0;
		font-size: 12px;
		color: var(--muted);
	}

	.qte-int-controls {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: center;
		gap: 12px 24px;
	}

	.qte-slider {
		display: grid;
		gap: 6px;
		width: min(100%, 360px);
	}

	.qte-slider label {
		font-size: 14px;
	}

	.qte-ticks {
		position: relative;
		height: 14px;
		margin: 0 8px;
		font-size: 10.5px;
		color: var(--muted);
	}

	.qte-ticks span {
		position: absolute;
		transform: translateX(-50%);
	}

	.qte-int-presets {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}

	.qte-int-presets button[aria-pressed='true'] {
		background: var(--navy);
		border-color: var(--navy);
		color: #ffffff;
	}

	.qte-preset-angle {
		margin-left: 6px;
		color: var(--muted);
		font-size: 0.85em;
	}

	.qte-int-presets button[aria-pressed='true'] .qte-preset-angle {
		color: var(--border-strong);
	}

	/* The slider: navy fill on a surface-inset track, a gold handle (the path you control). */
	input[type='range'] {
		width: 100%;
		height: 24px;
		margin: 0;
		background: transparent;
		appearance: none;
		cursor: grab;
	}

	input[type='range']:active {
		cursor: grabbing;
	}

	input[type='range']::-webkit-slider-runnable-track {
		height: 4px;
		border-radius: 2px;
		background: linear-gradient(
			to right,
			var(--navy) var(--qte-fill, 0%),
			var(--surface-inset) var(--qte-fill, 0%)
		);
	}

	input[type='range']::-moz-range-track {
		height: 4px;
		border-radius: 2px;
		background: linear-gradient(
			to right,
			var(--navy) var(--qte-fill, 0%),
			var(--surface-inset) var(--qte-fill, 0%)
		);
	}

	input[type='range']::-webkit-slider-thumb {
		width: 16px;
		height: 16px;
		margin-top: -6px;
		border: 0;
		border-radius: 50%;
		background: var(--accent);
		appearance: none;
		transition: transform var(--qte-motion-fast) ease-out;
	}

	input[type='range']::-moz-range-thumb {
		width: 16px;
		height: 16px;
		border: 0;
		border-radius: 50%;
		background: var(--accent);
	}

	input[type='range']:hover::-webkit-slider-thumb,
	input[type='range']:active::-webkit-slider-thumb {
		transform: scale(1.25);
	}

	input[type='range']:focus {
		outline: none;
	}

	input[type='range']:focus-visible::-webkit-slider-thumb {
		box-shadow:
			0 0 0 2px var(--surface),
			0 0 0 4px var(--accent);
	}

	input[type='range']:focus-visible::-moz-range-thumb {
		box-shadow:
			0 0 0 2px var(--surface),
			0 0 0 4px var(--accent);
	}

	/* Path 1 + Path 2 = Together. */
	.qte-waves {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr) auto minmax(0, 1fr);
		align-items: center;
		gap: 12px;
	}

	.qte-wave-tile {
		display: grid;
		gap: 4px;
		padding: 10px 12px;
		border: 1px solid var(--border);
		border-radius: 4px;
	}

	.qte-wave-label {
		font-family: var(--font-mono);
		font-size: 10.5px;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--muted);
	}

	.qte-wave-tile svg {
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
	}

	.qte-op {
		font-size: 18px;
		color: var(--muted);
	}

	.qte-wave-a,
	.qte-wave-b,
	.qte-wave-sum {
		fill: none;
		stroke-width: 2;
		stroke-linejoin: round;
	}

	.qte-wave-a {
		stroke: var(--navy);
	}

	.qte-wave-b {
		stroke: var(--accent);
	}

	.qte-wave-sum {
		stroke: var(--navy);
		stroke-width: 2.5;
	}

	.qte-axis {
		stroke: var(--border);
	}

	.qte-int-result {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px 16px;
		padding-top: 12px;
		border-top: 1px solid var(--border);
	}

	.qte-gauge-label {
		font-size: 13px;
		color: var(--muted);
	}

	.qte-gauge {
		width: 200px;
		height: 10px;
		background: var(--surface-inset);
		border-radius: 2px;
		overflow: hidden;
	}

	.qte-gauge span {
		display: block;
		height: 100%;
		background: var(--navy);
	}

	.qte-gauge-value {
		min-width: 4.5rem;
		font-size: 16px;
	}

	.qte-verdict {
		margin: 0;
		font-size: 13px;
		font-weight: 600;
	}

	@container (max-width: 640px) {
		.qte-slider {
			width: 100%;
		}

		.qte-preset-angle {
			display: none;
		}

		.qte-waves {
			grid-template-columns: 1fr;
		}

		.qte-op {
			display: none;
		}

		.qte-gauge {
			display: none;
		}

		.qte-int-result {
			display: grid;
			grid-template-columns: auto 1fr;
		}

		.qte-int-result .qte-gauge-label,
		.qte-int-result .qte-gauge-value {
			padding: 8px 0;
		}

		.qte-verdict {
			grid-column: 1 / -1;
		}
	}

	.qte-interference-charts {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr));
		gap: 1rem;
		align-items: start;
	}
</style>
