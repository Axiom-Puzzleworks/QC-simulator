# m5-histogram: notes

**Status:** draft for review, 31 October 2026
**Mockup:** `specs/m5-histogram.png` (2× of a 1056 px sheet).
- Frame A: before measuring.
- Frame B: after 20 measurements, with keyboard focus on outcome 8.
- The 375 px phone layout.

Both frames are at the manifest size of 960 × 360.
**Follows:** the approved `chart-style-sheet`: navy and gold-bronze only, no phase colour.

This refines `reference/m5-histogram.png` and keeps:
- the title, summary sentence, 16 bins with decimal and 4-bit binary labels;
- the navy predicted bars and the gold observed marks;
- the "Show the numbers" toggle.

## Numbers

- **Predicted:** `1/4` at 0, 4, 8 and 12; binary `0000, 0100, 1000, 1100` (section 6).
- **Tally:** the sponsor-approved ideal run of **20 measurements**, with 0, 4, 8 and 12 each seen **5** times. That gives **15 successes** (4, 8 and 12; 8 succeeds through the multiple check) and **5 failures** (0), a **75%** success rate, matching section 6.

## What changed, and why

| Current | Refined | Why |
| --- | --- | --- |
| Floating max label (`66.7%`) and a dashed line | Ticks `0`, `1/4`, `1/2` in a 44 px gutter, solid hairline gridlines | Chart style sheet |
| Legend under the chart | Legend above: "Predicted" (navy chip) and "Observed tally" (gold line) | Read before the data |
| Tally only as marks; counts only in the sentence | Gold-ink count (mono 11) above each observed mark | The tally reads directly on the chart |
| No success / failure counter | Counter panel: measurements, a navy success bar, successes (outcomes 4, 8, 12), failures (outcome 0), success rate, and the measure button | Required by the manifest; ties the chart to the 75% in section 6 |
| Axis maximum follows the data | Axis fixed at `1/2`. It grows to `3/4` or `1` only if an observed share passes `1/2` | The predicted bars keep the same height between runs, so the eye compares like with like |

## Layout (960 × 360)

- Panel: white, 1 px hairline, 6 px corners, 16 px padding.
- Chart: 680 px wide, 40 px bands, 24 px bars. Binary under every band, since bands are at least 32 px. Possible outcomes are labelled in ink, the rest muted.
- Observed mark: 3 px gold-bronze, the bar's width plus 8 px, at the observed share (count ÷ measurements). Count in mono 11 gold ink, 8 px above.
- Counter: 206 px wide, surface inset, 4 px corners, 12 px padding.
  - Caps label, then the count in mono 28.
  - An 8 px success bar: navy fill on white with a 1 px hairline strong edge.
  - Rows in Inter 12 muted with values in mono ink, and an Inter 11 caption under each row naming its outcomes.
  - Primary button at the bottom.

## States

| State | Treatment |
| --- | --- |
| Before measuring (empty) | Frame A: predicted bars only; no tally legend entry; counter shows `0`, an empty bar, dashes, "No measurements yet. Each one gives 0, 4, 8 or 12." Button reads "Measure" |
| After measuring (default) | Frame B: tally marks and counts; the button reads "Measure again" |
| Hover on a bin | 1 px ink outline, offset 3 px, and the tooltip: "Outcome 8 · 1000", then Predicted `1/4`, Observed `5 of 20` |
| Keyboard focus | 2 px gold-bronze ring round the plot; ← and → move between bins. Frame B shows this |
| Button hover, focus and active | As in the style tile: navy hover `#163c66`, a 2 px gold-bronze ring, no movement |
| Button disabled | While a measurement is in progress (no more than 400 ms), the button is disabled: surface inset, muted label |
| Loading / error | Chart style sheet states; the counter keeps its last values |

**Show the numbers** opens a table of Outcome, Binary, Predicted and Observed (count and share), with a totals row: 20, 15 successes, 5 failures.

## Motion

- A new tally mark rises from the baseline to its share, and the counts and success bar update, over **400 ms with a cubic ease-out**.
- Numbers change at once; they do not count up.
- **With reduced motion,** everything jumps.

## Phone, 375 px

- Chart 311 px; outcome labels on 0, 4, 8 and 12; binary moves into the table.
- The counter becomes a four-cell row (Measured, Successes, Failures, Rate) on surface inset, with the success bar below.
- "Measure again" (primary) and "Show the numbers" (secondary) run full width.

## Checklist

- [x] 16 bins labelled 0–15 with 4-bit binary; four peaks of `1/4`; the tally overlay; the success / failure counter.
- [x] Navy and gold-bronze only; every number from section 6 or the sponsor-approved run.
- [x] Every state, motion, reduced motion and the phone layout.
