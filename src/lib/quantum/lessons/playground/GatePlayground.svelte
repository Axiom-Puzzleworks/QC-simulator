<!--
	Build circuits on one to four qubits and watch the state change, built to
	visuals/specs/m4-gate-playground.md. Choose a gate from the palette, then a
	drop target on the circuit (or drag the gate there); two-qubit gates ask
	for the control wire first, then the target. Placed gates can be focused
	and removed with Delete. On a phone, "Add a gate" opens a sheet with the
	gates and the wire buttons. DESIGN.md section 4, module 4.
-->
<script lang="ts">
	import { runCircuit } from '../../core/circuit';
	import AmplitudeBars from '../../viz/AmplitudeBars.svelte';
	import CircuitDiagram from '../../viz/CircuitDiagram.svelte';
	import {
		PALETTE,
		TASKS,
		add,
		clear,
		emptyHistory,
		entry,
		redo,
		remove,
		toCircuit,
		undo,
		type PaletteGate,
		type Task
	} from './model';

	let task: Task | undefined = $state(TASKS[0]);
	let qubits = $state(TASKS[0].qubits);
	let history = $state(emptyHistory(TASKS[0].qubits));

	let selected: PaletteGate | undefined = $state();
	/** First wire chosen for a two-qubit gate, waiting for the second. */
	let pendingControl: number | undefined = $state();
	let position = $state(-1);
	/** A refused placement, explained on the hint line (never in red). */
	let refusal = $state('');
	/** The phone's "Add a gate" sheet. */
	let sheetOpen = $state(false);

	let circuit = $derived(toCircuit(qubits, history.present));
	let final = $derived(runCircuit(circuit).state);
	let shown = $derived(
		position >= history.present.length - 1 || history.present.length === 0
			? final
			: runCircuit(circuit, { stopAfter: position }).state
	);
	let solved = $derived(
		task ? task.check(final.probabilities()) && history.present.length > 0 : false
	);

	function cancel(): void {
		selected = undefined;
		pendingControl = undefined;
		refusal = '';
	}

	function chooseTask(t: Task | undefined, freeQubits = 3): void {
		task = t;
		qubits = t?.qubits ?? freeQubits;
		history = emptyHistory(qubits);
		position = -1;
		sheetOpen = false;
		cancel();
	}

	function changed(): void {
		position = history.present.length - 1;
	}

	function place(gate: PaletteGate, wire: number): void {
		refusal = '';
		if (entry(gate).wires === 1) {
			history = add(history, { gate, wires: [wire] });
			changed();
			sheetOpen = false;
			return;
		}
		if (pendingControl === undefined) {
			pendingControl = wire;
			return;
		}
		if (pendingControl === wire) {
			refusal = `${entry(gate).label} needs two different wires. Choose a wire other than q${wire}.`;
			return;
		}
		history = add(history, { gate, wires: [pendingControl, wire] });
		pendingControl = undefined;
		changed();
		sheetOpen = false;
	}

	function selectGate(gate: PaletteGate): void {
		if (selected === gate) cancel();
		else {
			cancel();
			selected = gate;
		}
	}

	function onWire(wire: number): void {
		if (selected) place(selected, wire);
		else refusal = 'Choose a gate first, then a wire.';
	}

	// Drag and drop (mouse). Touch and keyboard use select-then-place instead.
	let dragged: PaletteGate | undefined;
	function ondrop(event: DragEvent, wire: number): void {
		event.preventDefault();
		const gate = dragged ?? (event.dataTransfer?.getData('text/plain') as PaletteGate);
		dragged = undefined;
		if (!gate || !PALETTE.some((p) => p.gate === gate)) return;
		selected = gate;
		place(gate, wire);
	}

	let lead = $derived(selected ? `Place ${entry(selected).label}:` : '');
	let prompt = $derived(
		!selected
			? 'Choose a gate, then a wire.'
			: entry(selected).wires === 1
				? 'choose a wire. Esc to cancel.'
				: pendingControl === undefined
					? `choose the ${selected === 'swap' ? 'first' : 'control'} wire. Esc to cancel.`
					: `now choose the ${selected === 'swap' ? 'second' : 'target'} wire (not q${pendingControl}).`
	);

	function describe(p: { gate: PaletteGate; wires: number[] }): string {
		const label = entry(p.gate).label;
		if (p.wires.length === 1) return `${label} on q${p.wires[0]}`;
		return p.gate === 'swap'
			? `${label} q${p.wires[0]} and q${p.wires[1]}`
			: `${label} from q${p.wires[0]} to q${p.wires[1]}`;
	}
</script>

<svelte:window
	onkeydown={(e) => {
		if (e.key === 'Escape' && (selected || sheetOpen)) {
			cancel();
			sheetOpen = false;
		}
	}}
/>

{#snippet palette(compact: boolean)}
	<div class="qte-palette" class:qte-palette-compact={compact} role="group" aria-label="Gates">
		{#each PALETTE as p (p.gate)}
			<button
				type="button"
				class="qte-glyph"
				class:qte-two={p.wires === 2}
				draggable={!compact && (p.wires === 1 || qubits > 1)}
				disabled={p.wires === 2 && qubits < 2}
				aria-pressed={selected === p.gate}
				title={p.description}
				ondragstart={(e) => {
					dragged = p.gate;
					e.dataTransfer?.setData('text/plain', p.gate);
				}}
				onclick={() => selectGate(p.gate)}
			>
				{#if p.gate === 'cnot'}
					<svg viewBox="0 0 20 24" aria-hidden="true"
						><line x1="10" y1="4" x2="10" y2="16" /><circle
							class="qte-g-dot"
							cx="10"
							cy="4"
							r="2.5"
						/><circle class="qte-g-target" cx="10" cy="16" r="5" /><path
							d="M5,16 H15 M10,11 V21"
						/></svg
					>
				{:else if p.gate === 'cz'}
					<svg viewBox="0 0 20 24" aria-hidden="true"
						><line x1="10" y1="4" x2="10" y2="18" /><circle
							class="qte-g-dot"
							cx="10"
							cy="4"
							r="2.5"
						/><circle class="qte-g-dot" cx="10" cy="18" r="2.5" /></svg
					>
				{:else if p.gate === 'swap'}
					<svg viewBox="0 0 20 24" aria-hidden="true"
						><line x1="10" y1="4" x2="10" y2="20" /><path
							d="M6.5,0.5 L13.5,7.5 M13.5,0.5 L6.5,7.5 M6.5,16.5 L13.5,23.5 M13.5,16.5 L6.5,23.5"
						/></svg
					>
				{/if}
				<span class="qte-glyph-label mono" aria-hidden="true">{p.label}</span>
				<span class="visually-hidden">{p.label}: {p.description}</span>
			</button>
		{/each}
	</div>
{/snippet}

<div class="qte-playground">
	<div class="qte-tasks" role="group" aria-label="Tasks">
		{#each TASKS as t (t.id)}
			<button
				type="button"
				class={task?.id === t.id ? 'button' : 'button-secondary'}
				aria-pressed={task?.id === t.id}
				onclick={() => chooseTask(t)}>{t.title}</button
			>
		{/each}
		<button
			type="button"
			class={task === undefined ? 'button' : 'button-secondary'}
			aria-pressed={task === undefined}
			onclick={() => chooseTask(undefined)}>Free play</button
		>
	</div>

	<div class="qte-task" aria-live="polite">
		{#if task}
			<div class="qte-task-goal">
				<p><strong>{task.title}.</strong> {task.goal}</p>
				{#if !solved}
					<details>
						<summary>Hint</summary>
						<p>{task.hint}</p>
					</details>
				{/if}
			</div>
			{#if solved}
				<p class="qte-solved" role="status"><strong>Done.</strong> That circuit does it.</p>
			{/if}
		{:else}
			<p class="qte-task-goal"><strong>Free play.</strong> Build any circuit on 1 to 4 qubits.</p>
			<div class="qte-qubits" role="group" aria-label="Number of qubits">
				<span class="mono">{qubits} qubit{qubits === 1 ? '' : 's'}</span>
				<button
					type="button"
					class="qte-step"
					aria-label="Fewer qubits"
					disabled={qubits <= 1}
					onclick={() => chooseTask(undefined, qubits - 1)}>−</button
				>
				<button
					type="button"
					class="qte-step"
					aria-label="More qubits"
					disabled={qubits >= 4}
					onclick={() => chooseTask(undefined, qubits + 1)}>+</button
				>
			</div>
		{/if}
	</div>

	<div class="qte-playground-body">
		<div class="qte-playground-build">
			<div class="qte-desktop-only">
				{@render palette(false)}
				<p class="qte-prompt" aria-live="polite">
					{#if lead}<strong>{lead}</strong>{/if}
					{prompt}
					{#if refusal}<span class="qte-refusal">{refusal}</span>{/if}
				</p>
			</div>

			<div class="qte-circuit-card">
				<CircuitDiagram
					title="Your circuit"
					emptyText="Choose a gate, then a wire."
					{circuit}
					afterOp={Math.min(position, history.present.length - 1)}
					onseek={(p) => (position = p)}
					targets={{ pending: pendingControl, onwire: onWire, ondrop }}
					onremove={(i) => {
						history = remove(history, i);
						changed();
					}}
				>
					{#snippet tools()}
						<button
							class="button-secondary qte-tool"
							type="button"
							disabled={!history.past.length}
							onclick={() => {
								history = undo(history);
								changed();
							}}>Undo</button
						>
						<button
							class="button-secondary qte-tool"
							type="button"
							disabled={!history.future.length}
							onclick={() => {
								history = redo(history);
								changed();
							}}>Redo</button
						>
						<button
							class="button-secondary qte-tool"
							type="button"
							disabled={!history.present.length}
							onclick={() => {
								history = clear(history);
								changed();
							}}>Reset</button
						>
						<button
							class="button qte-tool qte-phone-only"
							type="button"
							aria-expanded={sheetOpen}
							onclick={() => (sheetOpen = !sheetOpen)}>Add a gate</button
						>
					{/snippet}
				</CircuitDiagram>

				{#if history.present.length}
					<ol class="qte-steps-list" aria-label="Steps">
						{#each history.present as p, i (i)}
							<li>
								<span class="mono">{describe(p)}</span>
								<button
									type="button"
									onclick={() => {
										history = remove(history, i);
										changed();
									}}>Remove<span class="visually-hidden"> step {i + 1}</span></button
								>
							</li>
						{/each}
					</ol>
				{/if}
			</div>

			{#if sheetOpen}
				<!-- The phone's tap-to-place sheet. -->
				<div class="qte-sheet qte-phone-only" role="dialog" aria-label="Choose a gate">
					<span class="qte-sheet-grab" aria-hidden="true"></span>
					<h3>Choose a gate</h3>
					{@render palette(true)}
					{#if selected}
						<p class="qte-sheet-hint">
							<strong>{lead}</strong>
							{prompt.replace(' Esc to cancel.', '')}
							{#if refusal}<span class="qte-refusal">{refusal}</span>{/if}
						</p>
						<div class="qte-sheet-wires">
							{#each Array.from({ length: qubits }, (_, w) => w) as w (w)}
								<button
									type="button"
									class="button-secondary"
									class:qte-pending={pendingControl === w}
									data-sheet-wire={w}
									onclick={() => onWire(w)}>q{w}</button
								>
							{/each}
						</div>
					{/if}
				</div>
			{/if}
		</div>

		<AmplitudeBars
			title={position < history.present.length - 1
				? `State after step ${position + 1}`
				: 'The state now'}
			probabilities={shown.probabilities()}
			phases={shown.phases()}
			bits={qubits}
			scale="unit"
		/>
	</div>
</div>

<style>
	.qte-playground {
		container-type: inline-size;
		display: grid;
		gap: 12px;
	}

	.qte-tasks {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}

	/* The task card: surface inset, the goal left and the status right. */
	.qte-task {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: flex-start;
		gap: 8px 24px;
		padding: 12px 16px;
		background: var(--surface-inset);
		border-radius: 6px;
	}

	.qte-task p {
		margin: 0;
	}

	.qte-task-goal {
		display: grid;
		gap: 4px;
	}

	.qte-solved {
		color: var(--text);
	}

	.qte-qubits {
		display: flex;
		align-items: center;
		gap: 8px;
	}

	.qte-step {
		width: 28px;
		height: 28px;
		border: 1px solid var(--border-strong);
		border-radius: 4px;
		background: var(--surface);
		color: var(--text);
		font: inherit;
		cursor: pointer;
	}

	.qte-step:disabled {
		color: var(--muted);
		cursor: not-allowed;
	}

	.qte-step:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}

	.qte-playground-body {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 32rem);
		gap: 16px;
		align-items: start;
	}

	.qte-playground-build {
		display: grid;
		gap: 12px;
		min-width: 0;
	}

	.qte-desktop-only {
		display: grid;
		gap: 6px;
	}

	.qte-phone-only {
		display: none;
	}

	/* Palette: 48 px buttons; single-qubit gates as letters, two-qubit gates
	   as their glyph over a mono caption (gate-glyphs). */
	.qte-palette {
		display: flex;
		flex-wrap: wrap;
		gap: 4px;
	}

	.qte-glyph {
		display: grid;
		place-items: center;
		align-content: center;
		width: 48px;
		height: 48px;
		padding: 0;
		border: 1px solid var(--border-strong);
		border-radius: 4px;
		background: var(--surface);
		color: var(--text);
		cursor: grab;
		transition: background-color var(--qte-motion-fast) ease-out;
	}

	.qte-glyph-label {
		font-size: 14px;
		font-weight: 700;
	}

	.qte-two .qte-glyph-label {
		font-size: 9px;
		font-weight: 400;
		letter-spacing: 0.04em;
	}

	.qte-glyph svg {
		width: 16px;
		height: 20px;
		overflow: visible;
	}

	.qte-glyph svg line,
	.qte-glyph svg path {
		stroke: var(--navy);
		stroke-width: 1.5;
		stroke-linecap: round;
		fill: none;
	}

	.qte-g-dot {
		fill: var(--navy);
	}

	.qte-g-target {
		fill: var(--surface);
		stroke: var(--navy);
		stroke-width: 1.5;
	}

	.qte-glyph:hover:not(:disabled) {
		background: var(--surface-inset);
	}

	.qte-glyph:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}

	/* Selected (waiting to be placed): navy fill, white glyph. */
	.qte-glyph[aria-pressed='true'],
	.qte-glyph[aria-pressed='true']:hover {
		background: var(--navy);
		border-color: var(--navy);
		color: #ffffff;
	}

	.qte-glyph[aria-pressed='true'] svg line,
	.qte-glyph[aria-pressed='true'] svg path {
		stroke: #ffffff;
	}

	.qte-glyph[aria-pressed='true'] .qte-g-dot {
		fill: #ffffff;
	}

	.qte-glyph[aria-pressed='true'] .qte-g-target {
		fill: var(--navy);
		stroke: #ffffff;
	}

	/* Unavailable: surface inset, muted, no border. */
	.qte-glyph:disabled {
		background: var(--surface-inset);
		border-color: transparent;
		color: var(--muted);
		cursor: not-allowed;
	}

	.qte-glyph:disabled svg line,
	.qte-glyph:disabled svg path {
		stroke: var(--muted);
	}

	.qte-glyph:disabled .qte-g-dot {
		fill: var(--muted);
	}

	.qte-glyph:disabled .qte-g-target {
		fill: var(--surface-inset);
		stroke: var(--muted);
	}

	.qte-prompt {
		margin: 0;
		font-size: 14px;
		color: var(--muted);
	}

	.qte-prompt strong {
		color: var(--text);
	}

	.qte-refusal {
		display: block;
		color: var(--text);
	}

	.qte-circuit-card {
		display: grid;
		gap: 8px;
	}

	.qte-tool {
		min-height: 32px;
		padding: 0 12px;
		font-size: 14px;
	}

	.qte-steps-list {
		display: grid;
		gap: 6px;
		margin: 0;
		padding-left: 1.6rem;
		font-size: 13px;
	}

	.qte-steps-list li::marker {
		font-family: var(--font-mono);
	}

	.qte-steps-list button {
		margin-left: 0.5rem;
		padding: 0.1rem 0.45rem;
		border: 1px solid var(--border-strong);
		border-radius: 4px;
		background: var(--surface);
		color: var(--text);
		font: inherit;
		font-size: 12px;
		cursor: pointer;
	}

	.qte-sheet {
		gap: 10px;
		padding: 12px 16px 16px;
		background: var(--surface);
		border: 1px solid var(--border-strong);
		border-radius: 6px 6px 0 0;
	}

	.qte-sheet-grab {
		justify-self: center;
		width: 40px;
		height: 4px;
		border-radius: 2px;
		background: var(--border-strong);
	}

	.qte-sheet h3 {
		margin: 0;
		font-family: var(--font-serif);
		font-size: 16px;
	}

	.qte-palette-compact {
		display: grid;
		grid-template-columns: repeat(5, 48px);
		gap: 8px;
	}

	.qte-sheet-hint {
		margin: 0;
		font-size: 13px;
	}

	.qte-sheet-wires {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(5rem, 1fr));
		gap: 8px;
	}

	.qte-sheet-wires .qte-pending {
		background: var(--navy);
		border-color: var(--navy);
		color: #ffffff;
	}

	@container (max-width: 900px) {
		.qte-playground-body {
			grid-template-columns: minmax(0, 1fr);
		}
	}

	/* Phone: tap to place through the sheet. */
	@container (max-width: 560px) {
		.qte-desktop-only {
			display: none;
		}

		.qte-phone-only {
			display: inline-flex;
		}

		div.qte-phone-only {
			display: grid;
		}
	}
</style>
