# m2-euclid-ladder: notes

**Status:** draft for review, 31 October 2026
**Mockup:** `specs/m2-euclid-ladder.png` (2× of a 1400 px sheet). Frames: step 2 in progress, and complete, each at the manifest size of 640 × 360.

This refines `reference/m2-euclid-ladder.png`. It keeps the four divisions, the working back and the check.

## Numbers (section 6)

| Step | Division | Quotient | Remainder |
| --- | --- | --- | --- |
| 1 | 3 ÷ 8 | 0 | 3 |
| 2 | 8 ÷ 3 | 2 | 2 |
| 3 | 3 ÷ 2 | 1 | 1 |
| 4 | 2 ÷ 1 | 2 | 0 |

Working back: 3 × 3 − 1 × 8 = 1, so d = 3. Check: 3 × 3 = 9 = 1 mod 8.

## What changed, and why

| Current | Refined | Why |
| --- | --- | --- |
| A small static table with tiny text | A ladder: each division is a 40 px rung (mono 14), stepped 24 px right of the one above | Reads as a descent, step by step |
| No step-through | "Next step" (primary) and "Back" (secondary); a "Step n of 4" status line | The manifest's animated steps, under the reader's control |
| All rows shown at once | Done rungs white; the current rung gold tint; future rungs dashed hairline with hairline-strong text | Focus on the step in hand |
| Result buried in the caption | The result block under the ladder: the working-back line with **d = 3** in bold, the check in muted mono | The answer stands out |

## States and motion

- **Buttons:** style tile states. Next becomes "Start again" at the end; Back is disabled at step 1.
- **Arrow keys** also move between steps.
- **Stepping:** the next rung fills from dashed to tint over 300 ms ease-out. The result block appears after rung 4 (400 ms fade). **With reduced motion,** it is instant.

## Phone, 375 px

Rungs indent 12 px instead of 24, at the full 311 px width. The buttons run full width under the result.
