# m5-stage-strip: notes

**Status:** draft for review, 31 October 2026
**Mockup:** `specs/m5-stage-strip.png`, at 2× of a 1376 px sheet. Frames A and B are the component at its manifest size of 1280 × 120. Also shown: the segment states and the 375 px phone layout.

This refines `reference/m5-stage-strip.png`. It keeps the eight numbered, clickable stages, the navy current stage and the greyed stages not yet reached.

## What changed, and why

| Current | Refined | Why |
| --- | --- | --- |
| Eight separate boxes with no sense of progress | A 3 px rule under every segment: navy once visited, gold-bronze for the current stage, hairline if not reached | Progress reads at a glance; gold marks the one place you are |
| No distinction between quantum and classical work | Two groups headed "On the quantum computer" (1–5) and "On an ordinary computer" (6–8), in mono caps with a hairline | The key executive insight: only stages 1–5 need a quantum machine |
| Labels at 13 px regular; numbers the same colour as labels | Labels Inter 600 14; numbers mono 12, muted | Hierarchy: the stage name leads |
| Equal box widths | Widths follow the label, sharing the spare space | "Modular exponentiation" no longer crowds; no truncation |
| No textual position | A caption line: `Stage 5 of 8` · Measure | Position is not shown by colour alone; it is announced to screen readers |
| Phone layout overflowed | Previous and next buttons, a centred title and an 8-step progress bar | Fits 375 px without scrolling |

## Layout (desktop, 1280 × 120)

- **Container:** white, 1 px hairline, 6 px corners, 12 px by 16 px padding.
- **Group headings:** IBM Plex Mono 10.5, caps, letter spacing 0.08em, muted, 1 px hairline below, 6 px above the segments. 16 px between the two groups.
- **Segments:** 44 px high, 4 px corners, 12 px side padding, 8 px gaps. Number in mono 12; label in Inter 600 14; 8 px between them. `flex: 1 1 auto`.
- **Progress rule:** 3 px, 4 px below each segment, the full segment width.
- **Caption:** Inter 12 muted, with `Stage n of 8` in mono ink, 4 px below the rules.

## States

| State | Treatment |
| --- | --- |
| Visited (default) | White, 1 px hairline strong, ink label, muted number, navy rule |
| Hover (visited or current) | Surface inset fill. 300 ms ease-out |
| Keyboard focus | 2 px gold-bronze outline, offset 2 px |
| Current (active) | Navy fill and border, white label, number in hairline strong `#c4ccd3`, gold-bronze rule; `aria-current="step"` |
| Not reached (disabled) | Surface inset fill, no border, muted Inter 500, hairline rule; `aria-disabled`, not focusable, no hover |
| Empty / error | Not applicable: the strip always has eight stages. If the walkthrough fails to load, the strip shows Frame A at stage 1 with stages 2–8 disabled |

**Keyboard:** the strip is a list of links. Tab reaches the current and visited segments; Enter or Space opens that stage.

## Motion

- When the stage changes, the fill and rule colours move to the new segment over 300 ms ease-out.
- Nothing slides.
- **With reduced motion,** the change is instant.

## Phone, 375 px

- A card (16 px padding) with the current group's heading in mono caps 10.
- A row with a 40 × 40 previous button, the centred text (`Stage 5 of 8` in mono 12 muted over the stage name in Inter 600 16) and a 40 × 40 next button. The buttons are secondary, with a 1.5 px navy chevron.
- An 8-step bar: 4 px high, 4 px gaps, navy for visited, gold-bronze for current, hairline for not reached.
- Next is disabled (hairline strong outline, muted chevron) when the next stage is not yet reached; previous is disabled at stage 1.

## Checklist

- [x] Shows all eight stages: Setup, Superposition, Modular exponentiation, Inverse QFT, Measure, Continued fractions, Factors, Private key.
- [x] The approved style tile and chart style sheet are followed; gold-bronze is used only for the current stage's rule and focus.
- [x] Every state, motion, reduced motion and the phone layout are defined.
