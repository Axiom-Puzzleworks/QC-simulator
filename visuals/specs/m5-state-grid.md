# m5-state-grid: notes

**Status:** draft for review, 31 October 2026
**Mockup:** `specs/m5-state-grid.png`, 3350 × 2702 (2× of a 1675 px sheet). It shows the four key frames at the manifest size of 560 × 560, plus the 375 px phone layout.
**Follows:** the approved `chart-style-sheet` (grid cells, tooltip, phone readout) and `phase-colour-map`.

This refines `reference/m5-state-grid-1-setup.png` to `-4-after-iqft.png` and `reference/mobile-m5-walkthrough.png`. It keeps the 16 × 16 grid, the title "Both registers", the summary sentence, keyboard navigation, the tooltip and the "Show the numbers" toggle.

## The four frames (BRIEF.md section 6)

| Frame | Lit cells | Probability | Phase |
| --- | --- | --- | --- |
| 1 · Setup | counting 0, target 1 | 1 | 0 (navy) |
| 2 · Superposition | counting 0–15, all at target 1 | 1/16 each | 0 |
| 3 · Modular exponentiation | counting x at target 7^x mod 15: targets cycle 1, 7, 4, 13 | 1/16 each | 0 |
| 4 · After the inverse QFT | counting 0, 4, 8, 12 by target 1, 4, 7, 13 | 1/16 each; each column totals 1/4 | as below |

Frame 4 phases. Column 0 is all navy, column 8 alternates navy and olive (0 and π), and columns 4 and 12 step through all four quarter turns in opposite directions:

| Target \ counting | 0 | 4 | 8 | 12 |
| --- | --- | --- | --- | --- |
| 1 | 0 | 0 | 0 | 0 |
| 4 | 0 | π | 0 | π |
| 7 | 0 | 3π/2 | π | π/2 |
| 13 | 0 | π/2 | π | 3π/2 |

## What changed, and why

| Current | Refined | Why |
| --- | --- | --- |
| Rotated y-axis title "Target register value" | Horizontal axis names: "Target register value · ROWS" above the grid, "Counting register value · COLUMNS" below | Rotated text is slow to read; the mono caps tags say which axis is which |
| All axis numbers the same weight | Values that hold probability in ink, the rest muted | The answer (0, 4, 8, 12) stands out without colour |
| 30 px pitch with the legend elsewhere | 26 px pitch (24 px cells, 2 px gaps, 2 px corners), with the 40 px phase key at top right | The phase key sits where the colours are |
| A pointer hint in mono under the grid | The tooltip and focus ring carry it; the hint moves into the accessible description | Less text in the frame |
| Phone axis numbers of about 7 px | 18 px pitch filling 311 px. Numbers at mono 11 on every 4th value, 15, and every value holding probability. Axis names written once above | Fixes the weakness named in the brief |
| Phone tooltip | The fixed readout panel (counting, target, probability, phase) | As in the chart style sheet |

## Encoding

- **Hue is phase:** `phase-colour-map`, OKLab interpolated.
- **Size is probability:** a lit cell's coloured square has side √(P / P_max) of the cell, where P_max is the largest probability in the current frame. In all four key frames every lit cell has the same probability, so every lit cell is full.
- The summary sentence states the probabilities in numbers.
- Empty cells are surface inset `#eef1ee`.

## Layout (desktop, 560 × 560)

- Panel: white, 1 px hairline, 6 px corners, 16 px padding.
- Title "Both registers" in Newsreader 600 18; a one-line summary in Inter 14 muted, numbers in mono 13 ink. The phase key (40 px) sits at top right.
- Axis name: Inter 12 muted plus a mono caps 10.5 tag, 12 px below the summary.
- Grid: 48 px left gutter; row numbers right-aligned 8 px from the grid; column numbers 14 px below. Both mono 11.
- Column axis name under the column numbers, aligned with the grid.

## States

| State | Treatment |
| --- | --- |
| Default | As above |
| Hover on a cell | 1 px ink outline, offset 3 px, and the tooltip: "Counting 12, target 13", then Probability `1/16` and Phase (chip plus `3π/2`). The amplitude row is left out because section 6 gives no amplitude values for the grid |
| Keyboard focus | The grid is one tab stop (`role="grid"`) with a 2 px gold-bronze ring, offset 4 px, round the grid. Arrow keys move the current cell; Home and End go to the row ends; Page Up and Page Down move four rows. The current cell shows the hover outline and tooltip. Frame 4 shows this state |
| Active / selected (phone) | Tapping a cell outlines it and fills the readout |
| Disabled | Not applicable; before the walkthrough starts the grid shows Frame 1 |
| Empty | Not reachable: some cell always holds probability |
| Loading | Static frame with every cell surface inset and "Working out the state" (chart style sheet), only after 300 ms |
| Error | "This grid could not be drawn", with "Show the numbers" still available |

**Show the numbers** (under the panel, outside the 560 frame) opens a table of the lit cells only: Counting, Target, Probability, Phase. Mono 12, sorted by counting then target.

## Motion

- Between frames, cells change over **400 ms with a cubic ease-out**. Probabilities blend; phase colours blend along the shorter way round the circle in OKLab.
- No cell moves position.
- **With reduced motion,** the frames swap instantly.

## Phone, 375 px

- Panel content 311 px.
- Grid pitch 18 (16 px cells, 2 px gaps), 24 px row-number gutter.
- Axis names written once above the grid: "Rows: target register value / Columns: counting register value".
- Readout panel below the grid, starting on the most probable cell. Full-width "Show the numbers".

## Checklist

- [x] All four frames exactly as in section 6, including the frame 4 phases.
- [x] Hue for phase, size for probability, palette and phase map only.
- [x] Focus, hover and tooltip states; motion and reduced motion; the phone layout fixes the label size.
