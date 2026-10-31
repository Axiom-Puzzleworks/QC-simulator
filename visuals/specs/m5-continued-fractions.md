# m5-continued-fractions: notes

**Status:** draft for review, 31 October 2026
**Mockup:** `specs/m5-continued-fractions.png` (2× of a 1056 px sheet).
- Frame A: this run measured 4.
- Frame B: this run measured 8, with keyboard focus on the row for 0.
- The 375 px phone layout.

Both frames are at the manifest size of 960 × 400.

This refines `reference/m5-continued-fractions.png`. That screen's numbered worked steps for the current measurement stay as they are, below this panel. The panel adds what the manifest requires: **all four possible measurements side by side**, so the reader sees why 0 fails and why 8 still succeeds.

## Content (BRIEF.md section 6)

| Measured | Binary | Phase x/16 | Fraction | Candidate | Check | Result |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 0000 | 0/16 = 0 | 0 | — | No period to test | **Fails**: no information; try again |
| 4 | 0100 | 4/16 = 0.25 | 1/4 | r = 4 | 7⁴ = 1 · passes | **Success** |
| 8 | 1000 | 8/16 = 0.5 | 1/2 | r = 2 | 7² ≠ 1 · fails; multiple r = 4 · passes | **Success** via the multiple |
| 12 | 1100 | 12/16 = 0.75 | 3/4 | r = 4 | 7⁴ = 1 · passes | **Success** |

Footer: success rate **75%** with the multiple check, **50%** without.

The working text's continued-fraction notation (`[0; 4]` and its convergents) is not in section 6, so it is left out of this panel. The existing worked-steps text keeps it.

## What changed, and why

| Current | Refined | Why |
| --- | --- | --- |
| One case at a time, as a numbered vertical list | All four cases as rows, each read left to right through the same five steps joined by the style tile's process arrow | One picture, one idea: the same method on every outcome, and only 0 fails |
| Step labels as 11 px bold captions | Mono caps column headers on a surface inset band | Calmer; scannable like a table in a board paper |
| No marker of the actual run | This run's row takes the gold tint; the header says "This run measured 4" | The one thing to look at |
| Success shown only in the text | Result words: **Success** (ink) or **Fails** (muted), with a one-line reason | Never colour alone |

## Layout (960 × 400)

- Panel: white, 1 px hairline, 6 px corners, 16 px padding.
- Title in Newsreader 600 18; status in mono 12 at the right; one-sentence summary in Inter 14 muted (symbols in mono).
- Grid columns: 96 | 16 arrow | 112 | 16 | 64 | 16 | 112 | 16 | flexible | 16 | 140, with 10 px gaps and 12 px row padding.
- Rows: at least 62 px high, 1 px hairline rules. Header row 28 px, surface inset, 1 px hairline strong below.
- Measured value in mono 18 ink, with binary in mono 11 muted. Steps in mono 14. Check in mono 12.5 (two lines for 8). Result in Inter 600 14 with an Inter 11.5 muted reason.

## States

| State | Treatment |
| --- | --- |
| This run (current) | Gold tint `#f2e6c8` row |
| Default row | White |
| Hover | Surface inset row (not on the current row) |
| Keyboard focus | Rows are a listbox; ↑ and ↓ move, Enter selects. The focused row has a 2 px gold-bronze ring inside its edge |
| Selected | Selecting a row shows that case in the worked-steps text below; the gold tint stays on this run's row |
| Before any measurement | All rows default; the status reads "No measurement yet"; the footer stays |
| Disabled / error | Not applicable: the table is fixed arithmetic |

## Motion

- The gold tint moves to a new run's row over 300 ms ease-out. Nothing slides.
- **With reduced motion,** it is instant.

## Phone, 375 px

- The cases stack as cards (4 px corners, 1 px hairline).
- This run's card comes first: gold tint, expanded to show phase, fraction, candidate and check as label and value rows.
- The other three are collapsed to measured value, binary and result; tapping one expands it.
- The footer stays below.

## Checklist

- [x] Measured 4 → 4/16 = 1/4 → r = 4; measured 12 → 12/16 = 3/4 → r = 4; measured 8 → 8/16 = 1/2 → r = 2 fails, multiple 4 passes; measured 0 → no information, run fails.
- [x] Numbers from section 6 only; the gold tint is the one accent.
- [x] Every state, motion and the phone layout.
