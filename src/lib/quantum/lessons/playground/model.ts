// The gate playground's logic, kept free of any UI so it can be tested on its
// own. A circuit is a list of placements (a gate on one or two wires), applied
// in order. Every change goes through history, so undo and redo always work.

import { op, type Circuit, type GateOp } from '../../core/circuit';

export type PaletteGate = 'h' | 'x' | 'y' | 'z' | 's' | 't' | 'cnot' | 'cz' | 'swap';

export type PaletteEntry = {
	gate: PaletteGate;
	label: string;
	/** How many wires the gate needs: for two, the first is the control. */
	wires: 1 | 2;
	description: string;
};

export const PALETTE: readonly PaletteEntry[] = [
	{ gate: 'h', label: 'H', wires: 1, description: 'Hadamard: an even mix of 0 and 1' },
	{ gate: 'x', label: 'X', wires: 1, description: 'NOT: swaps 0 and 1' },
	{ gate: 'y', label: 'Y', wires: 1, description: 'Y: NOT with a phase' },
	{ gate: 'z', label: 'Z', wires: 1, description: 'Z: flips the phase of 1' },
	{ gate: 's', label: 'S', wires: 1, description: 'S: a quarter-turn phase on 1' },
	{ gate: 't', label: 'T', wires: 1, description: 'T: an eighth-turn phase on 1' },
	{
		gate: 'cnot',
		label: 'CNOT',
		wires: 2,
		description: 'Controlled NOT: flips the target if the control is 1'
	},
	{
		gate: 'cz',
		label: 'CZ',
		wires: 2,
		description: 'Controlled Z: flips the phase when both are 1'
	},
	{ gate: 'swap', label: 'SWAP', wires: 2, description: 'Swaps two qubits' }
];

export type Placement = { gate: PaletteGate; wires: number[] };

export function entry(gate: PaletteGate): PaletteEntry {
	return PALETTE.find((p) => p.gate === gate)!;
}

export function toOp({ gate, wires }: Placement): GateOp {
	const label = entry(gate).label;
	switch (gate) {
		case 'cnot':
			return op.cx(wires[0], wires[1], { label });
		case 'cz':
			return op.cphase(wires[0], wires[1], Math.PI, { label: 'P(π)' });
		case 'swap':
			return op.swap(wires[0], wires[1], { label });
		default:
			return op.gate(gate, wires[0], { label });
	}
}

export function toCircuit(qubits: number, placements: readonly Placement[]): Circuit {
	return { qubits, registers: [], stages: [], ops: placements.map(toOp) };
}

export function isValid({ gate, wires }: Placement, qubits: number): boolean {
	const needed = entry(gate).wires;
	return (
		wires.length === needed &&
		wires.every((w) => Number.isInteger(w) && w >= 0 && w < qubits) &&
		new Set(wires).size === wires.length
	);
}

export type History = {
	qubits: number;
	present: Placement[];
	past: Placement[][];
	future: Placement[][];
};

export function emptyHistory(qubits: number): History {
	return { qubits, present: [], past: [], future: [] };
}

function commit(h: History, present: Placement[]): History {
	return { ...h, present, past: [...h.past, h.present], future: [] };
}

export function add(h: History, p: Placement): History {
	if (!isValid(p, h.qubits)) throw new RangeError(`Invalid placement of ${p.gate} on ${p.wires}`);
	return commit(h, [...h.present, p]);
}

export function remove(h: History, index: number): History {
	if (index < 0 || index >= h.present.length) return h;
	return commit(
		h,
		h.present.filter((_, i) => i !== index)
	);
}

export function clear(h: History): History {
	return h.present.length ? commit(h, []) : h;
}

export function undo(h: History): History {
	if (!h.past.length) return h;
	return {
		...h,
		present: h.past[h.past.length - 1],
		past: h.past.slice(0, -1),
		future: [h.present, ...h.future]
	};
}

export function redo(h: History): History {
	if (!h.future.length) return h;
	return { ...h, present: h.future[0], past: [...h.past, h.present], future: h.future.slice(1) };
}

export type Task = {
	id: string;
	title: string;
	qubits: number;
	goal: string;
	hint: string;
	/** Is the final state's measurement distribution the one asked for? */
	check: (probabilities: ArrayLike<number>) => boolean;
};

const near = (a: number, b: number): boolean => Math.abs(a - b) < 1e-9;

export const TASKS: readonly Task[] = [
	{
		id: 'coin',
		title: 'Make a fair coin',
		qubits: 1,
		goal: 'Measuring the qubit gives 0 or 1, each exactly half the time.',
		hint: 'One gate does it: the one that turns |0⟩ into an even mix.',
		check: (p) => near(p[0], 0.5) && near(p[1], 0.5)
	},
	{
		id: 'pair',
		title: 'Make an entangled pair',
		qubits: 2,
		goal: 'Measuring gives 00 or 11, each half the time, and never 01 or 10.',
		hint: 'Make qubit 0 a fair coin, then let it control a NOT on qubit 1.',
		check: (p) => near(p[0], 0.5) && near(p[3], 0.5)
	},
	{
		id: 'eleven',
		title: 'Always measure 11',
		qubits: 2,
		goal: 'Measuring both qubits gives 11 every time.',
		hint: 'Both qubits start at 0. Which gate flips 0 to 1?',
		check: (p) => near(p[3], 1)
	}
];
