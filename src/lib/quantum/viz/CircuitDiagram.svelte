<!--
	A circuit drawn as a timeline: one horizontal wire per qubit, one column per
	operation, grouped under stage headings. A gold playhead marks how far the
	circuit has run; operations after it are faded. Drag the playhead, click the
	diagram, or focus the playhead and use the keyboard:
	  Left/Right  one operation      Home/End  start or end
	  PageUp/Down previous or next stage boundary
-->
<script lang="ts">
	import { opQubits, type Circuit, type GateOp } from '../core/circuit';

	type Props = {
		circuit: Circuit;
		/** Last operation applied: -1 for none, up to ops.length - 1. */
		afterOp: number;
		/** Called with the new position when the visitor moves the playhead. */
		onseek?: (afterOp: number) => void;
		title?: string;
	};

	let { circuit, afterOp, onseek, title = 'Circuit' }: Props = $props();

	const COL = 48;
	const ROW = 34;
	const LEFT = 86;
	const TOP = 44;

	let n = $derived(circuit.ops.length);
	let W = $derived(LEFT + n * COL + 20);
	let H = $derived(TOP + circuit.qubits * ROW + 10);
	let wire = (q: number): number => TOP + q * ROW + ROW / 2;
	let centre = (i: number): number => LEFT + i * COL + COL / 2;
	let boundary = (position: number): number => LEFT + (position + 1) * COL;

	const SYMBOL: Record<string, string> = {
		h: 'H',
		x: 'X',
		y: 'Y',
		z: 'Z',
		s: 'S',
		sdg: 'S†',
		t: 'T',
		tdg: 'T†'
	};

	type Span = { id: string; title: string; first: number; last: number };
	let stages = $derived.by(() => {
		const spans: Span[] = [];
		circuit.ops.forEach((o, i) => {
			const id = o.stage ?? '';
			const prev = spans.at(-1);
			if (prev && prev.id === id) prev.last = i;
			else {
				const stage = circuit.stages.find((s) => s.id === id);
				spans.push({ id, title: stage?.title ?? id, first: i, last: i });
			}
		});
		return spans;
	});
	let stageEnds = $derived([-1, ...stages.map((s) => s.last)]);
	let currentStage = $derived(stages.find((s) => afterOp >= s.first && afterOp <= s.last));

	function span(o: GateOp): { top: number; bottom: number } {
		const qs = opQubits(o);
		return { top: wire(Math.min(...qs)), bottom: wire(Math.max(...qs)) };
	}

	function angleText(o: GateOp): string {
		return o.label ? o.label.replace(/^P\((.*)\)$/, '$1') : '';
	}

	function clamp(position: number): number {
		return Math.min(n - 1, Math.max(-1, position));
	}

	function seek(position: number): void {
		const next = clamp(position);
		if (next !== afterOp) onseek?.(next);
	}

	let dragging = false;
	function positionFromPointer(event: PointerEvent): number {
		const svg = event.currentTarget as SVGSVGElement;
		const box = svg.getBoundingClientRect();
		const x = ((event.clientX - box.left) / box.width) * W;
		return Math.round((x - LEFT) / COL) - 1;
	}

	function onkeydown(event: KeyboardEvent): void {
		const next =
			event.key === 'ArrowRight'
				? afterOp + 1
				: event.key === 'ArrowLeft'
					? afterOp - 1
					: event.key === 'Home'
						? -1
						: event.key === 'End'
							? n - 1
							: event.key === 'PageDown'
								? (stageEnds.find((e) => e > afterOp) ?? n - 1)
								: event.key === 'PageUp'
									? (stageEnds.findLast((e) => e < afterOp) ?? -1)
									: undefined;
		if (next === undefined) return;
		event.preventDefault();
		seek(next);
	}

	let valueText = $derived(
		afterOp < 0
			? 'Before the first operation'
			: `After operation ${afterOp + 1} of ${n}${currentStage?.title ? `, in ${currentStage.title}` : ''}`
	);
</script>

<figure class="qte-circuit">
	<figcaption>
		<span class="qte-circuit-title">{title}</span>
		<span class="qte-circuit-status" aria-live="polite">{valueText}</span>
	</figcaption>
	<div class="qte-circuit-scroll">
		<svg
			viewBox="0 0 {W} {H}"
			width={W}
			height={H}
			role="group"
			aria-label="{title}: {circuit.qubits} qubits, {n} operations"
			onpointerdown={(e) => {
				dragging = true;
				(e.currentTarget as SVGSVGElement).setPointerCapture(e.pointerId);
				seek(positionFromPointer(e));
			}}
			onpointermove={(e) => dragging && seek(positionFromPointer(e))}
			onpointerup={() => (dragging = false)}
			onpointercancel={() => (dragging = false)}
		>
			<!-- Stage headings -->
			{#each stages as s (s.first)}
				{@const x0 = LEFT + s.first * COL + 4}
				{@const x1 = LEFT + (s.last + 1) * COL - 4}
				<line class="qte-stage-rule" x1={x0} x2={x1} y1="22" y2="22" />
				<text class="qte-stage" x={(x0 + x1) / 2} y="15" text-anchor="middle"
					>{(x1 - x0) / 6 >= s.title.length
						? s.title
						: s.id.charAt(0).toUpperCase() + s.id.slice(1)}</text
				>
			{/each}

			<!-- Wires and labels -->
			{#each Array.from({ length: circuit.qubits }, (_, q) => q) as q (q)}
				<line class="qte-wire" x1={LEFT - 8} x2={W - 8} y1={wire(q)} y2={wire(q)} />
				<text class="qte-qubit" x={LEFT - 14} y={wire(q) + 4} text-anchor="end">q{q}</text>
			{/each}
			{#each circuit.registers as r (r.name)}
				{@const y0 = wire(r.offset) - 10}
				{@const y1 = wire(r.offset + r.size - 1) + 10}
				<line class="qte-register" x1="40" x2="40" y1={y0} y2={y1} />
				<text
					class="qte-register-name"
					transform="translate(30 {(y0 + y1) / 2}) rotate(-90)"
					text-anchor="middle">{r.name}</text
				>
			{/each}

			<!-- Operations -->
			{#each circuit.ops as o, i (i)}
				{@const x = centre(i)}
				{@const { top, bottom } = span(o)}
				<g class="qte-op" class:qte-future={i > afterOp} class:qte-identity={o.kind === 'identity'}>
					<title>{o.label ?? o.kind}{o.kind === 'identity' ? ` (${o.reason})` : ''}</title>
					{#if o.kind === 'oracle' || o.kind === 'diffusion'}
						<rect
							class="qte-box"
							class:qte-oracle={o.kind === 'oracle'}
							x={x - 20}
							y={top - 12}
							width="40"
							height={bottom - top + 24}
						/>
						<text
							class="qte-box-label qte-perm-label"
							transform="translate({x + 3} {(top + bottom) / 2}) rotate(-90)"
							text-anchor="middle">{o.label ?? (o.kind === 'oracle' ? 'Oracle' : 'Diffuse')}</text
						>
					{:else if o.kind === 'identity'}
						<rect
							class="qte-box qte-dashed"
							x={x - 18}
							y={top - 12}
							width="36"
							height={bottom - top + 24}
						/>
						<text class="qte-box-label" {x} y={(top + bottom) / 2 + 4} text-anchor="middle">×1</text
						>
					{:else if o.kind === 'permutation'}
						{@const reg = {
							top: wire(o.register.offset),
							bottom: wire(o.register.offset + o.register.size - 1)
						}}
						{#each o.controls ?? [] as c (c)}
							<line class="qte-link" x1={x} x2={x} y1={wire(c)} y2={reg.top - 12} />
							<circle class="qte-dot" cx={x} cy={wire(c)} r="4" />
						{/each}
						<rect
							class="qte-box"
							x={x - 21}
							y={reg.top - 12}
							width="42"
							height={reg.bottom - reg.top + 24}
						/>
						{#each (o.label ?? '').split(' mod ') as line, k (k)}
							<text
								class="qte-box-label qte-perm-label"
								{x}
								y={(reg.top + reg.bottom) / 2 + k * 12 - 2}
								text-anchor="middle">{k === 0 ? line : `mod ${line}`}</text
							>
						{/each}
					{:else if o.kind === 'swap'}
						<line class="qte-link" x1={x} x2={x} y1={top} y2={bottom} />
						{#each [o.a, o.b] as q (q)}
							<path
								class="qte-cross"
								d="M{x - 5},{wire(q) - 5} L{x + 5},{wire(q) + 5} M{x + 5},{wire(q) - 5} L{x -
									5},{wire(q) + 5}"
							/>
						{/each}
					{:else if o.kind === 'phase' && o.controls?.length}
						<line class="qte-link" x1={x} x2={x} y1={top} y2={bottom} />
						{#each [...o.controls, o.target] as q (q)}
							<circle class="qte-dot" cx={x} cy={wire(q)} r="4" />
						{/each}
						<text class="qte-angle" x={x + 6} y={bottom + 14} text-anchor="middle"
							>{angleText(o)}</text
						>
					{:else if o.kind === 'single' && o.gate === 'x' && o.controls?.length}
						<line class="qte-link" x1={x} x2={x} y1={top} y2={bottom} />
						{#each o.controls as c (c)}
							<circle class="qte-dot" cx={x} cy={wire(c)} r="4" />
						{/each}
						<circle class="qte-target" cx={x} cy={wire(o.target)} r="9" />
						<path
							class="qte-cross"
							d="M{x - 9},{wire(o.target)} L{x + 9},{wire(o.target)} M{x},{wire(o.target) -
								9} L{x},{wire(o.target) + 9}"
						/>
					{:else}
						{@const t = o.kind === 'single' || o.kind === 'phase' ? o.target : 0}
						{#if 'controls' in o && o.controls?.length}
							<line class="qte-link" x1={x} x2={x} y1={top} y2={bottom} />
							{#each o.controls as c (c)}
								<circle class="qte-dot" cx={x} cy={wire(c)} r="4" />
							{/each}
						{/if}
						<rect class="qte-box" x={x - 13} y={wire(t) - 13} width="26" height="26" />
						<text class="qte-box-label" {x} y={wire(t) + 4} text-anchor="middle"
							>{o.kind === 'single' ? SYMBOL[o.gate] : 'P'}</text
						>
					{/if}
				</g>
			{/each}

			<!-- Playhead -->
			<g
				class="qte-playhead"
				role="slider"
				tabindex="0"
				aria-label="Circuit position"
				aria-valuemin={-1}
				aria-valuemax={n - 1}
				aria-valuenow={afterOp}
				aria-valuetext={valueText}
				{onkeydown}
			>
				<line x1={boundary(afterOp)} x2={boundary(afterOp)} y1="26" y2={H - 4} />
				<rect class="qte-handle" x={boundary(afterOp) - 6} y="26" width="12" height="12" />
			</g>
		</svg>
	</div>
</figure>

<style>
	.qte-circuit {
		display: grid;
		gap: 0.5rem;
		margin: 0;
		padding: 1rem;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: var(--radius-md);
		min-width: 0;
	}

	figcaption {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0.25rem 1rem;
	}

	.qte-circuit-title {
		font-family: var(--font-serif);
		font-size: 1.15rem;
		font-weight: 600;
	}

	.qte-circuit-status {
		font-family: var(--font-mono);
		font-size: 0.8rem;
		color: var(--muted);
	}

	.qte-circuit-scroll {
		overflow-x: auto;
	}

	svg {
		display: block;
		touch-action: none;
		user-select: none;
		cursor: ew-resize;
	}

	.qte-wire {
		stroke: var(--border-strong);
	}

	.qte-qubit,
	.qte-angle,
	.qte-register-name {
		font-family: var(--font-mono);
		font-size: 10px;
		fill: var(--muted);
	}

	.qte-register {
		stroke: var(--border-strong);
	}

	.qte-stage {
		font-family: var(--font-sans);
		font-size: 10px;
		fill: var(--text);
	}

	.qte-stage-rule {
		stroke: var(--accent);
	}

	.qte-box {
		fill: var(--surface);
		stroke: var(--navy);
		stroke-width: 1.5;
	}

	.qte-oracle {
		fill: var(--accent-tint);
	}

	.qte-dashed {
		stroke: var(--border-strong);
		stroke-dasharray: 3 3;
	}

	.qte-box-label {
		font-family: var(--font-mono);
		font-size: 11px;
		font-weight: 700;
		fill: var(--navy);
	}

	.qte-perm-label {
		font-size: 9px;
	}

	.qte-identity .qte-box-label {
		fill: var(--muted);
		font-weight: 400;
	}

	.qte-link,
	.qte-cross {
		stroke: var(--navy);
		stroke-width: 1.5;
		fill: none;
	}

	.qte-dot {
		fill: var(--navy);
	}

	.qte-target {
		fill: var(--surface);
		stroke: var(--navy);
		stroke-width: 1.5;
	}

	.qte-future {
		opacity: 0.4;
	}

	.qte-playhead line {
		stroke: var(--accent);
		stroke-width: 2;
	}

	.qte-handle {
		fill: var(--accent);
	}

	.qte-playhead:focus {
		outline: none;
	}

	.qte-playhead:focus-visible .qte-handle {
		stroke: var(--navy);
		stroke-width: 2;
	}

	@media (prefers-reduced-motion: no-preference) {
		.qte-op {
			transition: opacity var(--qte-motion-fast, 300ms) ease;
		}
	}
</style>
