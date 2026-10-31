# style-tile: notes

**Status:** approved by the sponsor, 31 October 2026. Button hover updated to navy hover `#163c66` per the developer's answer in QUESTIONS.md
**Mockup:** `specs/style-tile.png`, 2880 × 2200 (2× the manifest size of 1440 × 1100), rendered in Chromium with Newsreader 600, Inter and IBM Plex Mono from the Google Fonts (SIL OFL) sources.
**Source files:** `drafts/style-tile/` (motif SVGs, the label-sidecar demo, the proposed phase map with its checks, and `motifs.py`, the geometry the SVGs are built from).

Per BRIEF.md section 7, this is the only item started. Nothing else begins until the sponsor approves it. Once approved, everything shown here is binding on every later visual.

---

## 1. What is on the tile

| Card                         | mustShow item it answers                                                                                                    |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Colour                       | Colour swatches with hex values, including the phase colour map as a strip                                                  |
| Type                         | Newsreader 600 heading, Inter body text and a label, IBM Plex Mono numbers and the bit string `0100`                        |
| Icons and motifs             | One line icon at 48 × 48: a padlock (plus the key, document and process-arrow motifs that section 4 says to draw once here) |
| Illustration                 | One small illustration at 160 × 96: the open padlock (module 5 thumbnail)                                                   |
| Chart marks                  | Four amplitude bars with phase colours, with the phase legend                                                               |
| Artwork with a label sidecar | One artwork with a label sidecar, showing where the page will draw its text                                                 |
| Button                       | One button in its default and keyboard-focus states                                                                         |

Every number on the tile comes from BRIEF.md section 6: N = 15, e = 3, d = 3, r = 4, P(0) = 75.0%, `0100`, 3 × 5, counting value 4, target values 1, 4, 7, 13, probability 1/16 and the phases 0, π, 3π/2, π/2. Hex values, pixel sizes and contrast ratios are design metadata, not explorer content.

---

## 2. Colour

### Interface palette (unchanged from BRIEF.md section 3)

Contrast is measured against paper `#f7f7f5`, the page background:

| Token                                                               | Hex       | Text contrast on paper | Rule                                                      |
| ------------------------------------------------------------------- | --------- | ---------------------- | --------------------------------------------------------- |
| Ink                                                                 | `#10233a` | 14.8 : 1               | Text and headings                                         |
| Muted ink                                                           | `#4a5a72` | 6.5 : 1                | Captions, axis labels                                     |
| Navy                                                                | `#0e2a4a` | 13.5 : 1               | Structure, main data series, primary button               |
| Gold-bronze                                                         | `#a8781f` | 3.6 : 1                | The one accent. Graphics and text of 18 px and above only |
| Gold ink                                                            | `#7a5a1a` | 5.9 : 1                | Any gold-coloured text under 18 px                        |
| Paper, Surface, Surface inset, Gold tint, Hairline, Hairline strong | as brief  | n/a                    | Grounds and lines, never text                             |

Light swatches carry a 1 px hairline so they read against white.

### Phase colour map: proposed

The strip shows a **proposal** for `phase-colour-map`. It is previewed here because the style tile must show the map, and the chart card needs one. It will be delivered formally under `phase-colour-map` after approval (QUESTIONS.md).

12 stops, every π/6, interpolated in OKLab:

| Phase | 0         | π/6       | π/3       | π/2       | 2π/3      | 5π/6      | π         | 7π/6      | 4π/3      | 3π/2      | 5π/3      | 11π/6     |
| ----- | --------- | --------- | --------- | --------- | --------- | --------- | --------- | --------- | --------- | --------- | --------- | --------- |
| Hex   | `#0e2a4a` | `#003c4c` | `#005158` | `#006763` | `#007b60` | `#55834b` | `#857829` | `#965d00` | `#8c4206` | `#762e1c` | `#59252b` | `#392338` |

How it meets the sponsor's four conditions:

1. **Chart marks only.** It appears only in the strip (as a specimen), the four bars and the legend wheel.
2. **Cyclic.** It is a closed loop: 11π/6 runs back into navy at 0.
3. **Perceptually even.** Equal phase steps are equal OKLab steps to within ±7%. The provisional ramp varied about 2.5 times, with its biggest jump straight out of navy.
4. **At least 3:1 on white.** The lowest contrast is 4.32 : 1, at the ochre end, which leaves headroom.

**0 versus π is the clearest contrast.** The map is an ellipse in OKLab whose long axis runs from navy (0) to olive-ochre (π), so no other pair of phases is further apart. The 0/π pair is mostly a lightness difference, so it survives every colour-vision deficiency simulated (Machado 2009, full severity: ΔE 0.30 to 0.34). The loop is also tilted so that teal (π/2) is lighter than brick (3π/2). That keeps the second cancelling pair separable for deuteranopes, at about six times the separation of an untilted version. Full figures are in `drafts/style-tile/phase-map-proposal.json`.

Phase 0 is exactly brand navy. In the first three state-grid frames, where every phase is 0, the cells therefore look like ordinary navy data, and colour only appears when the inverse QFT creates phase.

**Phase π is not the accent.** `#857829` is olive-ochre, deliberately moved away from gold-bronze (ΔE 0.058, slightly closer than the provisional `#8a6a12` at 0.068, but greener rather than more orange). A gold-bronze playhead or highlight still reads as UI, not as data.

---

## 3. Type

| Role                  | Face                         | Size / line height on the tile      | Use                                 |
| --------------------- | ---------------------------- | ----------------------------------- | ----------------------------------- |
| Display heading       | Newsreader 600               | 28 / 32 (landing heading is larger) | Every heading and title, never body |
| Card and chart titles | Newsreader 600               | 18 / 24                             | Panel headings                      |
| Body                  | Inter 400                    | 15 / 22                             | Running text                        |
| Interface label       | Inter 600                    | 15                                  | Buttons, controls                   |
| Axis and caption      | Inter 400, muted ink         | 12–13                               | Captions, axis titles               |
| Numbers               | IBM Plex Mono 400            | 11–17                               | Every number and tick               |
| Bit strings           | IBM Plex Mono 700            | 24, tracking 0.04em                 | `0100`, register states             |
| Small caps label      | IBM Plex Mono 400, uppercase | 10.5–11, tracking 0.08em            | Section and state labels            |

- **Numbers inside running text** are set in IBM Plex Mono at 0.92 em so they sit on the Inter x-height (the "powers of 7 modulo 15" line). That is a literal reading of "every number" and needs a decision (QUESTIONS.md).
- **π has no glyph in IBM Plex Mono** (the Google Fonts build has no Greek). The tile uses the stack `"IBM Plex Mono", Inter, monospace` with Inter's Greek subset loaded, so π, π/2 and 3π/2 render in Inter inside mono strings. The developer must load Inter's Greek subset. The same applies to ψ and θ in module 3 (QUESTIONS.md).

---

## 4. Spacing

The header shows the eight permitted steps: 4, 8, 12, 16, 24, 32, 48, 64 px. On the tile: 16 px card padding and gaps, 12 px between a card's heading and its content, 8 px between related items, and 48 px sheet margins.

---

## 5. Icons and motifs (binding once approved)

Icons are 48 × 48 with a 1.5 px stroke, round caps and joins, and 2 px corners. They sit on the 4 px grid inside a 10% clear margin (dashed in the 300% construction view).

The **motif geometry** is defined once, in 48-unit icon space, in `drafts/style-tile/motifs.py`. The SVGs beside it are generated from it.

| Motif         | Geometry (icon units)                                                                                                                                         | Accent                                         |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| Padlock       | Body 24 × 20 at (12, 20). Shackle legs at x 18 and 30 with radius 6, top at y 8. Keyhole: round head r 2.5 at (24, 28.5) over a tapered slot to y 34.5, solid | Keyhole in gold-bronze on the stand-alone icon |
| Open padlock  | As above, with the shackle lifted 6 units and the right leg ending 8 units above the body                                                                     | Shackle                                        |
| Key           | Bow r 7 at (15, 24) with a solid r 2 hole. Shaft to x 40. Two solid teeth, 3 × 6 and 3 × 4, corners 0.75                                                      | None by default                                |
| Document      | Page 24 × 32 at (12, 8) with a 6-unit folded corner. Text lines at y 21, 26 and 31, the last one short                                                        | None by default                                |
| Process arrow | Line plus an open chevron, 6 units each way                                                                                                                   | None                                           |

- **Accent rule.** A motif carries no accent of its own. The picture it sits in gives gold-bronze to the one thing to look at: the keyhole on the stand-alone padlock icon, the open shackle on the thumbnail, the key in the sidecar demo.
- **Reuse rule.** Larger pieces scale the same geometry and **re-set the stroke** to the canvas rule (2 px up to 320 px wide, 2.5 px above), with corners at 4 px. They never scale the stroke with the shape.
- **Shape counts.** Padlock 3, key 5, document 3, arrow 1, all within the limit of ten.

---

## 6. Illustration

The module 5 thumbnail is shown at actual size, 160 × 96. It is the open padlock at 2× motif scale with a 2 px stroke. It spans x 56–104 and y 10–86, a 10% margin all round, centred. The body is white with a navy outline, the keyhole is solid navy (a small detail), and the open shackle in gold-bronze is the single accent. There are no gradients, shadows, perspective or text.

This drawing is the basis for `module-thumbnails-5.svg`. It is **not** placed in `assets/` yet, because of the stop-after-style-tile rule.

---

## 7. Chart marks

- **The encoding:** height is probability, hue is phase. The fragment shows counting value 4 after the inverse QFT: target values 1, 4, 7 and 13, each at probability 1/16, with phases 0, π, 3π/2 and π/2 (BRIEF.md section 6). It shows all four quarter turns at equal height, so only hue differs.
- **Bars:** 36 wide with a 20 gap, 2 px top corners and a square base on a 1 px hairline-strong baseline. A 1 px hairline gridline marks the value tick. Ticks are IBM Plex Mono 11 in muted ink.
- **Never colour alone:** the phase is written under each bar in mono, and the hover and focus tooltip states it in words.
- **Hover and focus on a bar:** a 1 px ink outline offset 3 px, plus a tooltip: white, 1 px hairline-strong border, 4 px corners, 8 px padding, Inter 600 12 title, mono 11.5 values, with an 8 px phase chip. Keyboard focus on the chart itself uses the standard 2 px gold-bronze ring offset 2 px; the 1 px ink outline marks the current bar within it. Full details go in `chart-style-sheet`.
- **Phase legend:** a 96 × 96 ring (outer radius 40, inner 26), with phase 0 at 3 o'clock increasing anticlockwise, matching `reference/phase-wheel.png`. Labels π/2, 0, π and 3π/2 sit in mono outside the ring, with the caption "Colour shows phase".
- **Motion:** bars grow and change over 400 ms cubic ease-out. Probabilities blend; phases turn the shorter way round the circle. With reduced motion, changes jump to their end state.

---

## 8. Artwork with a label sidecar

The demo is 480 × 280 with a 2.5 px stroke and 4 px corners, shown at 65%. Its files are `drafts/style-tile/sidecar-demo.svg` and `sidecar-demo.labels.json`.

1. **The SVG file** contains no text. Under each object it keeps a clear band for two lines of labels; panel 1 shows these bands as insets. The + marks each label's `x, y` baseline anchor.
2. **On the page**, the labels are drawn over the artwork as real text: `"label"` in Inter, muted ink; `"number"` in IBM Plex Mono, ink. A `"title"` style (Newsreader 600, ink) exists but this demo has no title.
3. **The sidecar** repeats the viewBox as `width` and `height`. Labels are centred under each object with `"align": "middle"`, at sizes 18 (labels) and 16 (numbers) in viewBox units, so they scale with the picture.

Rules for every later asset:

- Leave clear space at least 1.3 × the label size tall above each baseline and 0.3 × below it.
- Put labels inside the 10% margin only when unavoidable.
- Keep labels off strokes.

Alternative text for this demo would read: "A closed padlock labelled public key, N = 15, e = 3, beside a key labelled private key, d = 3."

---

## 9. Button (primary)

| State                     | Treatment                                                                                                                                                                                  |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Default                   | Navy `#0e2a4a` fill, white Inter 600 15 label (14.5 : 1). Height 40, sides 16, corners 4, no border, no shadow                                                                             |
| Hover                     | Fill deepens to navy hover `#163c66`, the site's own hover state (white label 10.7 : 1). 300 ms ease-out. No other change                                                                  |
| Keyboard focus            | Navy hover fill `#163c66` **plus** `outline: 2px solid #a8781f; outline-offset: 2px`, shown on `:focus-visible` only. The tile shows the ring on navy; in the build the fill is navy hover |
| Active (pressed)          | Navy hover fill, no movement or scaling                                                                                                                                                    |
| Disabled                  | Surface inset `#eef1ee` fill, 1 px hairline-strong border, muted ink label (6.2 : 1), `cursor: not-allowed`, no hover                                                                      |
| Secondary (for reference) | White fill, 1 px hairline-strong border, ink label; the same states otherwise                                                                                                              |

Motion: the fill change on hover and focus uses 300 ms ease-out; nothing moves. With reduced motion, states switch instantly.

**Phone (375 px):** the style tile is a reference sheet, not an interactive component, so it has no phone frame. At 375 px the button keeps its 40 px height and grows to full width when it is the only action in a row; touch targets stay at least 40 px tall. Each later interactive spec carries its own 375 px frame.

---

## 10. What the sponsor is asked to approve

1. The palette use and swatch presentation.
2. The **proposed phase colour map** (it can be approved here and then formally delivered under `phase-colour-map`).
3. The type roles, including the two type decisions in QUESTIONS.md.
4. The motif geometry and the accent and stroke rules in section 5.
5. The thumbnail treatment in section 6.
6. The chart-mark encoding in section 7.
7. The label-sidecar conventions in section 8.
8. The button states in section 9 (hover since changed to navy hover `#163c66`, at the developer's request).

## 11. Checklist

- [x] Named `style-tile.png` and `style-tile.md`, in `specs/`, as `delivery: "spec"` requires.
- [x] Shows every `mustShow` item.
- [x] Every number is from section 6, written the same way.
- [x] Palette from section 3 only; phase colour only in phase-bearing marks and the map specimen.
- [x] Newsreader for headings, Inter for text, IBM Plex Mono for numbers (π falls back to Inter, flagged).
- [x] Spacing on the 4 px steps; motion and reduced motion described.
- [x] Icons and illustrations follow section 4: stroke by canvas size, one accent, no people, no text in the SVGs.
- [x] Text contrast at least 4.5 : 1; gold-bronze is never used for small text; meaning is never carried by colour alone.
- [x] PNG at 2×, real fonts, focus state shown.
- [x] No real brands, no clichés.
- [x] `status` and `notes` updated in the manifest.
