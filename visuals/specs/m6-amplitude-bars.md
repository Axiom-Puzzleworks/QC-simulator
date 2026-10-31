# m6-amplitude-bars: notes

**Status:** draft for review, 31 October 2026
**Mockup:** `specs/m6-amplitude-bars.png` (2× of a 1666 px sheet).
- Frame A: iteration 0.
- Frame B: iteration 6, the peak, with keyboard focus on the slider.
- Frame C: iteration 8, the overshoot.
- The 375 px phone layout.

All three frames are at the manifest size of 1120 × 360, with n = 6.

This refines `reference/m6-amplitude-bars.png`. It keeps the "Every possible key" title, the summary sentence, 64 bars, the phase key and "Show the numbers".

## Numbers (BRIEF.md section 6)

- 2⁶ = 64 keys; starting probability 1/64 (1.6%); classical expected tries: 32; the peak at 6 iterations.
- P(right key) by iteration 0–8: 1.6%, 13.5%, 34.4%, 59.1%, 81.6%, 96.4%, 99.7%, 90.7%, 71.8%.
- **Drawn but not printed:** the wrong keys' heights follow the simulator's arithmetic. Each right-key bar position is the one in the current screenshot (key 45); its value is never named, only "the right key".

## What changed, and why

| Current | Refined | Why |
| --- | --- | --- |
| The y-axis rescales to the largest bar (`99.7%` at the top) | Fixed 0% / 50% / 100% axis on every frame | Growth and the overshoot are only visible on a fixed scale |
| Equal starting bars invisible | At iteration 0 a hairline bracket over the bars reads "every key equal"; the summary gives 1/64 (1.6%) | The "all equal" frame reads at a glance without distorting the scale |
| Long list of kets in the summary | One sentence per frame (all equal; the peak; the overshoot) | Executive register |
| No slider beside the chart | Side panel: iteration count (mono 28) "of 8 · the peak is at 6"; slider 0–8; a 9-bar strip "Chance of the right key, by iteration" with the current bar navy; readout of the right key and the classical comparison | The iteration slider is required; the strip shows rise and fall at once |
| Right key unmarked | A caret and "the right key" under its band | The one thing to look at, without colour |

## Encoding

- Height is probability. Hue is the phase map: the right key stays phase 0 (navy). From iteration 6 the wrong keys' amplitudes are negative (phase π), so their bars turn olive.
- Any bar with probability above 0 is drawn at least 1 px high.

## States

| State | Treatment |
| --- | --- |
| Slider default / hover / drag | 8 px gold handle, 10 px on hover and drag, snapping to whole iterations |
| Slider focus | 2 px gold-bronze ring at a 12 px radius (Frame B). ← and → move one iteration; Home and End go to 0 and 8 |
| Bar hover / focus | 1 px ink outline and tooltip ("Key 45", probability; phase only when π). Arrow keys move along the bars once the chart has focus |
| Strip bar hover | Tooltip "Iteration 6 · 99.7%" |
| Disabled / empty / error | As in the chart style sheet |

## Motion

- Moving the slider animates the bars over **400 ms with a cubic ease-out**. Probabilities blend; the phase colour flips the shorter way round.
- **With reduced motion,** the bars jump.

## Phone, 375 px

- Bars at 311 px with labels 0, 16, 32, 48 and 63.
- The slider sits under the chart, full width.
- A readout (right key, classical) replaces the side panel; the strip moves into "Show the numbers".

## Checklist

- [x] Iteration 0 (all equal), the optimal iteration (one tall bar), the overshoot (the tall bar falling), and the iteration slider.
- [x] n = 6, numbers from section 6 only; every state, motion and the phone layout.
