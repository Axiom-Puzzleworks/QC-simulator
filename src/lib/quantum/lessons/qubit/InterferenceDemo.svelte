<!--
	Interference, the single most important idea in the explorer (LO4). A qubit
	is split into two paths (H), one path is delayed by a phase, and the paths
	are recombined (H). In step, they reinforce: the outcome is always 0. Half a
	turn out of step, they cancel: outcome 0 never happens. The numbers come from
	the simulator running exactly that circuit.
-->
<script lang="ts">
	import { op, runCircuit, type Circuit } from '../../core/circuit';
	import AmplitudeBars from '../../viz/AmplitudeBars.svelte';
	import CircuitDiagram from '../../viz/CircuitDiagram.svelte';
	import { phaseLabel } from '../../viz/colour';
	import { percent } from '../../viz/format';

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

	const W = 320;
	const H = 54;
	function wave(shift: number, scale = 1): string {
		const pts: string[] = [];
		for (let k = 0; k <= 80; k++) {
			const x = (k / 80) * W;
			const y = H / 2 - scale * (H / 2 - 4) * Math.sin((k / 80) * 4 * Math.PI + shift);
			pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
		}
		return `M${pts.join(' L')}`;
	}
	let together = $derived(
		(() => {
			const pts: string[] = [];
			for (let k = 0; k <= 80; k++) {
				const x = (k / 80) * W;
				const t = (k / 80) * 4 * Math.PI;
				const v = (Math.sin(t) + Math.sin(t + phase)) / 2;
				pts.push(`${x.toFixed(1)},${(H / 2 - (H / 2 - 4) * v).toFixed(1)}`);
			}
			return `M${pts.join(' L')}`;
		})()
	);

	let verdict = $derived(
		p0 > 0.999
			? 'In step: the two paths reinforce, and the outcome is always 0.'
			: p0 < 0.001
				? 'Opposite: the two paths cancel completely. Outcome 0 never happens, although each path on its own could produce it.'
				: `Partly out of step: outcome 0 has probability ${percent(p0)}.`
	);
</script>

<div class="qte-interference">
	<label class="qte-slider">
		<span
			>Delay one path by a phase of <strong class="mono">{phaseLabel(phase)}</strong>
			({degrees}°)</span
		>
		<input type="range" min="0" max="360" step="5" bind:value={degrees} />
	</label>
	<div class="qte-button-row">
		<button class="button-secondary" type="button" onclick={() => (degrees = 0)}>In step</button>
		<button class="button-secondary" type="button" onclick={() => (degrees = 90)}
			>A quarter turn</button
		>
		<button class="button-secondary" type="button" onclick={() => (degrees = 180)}>Opposite</button>
	</div>

	<div class="qte-waves" aria-hidden="true">
		<div>
			<span class="eyebrow">Path 1</span>
			<svg viewBox="0 0 {W} {H}"><path class="qte-wave-a" d={wave(0)} /></svg>
		</div>
		<div>
			<span class="eyebrow">Path 2, delayed</span>
			<svg viewBox="0 0 {W} {H}"><path class="qte-wave-b" d={wave(phase)} /></svg>
		</div>
		<div>
			<span class="eyebrow">Together</span>
			<svg viewBox="0 0 {W} {H}">
				<line class="qte-axis" x1="0" x2={W} y1={H / 2} y2={H / 2} />
				<path class="qte-wave-sum" d={together} />
			</svg>
		</div>
	</div>

	<p class="qte-verdict" aria-live="polite">{verdict}</p>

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

	.qte-slider {
		display: grid;
		gap: 0.4rem;
		max-width: 32rem;
	}

	input[type='range'] {
		accent-color: var(--accent);
	}

	.qte-waves {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));
		gap: 0.75rem;
	}

	.qte-waves svg {
		display: block;
		width: 100%;
		height: auto;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: var(--radius-xs);
	}

	.qte-wave-a,
	.qte-wave-b,
	.qte-wave-sum {
		fill: none;
		stroke-width: 2;
	}

	.qte-wave-a {
		stroke: var(--navy);
	}

	.qte-wave-b {
		stroke: var(--accent);
	}

	.qte-wave-sum {
		stroke: var(--navy);
		stroke-width: 3;
	}

	.qte-axis {
		stroke: var(--border);
	}

	.qte-verdict {
		font-size: 1.05rem;
		font-weight: 600;
		max-width: var(--content-narrow);
	}

	.qte-interference-charts {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr));
		gap: 1rem;
		align-items: start;
	}
</style>
