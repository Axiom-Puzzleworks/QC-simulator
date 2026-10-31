# m4-gate-playground: notes

**Status:** draft for review, 31 October 2026
**Mockup:** `specs/m4-gate-playground.png` (2× of a 1376 px sheet).
- Frame A: the task "Make an entangled pair", solved.
- Frame B: free play on 4 qubits while placing a CNOT.
- Palette states, and the 375 px tap-to-place phone layout.

Both frames are at the manifest size of 1280 × 720.
**Follows:** `gate-glyphs` (circuit, palette icons, drop targets, playhead) and `chart-style-sheet` (amplitude bars, phase hue).

This refines `reference/m4-gate-playground.png` and `mobile-m4-playground.png`. It keeps:
- the four task tabs and the task card with its "Done" message;
- the gate palette in section 6's order (H, X, Y, Z, S, T, CNOT, CZ, SWAP);
- "Your circuit" with its playhead, Undo / Redo and Clear (renamed Reset, per the manifest), and the operation list with Remove buttons;
- "The state now" with "Show the numbers".

## Numbers (BRIEF.md section 6)

- **Task 2:** 2 qubits; solution H on q0, then CNOT from q0 to q1; result 00 and 11 at 50% each, 01 and 10 never.
- **Free play:** 1 to 4 qubits. Frame B shows the free-play circuit with H on q0, so 0000 and 0001 are at 50% each: the fair coin of task 1 on q0. Outcomes are written q3 to q0, so `0001` means q0 is 1.

## What changed, and why

| Current | Refined | Why |
| --- | --- | --- |
| Palette of letter-only buttons; CNOT, CZ and SWAP as words | 48 px buttons: single-qubit gates as Plex Mono 700 letters; two-qubit gates show their gate-glyph icon above a mono caption | The palette looks like what lands on the wire |
| "Add to q0" / "Add to q1" buttons below the palette | A one-line hint ("Place CNOT: choose the control wire. Esc to cancel."). The next column on every wire shows a dashed 28 px drop target with a "+"; the one under the pointer fills surface inset | Placing happens on the circuit, where the reader is looking; the buttons remain on phones |
| Bars chart dwarfed by a large floating 100% | Chart style sheet: ticks at 0%, 50% and 100%, kets for 2 qubits, decimals for 16 states (binary in the tooltip and table) | Legible at 16 states |
| Task card and tabs styled like generic buttons | Tabs: 40 px, the selected tab navy. The task card is surface inset, with the goal on the left and the status on the right ("Done. That circuit does it.") | Clear hierarchy: what to do, then whether it is done |
| Free play qubit count hidden | "4 qubits" with − and + steppers (1 to 4) in the task card | Section 6: 1 to 4 qubits in free play |

## Layout (1280 × 720)

- Container on paper with 16 px padding. Tabs row, then the task card (12 px below, 12 px by 16 px padding, 6 px corners).
- Two columns, 16 px apart:
  - **Left (flexible):** palette, hint line, and the circuit panel (white card, title Newsreader 600 16, tools at the right as 32 px secondary buttons). Wires at 40 px pitch, 48 px label gutter. Operation list in Inter 13 with mono numbering and Remove buttons.
  - **Right (512):** "The state now": summary sentence, a 480 × 400 amplitude chart, and the data toggle.

## States

| State | Treatment |
| --- | --- |
| Palette default | White, 1 px hairline strong, 4 px corners |
| Palette hover | Surface inset fill |
| Palette keyboard focus | 2 px gold-bronze ring, offset 2 px |
| Palette selected (waiting to be placed) | Navy fill, white glyph |
| Palette unavailable | Surface inset, muted letter, no border. Gates a task does not allow; two-qubit gates on 1 qubit |
| Drop target | Dashed 28 px box with "+" in the next column on every wire. Hover or drag-over: surface inset fill. CNOT asks for the control wire, then the target wire; a wire already chosen shows a navy control dot as a preview |
| Placed gate hover / focus | As in gate-glyphs: surface inset fill, or the gold-bronze ring. Delete or Backspace removes the focused gate |
| Just applied | The newest gate takes the gold tint until the next change |
| Task solved | The task card status reads "**Done.** That circuit does it."; the tab keeps its navy state |
| Empty circuit | Wires only; the hint reads "Choose a gate, then a wire."; the chart shows the all-zero state at 100% |
| Error | An impossible placement (for example, target on the control wire) is refused, and the hint line explains why in ink. No red |
| Undo / Redo / Reset disabled | Muted label and no hover when nothing can be undone, redone or reset |

## Motion

- Bars change over **400 ms with a cubic ease-out**; phases blend the shorter way round.
- The playhead steps to the end over 400 ms.
- Drop-target and palette feedback use 300 ms ease-out.
- A dragged gate follows the pointer exactly, with no snapping animation.
- **With reduced motion,** every change is instant.

## Phone, 375 px (tap-to-place sheet)

- The circuit card shows the wires (40 px pitch, scrolling sideways as in m5-circuit), Undo / Redo / Reset, and a primary "Add a gate" button.
- "Add a gate" opens a bottom sheet:
  - a white panel with a 1 px hairline strong border, 6 px top corners and a 40 × 4 grab bar;
  - the 9 gates in a 5-column grid;
  - after a gate is chosen, the instruction and full-width wire buttons (q0, q1 …). For two-qubit gates, these ask first for the control wire, then the target.
- The sheet closes after placing; Esc or a swipe down cancels.
- "The state now" sits below the circuit, using the chart style sheet's phone rules.

## Checklist

- [x] Gate palette, 4 wires, live amplitude bars for 16 states, the "Make an entangled pair" task card, and Undo, Redo and Reset.
- [x] Numbers from section 6; approved glyphs and chart rules; every state, motion and the 375 px tap-to-place sheet.
