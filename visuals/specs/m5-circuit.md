# m5-circuit: notes

**Status:** draft for review, 31 October 2026
**Mockup:** `specs/m5-circuit.png` (2× of a 1376 px sheet).
- Frame A: the panel at 1280 × 420, mid-way through modular exponentiation.
- Frame B: inverse QFT complete, with keyboard focus on the playhead.
- Playhead states, and the 375 px phone layout.

**Follows:** the approved `gate-glyphs` for every symbol, pitch, label and state.

This refines `reference/m5-circuit.png` and keeps:
- the 8 wires, the stage headings and the draggable playhead;
- the order of all 21 operations;
- the status line, the inverse QFT angle labels (−π/2, −π/4, −π/8, as the sponsor confirmed in QUESTIONS.md), and measurement on q0–q3.

## Content (BRIEF.md section 6)

| Stage | Operations |
| --- | --- |
| Setup | X on q4 (target starts at 1) |
| Superposition | H on q0, q1, q2, q3 (one column each, as now) |
| Modular exponentiation | Controlled `×7 mod 15` from q0; controlled `×4 mod 15` from q1; `×1` identity blocks from q2 and q3 (nothing to do), greyed |
| Inverse QFT | SWAP q1–q2, SWAP q0–q3, H q0, controlled phase q0–q1 −π/2, H q1, q0–q2 −π/4, q1–q2 −π/2, H q2, q0–q3 −π/8, q1–q3 −π/4, q2–q3 −π/2, H q3 |
| Measure | Meters on q0–q3 in one column |

Wires q0–q3 are labelled `COUNTING`, q4–q7 `TARGET`.

## What changed, and why

| Current | Refined | Why |
| --- | --- | --- |
| Small glyphs; stage rules in gold-bronze | Approved 40 px glyphs. Stage rules in hairline strong; the **current stage** has a 2 px navy rule and an Inter 600 ink label | Gold-bronze is only the playhead, the one thing to look at |
| Status "After operation 21 of 21, in …" | "After ×4 mod 15 · Modular exponentiation": it names the operation, not its index | Meaningful to a non-specialist; no extra numbers to keep in sync |
| No mark on what just happened | The operation just passed takes the gold tint fill | Reader sees what the last step was |
| Stages packed together | 24 px between stages | Groups read as groups |
| Rotated register labels; reddish `×1` | Horizontal mono caps; muted dashed `×1` with a hollow control | As in gate-glyphs |
| Phone circuit cut off with no cue | Sideways scroll under a fixed label gutter, a scroll track, and Step back / Step forward buttons | Usable on a phone without dragging a 2 px line |

## Layout (1280 × 420)

- Panel: white, 1 px hairline, 6 px corners, 16 px padding.
- Header: title in Newsreader 600 18; status in mono 12 muted, right-aligned.
- Stage headings: Inter 12 at y 12 over the stage's rule at y 20.
- Wire pitch 40, with q0 at y 54 in the drawing. Gate pitch 40, register blocks 56, 24 px between stages, 72 px label gutter.

## States

| State | Treatment |
| --- | --- |
| Default playhead | Gold-bronze 2 px line with a 10 × 10 handle (2 px corners), between columns |
| Hover | Handle grows to 14 × 14; cursor `grab`. 300 ms ease-out |
| Keyboard focus | The playhead is a slider (`role="slider"`, `aria-valuetext` = the status line), with a 2 px gold-bronze ring (18 × 18, 4 px corners) round the handle. ← and → step one operation; Home and End jump; Page Up and Page Down jump a stage |
| Active (dragging) | 3 px line, 14 × 14 handle, cursor `grabbing`; snaps to the nearest gap between columns on release |
| Just applied | The operation left of the playhead has the gold tint fill (a register block fills its rectangle; identity blocks never tint) |
| Current stage | 2 px navy rule; Inter 600 ink heading |
| Disabled | Not applicable; while a stage is still computing, the playhead holds and the status reads "Working out the state" |
| Empty / error | Not applicable to a fixed circuit. If the circuit cannot be drawn, the panel says "This circuit could not be drawn" and lists the operations as text |

Gates in this circuit are not editable, so they have no hover or focus. Pointer hover on a gate shows its name in a tooltip, for example "Controlled phase −π/4, q0 to q2".

## Motion

- The playhead moves between columns over **400 ms with a cubic ease-out**. When stepping through a run of operations, each step takes 400 ms.
- The gold tint moves with it (300 ms ease-out).
- **With reduced motion,** the playhead jumps.

## Phone, 375 px

- Panel content 311 px; the 72 px label gutter (wire and register labels) stays fixed.
- The circuit scrolls sideways under the gutter, with a 4 px inset track.
- As the playhead moves it is kept in view, scrolling to about two thirds of the visible width.
- The status line wraps under the title in mono 11.5.
- Two full-width secondary buttons, "‹ Step back" and "Step forward ›", replace dragging as the main control; the handle remains draggable.

## Checklist

- [x] Wires, X, H, the controlled ×7 and ×4, greyed identities, the full inverse QFT, measurement and the playhead.
- [x] Approved gate glyphs only; gold-bronze only on the playhead, its focus ring and the just-applied tint.
- [x] Every state, motion and reduced motion; phone layout.
