# m3-interference: notes

**Status:** draft for review, 31 October 2026
**Mockup:** `specs/m3-interference.png` (2× of a 1500 px sheet).
- Frame A: cancel (180°).
- Frame B: reinforce (0°), with keyboard focus on the slider.
- Frame C: a quarter turn (90°).
- The 375 px phone layout.

All three frames are at the manifest size of 960 × 360.

This refines `reference/m3-interference.png`. It keeps:
- the phase slider and the three presets ("In step", "A quarter turn", "Opposite");
- the three wave panels (path 1 navy, path 2 gold, together navy) and the verdict sentence.

The circuit and outcome-probability panels below it stay as they are, restyled by `gate-glyphs` and `chart-style-sheet`.

## Numbers (BRIEF.md section 6)

P(0) by delay: 0°: 100%; 45°: 85.4%; 90°: 50.0%; 135°: 14.6%; 180°: 0%. The slider has ticks at those five delays.

## What changed, and why

| Current | Refined | Why |
| --- | --- | --- |
| Three wave panels side by side with no relation shown | "+" and "=" between the panels: Path 1 + Path 2 = Together | The single idea of the module, stated by the layout |
| Together drawn at the same scale as the paths but squashed | All three on the same 0 line and scale; Together is 2.5 px | Cancel reads as a flat line; reinforce is visibly double |
| The outcome lived in a separate panel | A "Chance of outcome 0" gauge with its value in mono, plus the verdict sentence, inside the panel | Cause and effect in one view |
| Slider with a gold track | Track in surface inset, filled navy to the value, a gold handle, ticks at 0°, 45°, 90°, 135° and 180° in mono | Gold is reserved for "the path you control": the handle and the delayed wave |
| Presets without their angles | Each preset shows its angle in mono muted; the active preset is navy | Ties the words to the numbers |

## Layout (960 × 360)

- Panel: white, 1 px hairline, 6 px corners, 16 px padding.
- Header: title in Newsreader 600 18; status in mono 12 muted (for example "P(0) = 0% · the paths cancel").
- Controls row: label in Inter 14 with the value in mono; slider 360 px (4 px track, 8 px handle); tick labels in mono 10.5. Presets are secondary buttons at the right.
- Wave tiles: 1 px hairline, 4 px corners, mono caps 10.5 label, a 1 px hairline zero line, waves at 2 px (Together at 2.5 px). The "+" and "=" are in mono 18, muted.
- Result row: 1 px hairline above it. "Chance of outcome 0" in Inter 13 muted; a 200 × 10 gauge (surface inset, navy fill); the value in mono 16; the verdict in Inter 600 13, ink.

## States

| State | Treatment |
| --- | --- |
| Slider default / hover | Handle 8 px; on hover 10 px, cursor `grab` |
| Slider keyboard focus | 2 px gold-bronze ring at a 12 px radius (Frame B). ← and → move 1°; Page Up and Page Down move 45°; Home and End go to 0° and 180°. `aria-valuetext` reads "180 degrees, chance of outcome 0 is 0%" |
| Slider dragging | Handle 10 px; the waves and gauge update live |
| Preset hover, focus and active | Secondary button states from the style tile; the selected preset is navy with white text. Dragging away from 0°, 90° or 180° deselects all presets |
| Disabled / empty / error | Not applicable; if drawing fails, the gauge and sentence remain |

**Verdict sentences:**
- 0° "In step: the paths add up. Outcome 0 every time."
- 90° "A quarter turn: outcome 0 half the time."
- 180° "Opposite: the two paths cancel. Outcome 0 never happens."
- In between, "Partly in step: outcome 0 x% of the time", using the values in section 6 at the five ticks.

## Motion

- A preset moves the slider, the delayed wave's phase, the Together wave and the gauge together over **400 ms with a cubic ease-out**.
- Dragging is live, with no easing.
- **With reduced motion,** presets jump.

## Phone, 375 px

- The slider runs the full 311 px width; presets wrap under it without their angle suffix.
- The three wave tiles stack (285 × 48 each), followed by a readout ("Chance of 0") and the verdict.

## Checklist

- [x] Two waves, the combined result, the phase slider, and the cancel and reinforce states.
- [x] Navy and gold only (no phase colour); numbers from section 6; every state, motion and the phone layout.
