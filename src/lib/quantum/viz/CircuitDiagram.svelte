<!--
	A circuit drawn as a timeline: one horizontal wire per qubit, one column per
	operation, grouped under stage headings. Built to the gate glyph sheet
	(visuals/specs/gate-glyphs.md): 40 px cells, 56 px register-block columns,
	1.5 px navy strokes, IBM Plex Mono letters, and gold-bronze only for the
	playhead, keyboard focus and the tint on the operation just applied.

	The 72 px label gutter stays put while the wires scroll sideways beneath it,
	and the circuit scrolls to keep the playhead in view.

	Drag the playhead, click the diagram, or focus the playhead and use the keyboard:
	  Left/Right  one operation      Home/End  start or end
	  PageUp/Down previous or next stage boundary
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	import { opQubits, type Circuit, type GateOp } from '../core/circuit';

	type Props = {
		circuit: Circuit;
		/** Last operation applied: -1 for none, up to ops.length - 1. */
		afterOp: number;
		/** Called with the new position when the visitor moves the playhead. */
		onseek?: (afterOp: number) => void;
		title?: string;
		/** Shown over the first wire when the circuit has no operations. */
		emptyText?: string;
		/** Qubits measured at the end, drawn as meters in a final column. */
		measure?: readonly number[];
		/** Buttons beside the title, such as Undo, Redo and Reset. */
		tools?: Snippet;
		/**
		 * Drop targets in the next column on every wire (the gate playground):
		 * click, Enter or a dropped gate places there. `pending` is a wire already
		 * chosen as a control, previewed as a navy dot.
		 */
		targets?: {
			pending?: number;
			onwire: (wire: number) => void;
			ondrop: (event: DragEvent, wire: number) => void;
		};
		/** Makes placed gates focusable; Delete or Backspace removes the focused one. */
		onremove?: (index: number) => void;
	};

	let {
		circuit,
		afterOp,
		onseek,
		title = 'Circuit',
		emptyText,
		measure,
		tools,
		targets,
		onremove
	}: Props = $props();

	const CELL = 40; // gate column and wire pitch
	const BLOCK = 56; // register-block column
	const GUTTER = 72;
	const PAD = 8; // before the first column
	const TOP = 32; // stage headings above the first wire
	const STAGE_GAP = 24; // between stages (m5-circuit)

	let n = $derived(circuit.ops.length);
	let wide = (o: GateOp): boolean =>
		o.kind === 'permutation' ||
		o.kind === 'identity' ||
		o.kind === 'oracle' ||
		o.kind === 'diffusion';
	// Left and right edge of each column, with a gap wherever the stage changes.
	let columns = $derived.by(() => {
		const starts: number[] = [];
		const ends: number[] = [];
		let x = PAD;
		circuit.ops.forEach((o, i) => {
			if (i > 0 && o.stage !== circuit.ops[i - 1].stage) x += STAGE_GAP;
			starts.push(x);
			x += wide(o) ? BLOCK : CELL;
			ends.push(x);
		});
		return { starts, ends, end: x };
	});
	/** The measurement column, after the last operation. */
	let measureX = $derived(measure?.length ? columns.end + (n ? STAGE_GAP : 0) : undefined);
	/** Centre of the drop-target column, after the last operation. */
	let targetX = $derived((n ? columns.end + 8 : PAD) + CELL / 2);
	let W = $derived(
		Math.max(
			(measureX === undefined ? columns.end : measureX + CELL) + 24,
			targets ? targetX + CELL : 0
		)
	);
	let overWire: number | undefined = $state();
	let H = $derived(TOP + circuit.qubits * CELL + 14);
	let wire = (q: number): number => TOP + q * CELL + CELL / 2;
	let centre = (i: number): number => (columns.starts[i] + columns.ends[i]) / 2;
	/** The x of the playhead after `position` (-1 is before everything): in the gap after it. */
	let boundary = (position: number): number =>
		n === 0
			? PAD
			: position < 0
				? columns.starts[0] - 2
				: position >= n - 1
					? columns.ends[n - 1] + 2
					: (columns.ends[position] + columns.starts[position + 1]) / 2;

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

	/** A plain name for an operation, for the status line and hover titles. */
	function opName(o: GateOp): string {
		switch (o.kind) {
			case 'single': {
				const c = o.controls?.[0];
				if (c !== undefined && o.gate === 'x') return `CNOT, q${c} to q${o.target}`;
				return `${SYMBOL[o.gate]}${c !== undefined ? `, controlled by q${c},` : ''} on q${o.target}`;
			}
			case 'phase': {
				const c = o.controls?.[0];
				if (c === undefined) return `${o.label ?? 'Phase'} on q${o.target}`;
				return angleText(o)
					? `Controlled phase ${angleText(o)}, q${c} to q${o.target}`
					: `CZ, q${c} and q${o.target}`;
			}
			case 'swap':
				return `SWAP q${o.a} and q${o.b}`;
			case 'identity':
				return `${o.label ?? '×1'}, nothing to do`;
			default:
				return o.label ?? o.kind;
		}
	}

	/** The angle of a controlled phase, with a true minus sign; none for CZ (angle pi). */
	function angleText(o: GateOp): string {
		if (o.kind !== 'phase' || Math.abs(Math.abs(o.angle) - Math.PI) < 1e-12) return '';
		const text = o.label ? o.label.replace(/^P\((.*)\)$/, '$1') : '';
		return text.replace(/-/g, '−');
	}

	function clamp(position: number): number {
		return Math.min(n - 1, Math.max(-1, position));
	}

	function seek(position: number): void {
		const next = clamp(position);
		if (next !== afterOp) onseek?.(next);
	}

	let dragging = $state(false);
	function positionFromPointer(event: PointerEvent): number {
		const svg = event.currentTarget as SVGSVGElement;
		const x = event.clientX - svg.getBoundingClientRect().left;
		let best = -1;
		for (let p = -1; p < n; p++) {
			if (Math.abs(boundary(p) - x) < Math.abs(boundary(best) - x)) best = p;
		}
		return best;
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

	// Keep the playhead in view: when it leaves the visible part, scroll it back
	// to about two thirds of the width (m5-circuit; 300 ms, instant with reduced motion).
	let scroller: HTMLDivElement | undefined = $state();
	$effect(() => {
		const x = boundary(afterOp);
		if (!scroller) return;
		const { scrollLeft, clientWidth } = scroller;
		if (x < scrollLeft + 16 || x > scrollLeft + clientWidth - 16) {
			scroller.scrollTo({
				left: Math.max(0, x - (clientWidth * 2) / 3),
				behavior: prefersReducedMotion.current ? 'auto' : 'smooth'
			});
		}
	});

	// Names the operation rather than its index: "After ×4 mod 15 · Modular exponentiation".
	let valueText = $derived(
		afterOp < 0 || n === 0
			? 'Before the first operation'
			: `After ${opName(circuit.ops[afterOp])}${currentStage?.title ? ` · ${currentStage.title}` : ''}`
	);
	let figureWidth = $state(800);
</script>

<figure class="qte-circuit" bind:clientWidth={figureWidth}>
	<figcaption>
		<span class="qte-circuit-title">{title}</span>
		{#if tools}<span class="qte-circuit-tools">{@render tools()}</span>{/if}
		<span class="qte-circuit-status" aria-live="polite">{valueText}</span>
	</figcaption>
	<div class="qte-circuit-body">
		<!-- The fixed label gutter: wire labels and horizontal register labels. -->
		<svg class="qte-gutter" width={GUTTER} height={H} viewBox="0 0 {GUTTER} {H}" aria-hidden="true">
			{#each circuit.registers as r (r.name)}
				<text class="qte-register-name" x="0" y={wire(r.offset) - 14}>{r.name.toUpperCase()}</text>
			{/each}
			{#each Array.from({ length: circuit.qubits }, (_, q) => q) as q (q)}
				<line class="qte-wire" x1={GUTTER - 4} x2={GUTTER} y1={wire(q)} y2={wire(q)} />
				<text
					class="qte-qubit"
					x={GUTTER - 10}
					y={wire(q)}
					dominant-baseline="middle"
					text-anchor="end">q{q}</text
				>
			{/each}
		</svg>
		<div class="qte-circuit-scroll" bind:this={scroller}>
			<svg
				viewBox="0 0 {W} {H}"
				width={W}
				height={H}
				role="group"
				aria-label="{title}: {circuit.qubits} qubits, {n} operations"
				onpointerdown={(e) => {
					// Drop targets and removable gates handle their own clicks.
					if ((e.target as Element).closest('[data-wire], .qte-removable')) return;
					dragging = true;
					(e.currentTarget as SVGSVGElement).setPointerCapture(e.pointerId);
					seek(positionFromPointer(e));
				}}
				onpointermove={(e) => dragging && seek(positionFromPointer(e))}
				class:qte-grabbing={dragging}
				onpointerup={() => (dragging = false)}
				onpointercancel={() => (dragging = false)}
			>
				<!-- Stage headings: Inter 12 muted over a hairline; the current stage
				     in Inter 600 ink over a 2 px navy rule. -->
				{#each stages.filter((s) => s.id !== '') as s (s.first)}
					{@const x0 = columns.starts[s.first]}
					{@const x1 = columns.ends[s.last]}
					{@const current = s === currentStage}
					<line
						class="qte-stage-rule"
						class:qte-current={current}
						x1={x0}
						x2={x1}
						y1="22"
						y2="22"
					/>
					<text class="qte-stage" class:qte-current={current} x={x0} y="14"
						>{(x1 - x0) / 7 >= s.title.length
							? s.title
							: (x1 - x0) / 7 >= s.id.length
								? s.id.charAt(0).toUpperCase() + s.id.slice(1)
								: ''}</text
					>
				{/each}

				<!-- Wires -->
				{#each Array.from({ length: circuit.qubits }, (_, q) => q) as q (q)}
					<line class="qte-wire" x1="0" x2={W} y1={wire(q)} y2={wire(q)} />
				{/each}
				{#if n === 0 && emptyText}
					<text
						class="qte-empty"
						x={targets ? targetX + 22 : PAD + 4}
						y={targets ? wire(0) + 5 : wire(0) - 10}>{emptyText}</text
					>
				{/if}

				<!-- Operations -->
				{#each circuit.ops as o, i (i)}
					{@const x = centre(i)}
					{@const { top, bottom } = span(o)}
					<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
					<g
						class="qte-op"
						class:qte-future={i > afterOp}
						class:qte-applied={i === afterOp}
						class:qte-removable={!!onremove}
						tabindex={onremove ? 0 : undefined}
						role={onremove ? 'button' : undefined}
						aria-label={onremove ? `${opName(o)}. Press Delete to remove.` : undefined}
						onkeydown={onremove
							? (e: KeyboardEvent) => {
									if (e.key === 'Delete' || e.key === 'Backspace') {
										e.preventDefault();
										onremove(i);
									}
								}
							: undefined}
					>
						{#if onremove}
							<rect
								class="qte-op-ring"
								x={columns.starts[i] + 2}
								y={top - 18}
								width={columns.ends[i] - columns.starts[i] - 4}
								height={bottom - top + 36}
								rx="4"
							/>
						{/if}
						<title>{o.kind === 'identity' ? `${o.label ?? '×1'}: ${o.reason}` : opName(o)}</title>
						{#if o.kind === 'oracle' || o.kind === 'diffusion'}
							<rect
								class="qte-box"
								x={x - 24}
								y={top - 14}
								width="48"
								height={bottom - top + 28}
								rx="2"
							/>
							<text class="qte-block-sub" {x} y={(top + bottom) / 2 + 4} text-anchor="middle"
								>{o.label ?? (o.kind === 'oracle' ? 'Oracle' : 'Diffuse')}</text
							>
						{:else if o.kind === 'identity'}
							{@const control = o.qubits.length > 1 ? o.qubits[0] : undefined}
							{@const block = control === undefined ? o.qubits : o.qubits.slice(1)}
							{@const bTop = wire(Math.min(...block)) - 14}
							{@const bBottom = wire(Math.max(...block)) + 14}
							{#if control !== undefined}
								<line class="qte-link qte-dashed" x1={x} x2={x} y1={wire(control) + 4} y2={bTop} />
								<circle class="qte-hollow" cx={x} cy={wire(control)} r="4" />
							{/if}
							<rect
								class="qte-box qte-dashed"
								x={x - 24}
								y={bTop}
								width="48"
								height={bBottom - bTop}
								rx="2"
							/>
							<text
								class="qte-letter qte-muted"
								{x}
								y={(bTop + bBottom) / 2 + 5}
								text-anchor="middle">×1</text
							>
						{:else if o.kind === 'permutation'}
							{@const reg = {
								top: wire(o.register.offset) - 14,
								bottom: wire(o.register.offset + o.register.size - 1) + 14
							}}
							{@const parts = (o.label ?? '').split(' mod ')}
							{#each o.controls ?? [] as c (c)}
								<line class="qte-link" x1={x} x2={x} y1={wire(c)} y2={reg.top} />
								<circle class="qte-dot" cx={x} cy={wire(c)} r="4" />
							{/each}
							<rect
								class="qte-box"
								x={x - 24}
								y={reg.top}
								width="48"
								height={reg.bottom - reg.top}
								rx="2"
							/>
							<text class="qte-letter" {x} y={(reg.top + reg.bottom) / 2 - 2} text-anchor="middle"
								>{parts[0]}</text
							>
							{#if parts[1]}
								<text
									class="qte-block-sub"
									{x}
									y={(reg.top + reg.bottom) / 2 + 14}
									text-anchor="middle">mod {parts[1]}</text
								>
							{/if}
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
							{#if angleText(o)}
								<text class="qte-angle" {x} y={bottom + 16} text-anchor="middle"
									>{angleText(o)}</text
								>
							{/if}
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
							<rect class="qte-box" x={x - 14} y={wire(t) - 14} width="28" height="28" rx="2" />
							<text class="qte-letter" {x} y={wire(t) + 5} text-anchor="middle"
								>{o.kind === 'single' ? SYMBOL[o.gate] : 'P'}</text
							>
						{/if}
					</g>
				{/each}

				<!-- Measurement: meters on the measured wires, in a column of their own. -->
				{#if measureX !== undefined && measure}
					{@const cx = measureX + CELL / 2}
					<line class="qte-stage-rule" x1={measureX} x2={measureX + CELL} y1="22" y2="22" />
					<text class="qte-stage" x={measureX} y="14">Measure</text>
					<g class="qte-op" class:qte-future={afterOp < n - 1}>
						<title>Measure {measure.map((q) => `q${q}`).join(', ')}</title>
						{#each measure as q (q)}
							{@const w = wire(q)}
							<rect class="qte-box" x={cx - 14} y={w - 14} width="28" height="28" rx="2" />
							<path class="qte-link" d="M{cx - 8},{w + 7} A8,8 0 0 1 {cx + 8},{w + 7}" />
							<path class="qte-link" d="M{cx},{w + 7} L{cx + 5.5},{w - 5}" />
							<circle class="qte-dot" {cx} cy={w + 7} r="1.75" />
						{/each}
					</g>
				{/if}

				<!-- Playhead: gold-bronze, 2 px, with a 10 x 10 handle on top. -->
				<g
					class="qte-playhead"
					class:qte-dragging={dragging}
					style:transform="translateX({boundary(afterOp)}px)"
					role="slider"
					tabindex="0"
					aria-label="Circuit position"
					aria-valuemin={-1}
					aria-valuemax={n - 1}
					aria-valuenow={afterOp}
					aria-valuetext={valueText}
					{onkeydown}
				>
					<line x1="0" x2="0" y1="26" y2={H - 6} />
					<rect class="qte-handle" x="-5" y="24" width="10" height="10" rx="2" />
					<rect class="qte-handle-focus" x="-9" y="20" width="18" height="18" rx="4" />
				</g>
			</svg>
			<!-- Drop targets: a dashed box with "+" in the next column on every wire,
			     as real buttons over the drawing (click, Enter, or drop a gate). -->
			{#if targets}
				{#each Array.from({ length: circuit.qubits }, (_, q) => q) as q (q)}
					<button
						type="button"
						class="qte-drop"
						class:qte-over={overWire === q}
						style:left="{targetX - 14}px"
						style:top="{wire(q) - 14}px"
						data-wire={q}
						aria-label={targets.pending === q ? `q${q}, chosen as the control` : `Place on q${q}`}
						onclick={() => targets.onwire(q)}
						ondragenter={(e) => e.preventDefault()}
						ondragover={(e) => {
							e.preventDefault();
							overWire = q;
						}}
						ondragleave={() => (overWire = undefined)}
						ondrop={(e) => {
							overWire = undefined;
							targets.ondrop(e, q);
						}}
					>
						{#if targets.pending === q}<span class="qte-drop-dot"></span>{:else}<span
								class="qte-drop-plus">+</span
							>{/if}
					</button>
				{/each}
			{/if}
		</div>
	</div>
	{#if onseek && figureWidth < 560}
		<!-- On a phone, buttons replace dragging as the main control. -->
		<div class="qte-step-buttons">
			<button
				class="button-secondary"
				type="button"
				disabled={afterOp <= -1}
				onclick={() => seek(afterOp - 1)}>‹ Step back</button
			>
			<button
				class="button-secondary"
				type="button"
				disabled={afterOp >= n - 1}
				onclick={() => seek(afterOp + 1)}>Step forward ›</button
			>
		</div>
	{/if}
</figure>

<style>
	.qte-circuit {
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
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: baseline;
		gap: 4px 16px;
	}

	.qte-circuit-tools {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-left: auto;
	}

	.qte-circuit-tools :global(button) {
		white-space: nowrap;
	}

	.qte-circuit-tools + .qte-circuit-status {
		flex-basis: 100%;
	}

	.qte-circuit-scroll {
		position: relative;
	}

	.qte-drop {
		position: absolute;
		display: grid;
		place-items: center;
		width: 28px;
		height: 28px;
		padding: 0;
		border: 1px dashed var(--border-strong);
		border-radius: 2px;
		background: var(--surface);
		cursor: pointer;
		transition: background-color var(--qte-motion-fast) ease-out;
	}

	.qte-drop.qte-over,
	.qte-drop:hover {
		background: var(--surface-inset);
	}

	.qte-drop:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}

	.qte-drop-plus {
		font-family: var(--font-mono);
		font-size: 14px;
		line-height: 1;
		color: var(--muted);
	}

	.qte-drop-dot {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: var(--navy);
	}

	.qte-removable:focus {
		outline: none;
	}

	.qte-op-ring {
		fill: none;
		stroke: none;
	}

	.qte-removable {
		cursor: pointer;
	}

	.qte-removable:hover .qte-box:not(.qte-dashed) {
		fill: var(--surface-inset);
	}

	.qte-removable:focus-visible .qte-op-ring {
		stroke: var(--accent);
		stroke-width: 2;
	}

	.qte-circuit-title {
		font-family: var(--font-serif);
		font-size: 18px;
		line-height: 24px;
		font-weight: 600;
		color: var(--text);
	}

	.qte-circuit-status {
		font-family: var(--font-mono);
		font-size: 12px;
		color: var(--muted);
	}

	@media (max-width: 560px) {
		.qte-circuit-status {
			flex-basis: 100%;
			font-size: 11.5px;
		}
	}

	.qte-circuit-body {
		display: flex;
		min-width: 0;
	}

	.qte-gutter {
		flex: none;
		display: block;
	}

	/* The wires scroll beneath the fixed gutter, with a 4 px inset track. */
	.qte-circuit-scroll {
		flex: 1;
		min-width: 0;
		overflow-x: auto;
		padding-bottom: 8px;
		scrollbar-width: thin;
		scrollbar-color: var(--border-strong) var(--surface-inset);
	}

	.qte-circuit-scroll::-webkit-scrollbar {
		height: 4px;
	}

	.qte-circuit-scroll::-webkit-scrollbar-track {
		background: var(--surface-inset);
	}

	.qte-circuit-scroll::-webkit-scrollbar-thumb {
		background: var(--border-strong);
	}

	svg {
		display: block;
		touch-action: pan-y;
		user-select: none;
	}

	.qte-circuit-scroll svg {
		cursor: ew-resize;
	}

	.qte-wire {
		stroke: var(--border-strong);
		stroke-width: 1;
	}

	.qte-qubit {
		font-family: var(--font-mono);
		font-size: 11px;
		fill: var(--muted);
	}

	.qte-register-name {
		font-family: var(--font-mono);
		font-size: 10px;
		letter-spacing: 0.08em;
		fill: var(--muted);
	}

	.qte-stage {
		font-family: var(--font-sans);
		font-size: 12px;
		fill: var(--muted);
	}

	.qte-stage.qte-current {
		font-weight: 600;
		fill: var(--text);
	}

	.qte-stage-rule {
		stroke: var(--border-strong);
		stroke-width: 1;
	}

	.qte-stage-rule.qte-current {
		stroke: var(--navy);
		stroke-width: 2;
	}

	.qte-empty {
		font-family: var(--font-sans);
		font-size: 13px;
		fill: var(--muted);
	}

	.qte-box {
		fill: var(--surface);
		stroke: var(--navy);
		stroke-width: 1.5;
		stroke-linejoin: round;
	}

	.qte-box.qte-dashed {
		fill: none;
		stroke: var(--border-strong);
		stroke-dasharray: 4 3;
	}

	.qte-letter {
		font-family: var(--font-mono);
		font-size: 14px;
		font-weight: 700;
		fill: var(--text);
	}

	.qte-letter.qte-muted {
		fill: var(--muted);
	}

	.qte-block-sub,
	.qte-angle {
		font-family: var(--font-mono);
		font-size: 11px;
		font-weight: 400;
	}

	.qte-block-sub {
		fill: var(--text);
	}

	.qte-angle {
		fill: var(--muted);
	}

	.qte-link,
	.qte-cross {
		stroke: var(--navy);
		stroke-width: 1.5;
		stroke-linecap: round;
		fill: none;
	}

	.qte-link.qte-dashed {
		stroke: var(--border-strong);
		stroke-dasharray: 3 3;
	}

	.qte-dot {
		fill: var(--navy);
	}

	.qte-hollow {
		fill: var(--surface);
		stroke: var(--border-strong);
		stroke-width: 1.5;
	}

	.qte-target {
		fill: var(--surface);
		stroke: var(--navy);
		stroke-width: 1.5;
	}

	/* The operation the playhead has just passed takes the gold tint. Gates in a
	   drawn circuit are not editable, so they have no hover state (m5-circuit). */
	.qte-applied .qte-box:not(.qte-dashed),
	.qte-applied .qte-target {
		fill: var(--accent-tint);
	}

	.qte-future {
		opacity: 0.45;
	}

	.qte-playhead line {
		stroke: var(--accent);
		stroke-width: 2;
	}

	.qte-playhead {
		cursor: grab;
	}

	.qte-grabbing,
	.qte-grabbing .qte-playhead {
		cursor: grabbing;
	}

	.qte-handle {
		fill: var(--accent);
		transform-box: fill-box;
		transform-origin: center;
		transition: transform var(--qte-motion-fast, 300ms) ease-out;
	}

	/* Hover and dragging: the handle grows to 14 x 14; while dragging the line is 3 px. */
	.qte-playhead:hover .qte-handle,
	.qte-dragging .qte-handle {
		transform: scale(1.4);
	}

	.qte-dragging line {
		stroke-width: 3;
	}

	.qte-step-buttons {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 8px;
	}

	.qte-step-buttons button {
		padding-inline: 8px;
		white-space: nowrap;
	}

	.qte-handle-focus {
		fill: none;
		stroke: none;
	}

	.qte-playhead:focus {
		outline: none;
	}

	.qte-playhead:focus-visible .qte-handle-focus {
		stroke: var(--accent);
		stroke-width: 2;
	}

	@media (prefers-reduced-motion: no-preference) {
		/* The playhead steps between columns over 400 ms, cubic ease-out. */
		.qte-playhead:not(.qte-dragging) {
			transition: transform 400ms cubic-bezier(0.33, 1, 0.68, 1);
		}

		.qte-op,
		.qte-box,
		.qte-target {
			transition:
				opacity var(--qte-motion-fast, 300ms) ease-out,
				fill var(--qte-motion-fast, 300ms) ease-out;
		}
	}
</style>
