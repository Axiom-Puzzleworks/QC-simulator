<!--
	Build circuits on one to four qubits and watch the state change. Gates can be
	dragged onto a wire, or chosen and then placed with a click or tap (which
	also works on touch screens and from the keyboard). Two-qubit gates ask for
	the control wire first, then the target. DESIGN.md section 4, module 4.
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

	function chooseTask(t: Task | undefined, freeQubits = 3): void {
		task = t;
		qubits = t?.qubits ?? freeQubits;
		history = emptyHistory(qubits);
		selected = undefined;
		pendingControl = undefined;
		position = -1;
	}

	function changed(): void {
		position = history.present.length - 1;
	}

	function place(gate: PaletteGate, wire: number): void {
		if (entry(gate).wires === 1) {
			history = add(history, { gate, wires: [wire] });
			changed();
			return;
		}
		if (pendingControl === undefined) {
			pendingControl = wire;
			return;
		}
		if (pendingControl === wire) return;
		history = add(history, { gate, wires: [pendingControl, wire] });
		pendingControl = undefined;
		changed();
	}

	function selectGate(gate: PaletteGate): void {
		selected = selected === gate ? undefined : gate;
		pendingControl = undefined;
	}

	function onWire(wire: number): void {
		if (selected) place(selected, wire);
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

	let prompt = $derived(
		!selected
			? 'Choose a gate, then a wire. Or drag a gate onto a wire.'
			: entry(selected).wires === 1
				? `Place ${entry(selected).label}: choose a wire.`
				: pendingControl === undefined
					? `Place ${entry(selected).label}: choose the ${selected === 'swap' ? 'first' : 'control'} wire.`
					: `Place ${entry(selected).label}: now choose the ${selected === 'swap' ? 'second' : 'target'} wire (not q${pendingControl}).`
	);
</script>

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

	{#if task}
		<div class="callout qte-task" aria-live="polite">
			<p><strong>{task.title}.</strong> {task.goal}</p>
			{#if solved}
				<p class="qte-solved" role="status">Done. That circuit does it.</p>
			{:else}
				<details>
					<summary>Hint</summary>
					<p>{task.hint}</p>
				</details>
			{/if}
		</div>
	{:else}
		<label class="qte-qubits">
			Qubits
			<select
				value={qubits}
				onchange={(e) =>
					chooseTask(undefined, Number((e.currentTarget as HTMLSelectElement).value))}
			>
				{#each [1, 2, 3, 4] as n (n)}<option value={n}>{n}</option>{/each}
			</select>
		</label>
	{/if}

	<div class="qte-palette" role="group" aria-label="Gates">
		{#each PALETTE as p (p.gate)}
			<button
				type="button"
				draggable="true"
				aria-pressed={selected === p.gate}
				title={p.description}
				ondragstart={(e) => {
					dragged = p.gate;
					e.dataTransfer?.setData('text/plain', p.gate);
				}}
				onclick={() => selectGate(p.gate)}
			>
				<span class="mono">{p.label}</span>
				<span class="visually-hidden">: {p.description}</span>
			</button>
		{/each}
	</div>

	<p class="qte-prompt" aria-live="polite">{prompt}</p>

	<div class="qte-wires" role="group" aria-label="Wires">
		{#each Array.from({ length: qubits }, (_, w) => w) as w (w)}
			<button
				type="button"
				class="qte-wire-target"
				class:qte-pending={pendingControl === w}
				disabled={!selected}
				data-wire={w}
				ondragover={(e) => e.preventDefault()}
				ondrop={(e) => ondrop(e, w)}
				onclick={() => onWire(w)}
			>
				Add to <span class="mono">q{w}</span>
			</button>
		{/each}
	</div>

	<CircuitDiagram
		title="Your circuit"
		{circuit}
		afterOp={Math.min(position, history.present.length - 1)}
		onseek={(p) => (position = p)}
	/>

	<div class="qte-button-row">
		<button
			class="button-secondary"
			type="button"
			disabled={!history.past.length}
			onclick={() => {
				history = undo(history);
				changed();
			}}>Undo</button
		>
		<button
			class="button-secondary"
			type="button"
			disabled={!history.future.length}
			onclick={() => {
				history = redo(history);
				changed();
			}}>Redo</button
		>
		<button
			class="button-secondary"
			type="button"
			disabled={!history.present.length}
			onclick={() => {
				history = clear(history);
				changed();
			}}>Clear</button
		>
	</div>

	{#if history.present.length}
		<ol class="qte-steps-list" aria-label="Steps">
			{#each history.present as p, i (i)}
				<li>
					<span class="mono">{entry(p.gate).label}</span> on
					<span class="mono"
						>{p.wires.map((w) => `q${w}`).join(p.gate === 'swap' ? ' and ' : ' → ')}</span
					>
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

<style>
	.qte-playground {
		display: grid;
		gap: 0.9rem;
	}

	.qte-tasks,
	.qte-palette,
	.qte-wires {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}

	.qte-task {
		display: grid;
		gap: 0.4rem;
	}

	.qte-solved {
		font-weight: 700;
		color: var(--navy);
	}

	.qte-qubits {
		display: flex;
		gap: 0.5rem;
		align-items: center;
	}

	select {
		font: inherit;
		padding: 0.3rem;
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-xs);
		background: var(--surface);
		color: var(--text);
	}

	.qte-palette button {
		min-width: 3rem;
		padding: 0.5rem 0.7rem;
		border: 1.5px solid var(--navy);
		border-radius: var(--radius-xs);
		background: var(--surface);
		color: var(--navy);
		font: inherit;
		font-weight: 700;
		cursor: grab;
	}

	.qte-palette button[aria-pressed='true'] {
		background: var(--navy);
		color: #ffffff;
	}

	.qte-prompt {
		color: var(--muted);
		font-size: 0.9rem;
	}

	.qte-wire-target {
		padding: 0.45rem 0.8rem;
		border: 1px dashed var(--border-strong);
		border-radius: var(--radius-xs);
		background: var(--surface-inset);
		color: var(--text);
		font: inherit;
		cursor: pointer;
	}

	.qte-wire-target:disabled {
		cursor: default;
		color: var(--muted);
	}

	.qte-wire-target.qte-pending {
		border-style: solid;
		border-color: var(--accent);
		background: var(--accent-tint);
	}

	.qte-steps-list {
		display: grid;
		gap: 0.3rem;
		margin: 0;
		padding-left: 1.4rem;
	}

	.qte-steps-list button {
		margin-left: 0.5rem;
		padding: 0.1rem 0.45rem;
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-xs);
		background: var(--surface);
		color: var(--text);
		font: inherit;
		font-size: 0.8rem;
		cursor: pointer;
	}
</style>
