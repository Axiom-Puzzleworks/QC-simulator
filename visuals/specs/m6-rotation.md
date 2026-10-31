# m6-rotation: notes

**Status:** draft for review, 31 October 2026
**Mockup:** `specs/m6-rotation.png` (2× of a 1404 px sheet).
- Frame A: iteration 6.
- Frame B: iteration 8, past the answer.
- The 375 px phone layout.

Both frames are at the manifest size of 420 × 420.

This refines `reference/m6-rotation.png` and keeps:
- the half circle, the horizontal "everything else" axis, the vertical answer axis;
- the navy state vector and the dots for successive iterations.

## Geometry

- Position after k iterations: angle (2k + 1)·asin(1/8) from "everything else", on a 160 px radius (120 on the phone). The starting amplitude 1/8 is from section 6.
- The vertical axis is labelled **"the answer"**, as the manifest asks (it was "the right key").
- **No angles are printed.** The current screen's degree figures (93.3°, 14.4°) are not in section 6. The readout gives the iteration and P(right key) from section 6 instead: 99.7% at 6, 71.8% at 8.

## What changed, and why

| Current | Refined | Why |
| --- | --- | --- |
| Future positions drawn the same as past ones | Past positions: 3.5 px hairline-strong dots. Future positions: hollow 3 px. Each labelled with its iteration in mono 10.5; the current one in ink | Shows the walk so far and where it would go |
| Gold arc showing the angle, plus a gold dashed axis | The answer axis is a 1 px navy dash; the only gold is the current state's 7 px tip | One accent: where the state is now |
| Long prose with degree figures | Readout panel (Iteration, Right key) and one plain sentence | Canonical numbers only; executive register |

## States

- The view follows `m6-amplitude-bars`' iteration slider and has no controls of its own.
- Hover on a dot shows "Iteration k · P% right key" from the section 6 table.
- The figure is described to screen readers by the readout text.
- **Motion:** when the iteration changes, the vector turns the shorter way over 400 ms with a cubic ease-out. **With reduced motion,** it jumps.

## Phone, 375 px

The drawing scales to a 120 px radius within 311 px, with the readout below.

## Checklist

- [x] "The answer" axis, the "everything else" axis, and the state vector with its successive positions.
- [x] Numbers from section 6 only; motion and the phone layout.
