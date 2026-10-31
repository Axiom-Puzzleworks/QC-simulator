# chart-style-sheet: notes

**Status:** draft for review, 31 October 2026
**Mockup:** `specs/chart-style-sheet.png`, 2880 × 3412 (2× of 1440 wide), real fonts.
**Builds on:** the approved `style-tile` and the delivered `phase-colour-map` (`assets/phase-colour-map.json`, 24 stops).

This sheet refines the charts that already exist (`reference/m5-histogram.png`, `m3-interference.png`, `m6-amplitude-bars.png`, `phase-wheel.png`, `mobile-m5-walkthrough.png`). It keeps their structure, data and controls (navy predicted bars, gold observed marks, decimal-plus-binary outcome labels, the "Show the numbers" toggle) and changes only hierarchy, spacing, legibility and finish.

---

## 1. What changed from the current charts, and why

| Current | Refined | Why |
| --- | --- | --- |
| The only value label is the maximum, floating above the plot (`66.7%`, `99.7%`) | Ticks at 0 and the maximum (at most one between), in a 44 px left gutter, mono 11, right-aligned | A reader can see what the height means without hunting; the floating number read as data |
| Dashed gridline at the maximum | Solid 1 px hairline gridlines, one per tick | Calmer; dashes were busier than the data |
| Legend under the chart | Legend above the plot, under the title | Read before the data, not after |
| All 16 binary labels at every width | Binary under every band only when bands are at least 32 px; otherwise only under possible outcomes | At narrower widths the 16 binary strings collide; the possible ones are the ones that matter |
| Outcome labels all the same weight | Ink for possible outcomes, muted for impossible ones | The four answers (0, 4, 8, 12) stand out without extra colour |
| Tick text around 9 px on phones | Never below 11 px; every 4th label on phones | Fixes the weakness the brief names in `mobile-m5-walkthrough.png` |
| Floating tooltip on phones | Fixed readout panel under the chart, filled by tapping a mark | Fingers hide floating tooltips; the readout also suits screen readers |
| Bars full band width in m3 | 60% of the band, 3 to 48 px | Consistent bar rhythm across every chart |
| Phase key only as a separate block | 40 px wheel at the top right of every phase-coloured chart | Hue is always explained where it is used |

---

## 2. The chart panel

| Part | Specification |
| --- | --- |
| Panel | Surface `#ffffff`, 1 px hairline `#dde2df`, 6 px corners, 16 px padding. No shadow |
| Title | Newsreader 600, 18/24, ink `#10233a`. Smaller panels may use 16/20 |
| Summary | Inter 14/20, muted ink `#4a5a72`, 4 px below the title, 12 px above the plot. Numbers in IBM Plex Mono at 13 px, ink. One sentence with the key values. Also the chart's accessible description (`aria-describedby`) |
| Legend | Inter 12, muted. Navy 10 × 10 chip (2 px corners) for bars; 14 × 3 gold-bronze line for observed. 16 px between entries, 8 px above the plot |
| Phase key | `phase-colour-map.svg` at 40 px, top right, aligned with the plot's top. The full 96 px wheel with labels appears once per page |
| Data table toggle | Secondary button, 36 px high, 12 px sides, Inter 600 14, 1 px hairline strong. Reads "Show the numbers" or "Hide the numbers"; `aria-expanded`. 4 px below the outcome labels |

## 3. Axes, gridlines and labels

- **Value gutter:** 44 px on desktop, 36 px on phone. Tick labels in IBM Plex Mono 11, muted ink, right-aligned 8 px left of the plot, vertically centred on their gridline.
- **Ticks:** 0 and the maximum, plus at most one between. Values are written exactly as in BRIEF.md section 6: fractions where section 6 uses fractions (`1/16`, `1/4`), percentages where it uses percentages (`50%`, `100%`).
- **Gridlines:** 1 px hairline `#dde2df`, solid, one per tick above 0.
- **Baseline:** 1 px hairline strong `#c4ccd3`.
- **Outcome labels:** IBM Plex Mono 12, centred on the band, 17 px below the baseline. Ink if the outcome is possible, muted if not. Kets such as `|0⟩` are set the same way.
- **Binary labels:** IBM Plex Mono 10.5, muted, 16 px below the outcome label. Shown under every band when the band is at least 32 px; otherwise only under possible outcomes. On phones, binary moves into the readout and the table.
- **No axis titles** unless the outcome labels are ambiguous. Where needed (the state grid), they are Inter 12 muted, horizontal, placed above the axis. They are never rotated.

## 4. Marks

| Mark | Specification |
| --- | --- |
| Amplitude bar | Height = probability. Fill = `phase-colour-map` at the amplitude's phase. Width = 60% of the band, rounded, minimum 3 px, maximum 48 px. 2 px top corners (or a quarter of the width if smaller), square base on the baseline |
| Bar without phase (histogram, gauges) | Same geometry, navy `#0e2a4a` |
| Observed (histogram) | 3 px gold-bronze `#a8781f` horizontal line at the observed frequency, the bar's width plus 8 px, butt caps |
| Line | 2 px navy, round joins and caps. Points: 3.5 px radius navy, 2 px white halo |
| Current value (line, slider-linked charts) | Gold-bronze: a 1 px vertical rule through the plot, a 6 px radius ring (2.5 px stroke, white fill), and its value in mono 12 ink, 10 px right and 8 px above. This is the chart's one accent |
| Grid cell (state grid) | Square, 2 px corners, 2 px gaps. Empty: surface inset `#eef1ee`. Lit: phase map at the cell's phase. Probability shows as the cell's area: a lit cell's coloured square has side √(P / P_max) of the cell. At the key frames every lit cell has the same probability, so all are full |

**Phase colour appears only in amplitude bars and grid cells,** plus the phase key and the chips that label them. Histograms, lines and gauges use navy and gold-bronze only.

## 5. Interaction states

| State | Treatment |
| --- | --- |
| Default | As above |
| Hover on a mark | 1 px ink outline, offset 3 px (around a bar from its top to the baseline, around a cell), plus the tooltip |
| Keyboard focus | The chart's plot is one tab stop (`role="group"` or `"grid"`), with a 2 px gold-bronze outline offset 2 px around the plot. Arrow keys move the current mark; it shows the hover outline and tooltip. Home and End jump to the first and last mark |
| Active (pressed or tapped) | Same as focus on the tapped mark; on phones it fills the readout |
| Disabled | Charts are never disabled. A chart waiting for an earlier step shows the empty state |
| Empty | Axes, ticks and labels stay where they will be; the plot holds a two-line centred message: Inter 600 13 ink ("Nothing measured yet") over Inter 12 muted ("Run the circuit to see outcomes.") |
| Loading | Same frame with static surface-inset placeholder bars and Inter 12 muted "Working out the state". Shown only if the work takes longer than 300 ms. No shimmer, spinner, pulse or animated ellipsis |
| Error | Same frame, Inter 600 13 ink "This chart could not be drawn", over Inter 12 muted "The numbers are still available below." No red, no icon. The data table toggle stays enabled |

## 6. Tooltip

- **Box:** white, 1 px hairline strong, 4 px corners, 8 px by 12 px padding, **no shadow**. It sits 8 px above the mark, centred, and is kept inside the panel. It flips below the mark when there is no room above.
- **Content:** title in Inter 600 12, ink ("Outcome |1⟩"). Then rows with the label in Inter 12 muted on the left and the value in IBM Plex Mono 12 ink on the right, 20 px rows. The order is always **Amplitude, Probability, Phase**. The phase row has an 8 × 8 chip (2 px corners) before the phase in words, so phase is never shown by colour alone.
- **Non-phase charts** show their own rows (for example Outcome, Binary, Probability).
- **Behaviour:** it appears on hover or keyboard focus and is hidden by Esc or by moving off. It is also announced by a polite live region with the same text.

## 7. Data table ("Show the numbers")

It opens directly below the chart and adds to it; it never replaces the chart.

- Header row: surface inset, Inter 600 11.5, ink, aligned to the bottom, 1 px hairline strong below.
- Cells: IBM Plex Mono 12, right-aligned, 32 px rows, 1 px hairline rules.
- Columns follow BRIEF.md section 6 tables. The histogram table, for example, is Measured, Binary, Probability, Phase x/16.
- A phase column, where present, shows chip and text.

## 8. Motion

- Bars grow and shrink, and cells change, over **400 ms with a cubic ease-out**. Probabilities blend linearly; phase colours blend in OKLab along the shorter way round the circle.
- The tooltip and the data table fade in or out over **300 ms ease-out**.
- Nothing loops, bounces or overshoots.
- **With reduced motion,** every change jumps to its end state.

## 9. Phone, 375 px

- Panel padding 16; the plot is 311 px wide with a 36 px value gutter.
- Outcome labels on every 4th band (0, 4, 8, 12) in mono 12. Ticks stay at mono 11. No text is ever below 11 px.
- Binary labels are hidden under the plot and shown in the readout and the table.
- **The readout replaces the tooltip:** a surface inset panel under the plot (4 px corners, 8 px by 12 px padding), with a two-column grid of Inter 12 muted labels and mono 12 ink values. It fills when a mark is tapped and starts on the most likely outcome.
- The phase key stays at 40 px, top right beside the title.
- The data table toggle runs the full width of the panel.
- For the state grid on phones: cells of 17 px with 2 px gaps fit 16 columns in 311 px. Axis labels are 0, 4, 8, 12 and 15 at mono 11 minimum, with horizontal axis titles above the grid. That spec belongs to `m5-state-grid`.

## 10. Numbers on this sheet

All are from BRIEF.md section 6:
- **Module 3:** the qubit's default state (`|0⟩` 75.0%, `|1⟩` 25.0%, amplitude `0.35 + 0.35i`, phase `π/4`), and interference P(0) by delay (0°: 100%, 45°: 85.4%, 90°: 50.0%, 135°: 14.6%, 180°: 0%).
- **Module 5:** the after-inverse-QFT phases for target value 7 (counting 0, 4, 8, 12 at `1/16`, phases 0, 3π/2, π, π/2) and rows 1, 4, 7 and 13.
- **Module 5:** measurement outcomes 0, 4, 8, 12 at `1/4`, with binary and phase x/16.

The observed marks in the histogram follow the run shown in `reference/m5-histogram.png`, but **no observed value is printed**, because section 6 has no observed-run numbers (QUESTIONS.md).

## 11. Checklist

- [x] Shows amplitude bars with phase hue, a histogram in navy and gold-bronze only, and a tooltip with amplitude, probability and phase in mono.
- [x] Axes, gridlines, bar widths, label type, tooltip, data-table toggle, and empty, loading and error states are all defined.
- [x] Palette from section 3 only; phase colour only in phase-bearing marks.
- [x] Type: Newsreader titles, Inter text, Plex Mono numbers (π in Inter).
- [x] Spacing on 4 px steps; motion values from section 3; reduced motion described.
- [x] Focus state, a 375 px phone layout, text contrast of at least 4.5:1, and nothing shown by colour alone.
