# gate-glyphs: notes

**Status:** draft for review, 31 October 2026
**Files:**
- `specs/gate-glyphs.svg`, the glyph sheet at 1× on the 40 × 40 grid. Each glyph is a `<g id="…">`: `gate-H` … `gate-T`, `gate-measure`, `gate-cnot`, `gate-cz`, `gate-cphase`, `gate-swap`, `block-x7-mod15`, `block-x4-mod15`, `block-identity-x1`, `state-default` … `state-disabled`, `playhead`. The letters are outlined from IBM Plex Mono (π and − from Inter), so the sheet previews in the true type. In the app, draw them as live `<text>` in the page fonts.
- `specs/gate-glyphs.png`, 2880 × 3764 (2× of 1440 wide): the annotated mockup, with glyphs at 200% and the circuit at 150%.

This refines the glyphs in `reference/m5-circuit.png` and `reference/m4-gate-playground.png`. Structure, gate set, stage headings, playhead and the register blocks are all kept.

---

## 1. What changed, and why

| Current | Refined | Why |
| --- | --- | --- |
| Gate box about 24 px, letter about 11 px | 28 × 28 box in a 40 × 40 cell, letter Plex Mono 700 14 | Letters read at a glance, and every placed gate is a 40 px touch target |
| Stage headings over gold-bronze rules, plus a gold playhead | Stage rules in hairline strong; the current stage gets a 2 px navy rule and Inter 600 ink. Gold-bronze only on the playhead | One accent per picture: the playhead is the thing to look at |
| One `×1` block labelled in an off-palette red | Both `×1` blocks the same: muted ink, dashed hairline strong, no fill | Palette compliance; "nothing to do" should recede, not alarm |
| `×1` blocks with no control shown | Hollow control dot and dashed control line | Shows the multiplier *is* controlled, and that it changes nothing |
| Register labels "counting" and "target" rotated 90° | Mono caps, horizontal, above each register's first wire | Rotated text is hard to read and breaks on phones |
| Angle labels with a hyphen (`-π/2`) | Mono 11 muted with a true minus sign U+2212 (`−π/2`) | Typographic correctness; a hyphen sits too low and short |
| No measure glyph | Box with a meter: an 8 px radius arc and a needle | Required by the manifest |
| Gate states implicit | Six defined states (section 4) | The playground needs hover, focus, selected and disabled |

## 2. Geometry (1×, 40 × 40 cell, wire at y 20)

| Glyph | Specification |
| --- | --- |
| Wire | 1 px hairline strong `#c4ccd3`, the full cell width |
| Gate box (H, X, Y, Z, S, T) | `rect` x 6, y 6, 28 × 28, rx 2, fill `#ffffff`, stroke navy `#0e2a4a` 1.5. Letter: IBM Plex Mono 700, 14, ink `#10233a`, centred, baseline y 25 |
| Measure | The same box. Arc: centre (20, 27), radius 8, from (12, 27) to (28, 27). Needle: from (20, 27) to (25.5, 15). Pivot: a 1.75 px navy dot. All 1.5 navy, round caps |
| Control | Solid navy dot, radius 4, on the wire |
| CNOT target ⊕ | Circle radius 9, white fill, 1.5 navy, with a vertical and horizontal cross the full diameter |
| CZ | Two control dots joined by the connector |
| Controlled phase | As CZ, with the angle in IBM Plex Mono 400 11, muted `#4a5a72`, centred at baseline y 76 (16 px below the lower dot) |
| SWAP | 10 × 10 crosses, 1.5 navy, round caps, joined by the connector |
| Connector | Vertical 1.5 navy line, from the control centre to the target edge (or the other dot) |
| Register block (`×7 mod 15`, `×4 mod 15`) | In a 56 px column. `rect` x 4, 48 wide, from y 6 on the first target wire to y 26 on the fourth (148 px), rx 2, white, 1.5 navy. `×7` in Plex Mono 700 14, `mod 15` in Plex Mono 400 11, both ink, centred as a pair |
| Identity block (`×1`) | The same rectangle with no fill, stroke 1.5 hairline strong dashed 4/3. `×1` in Plex Mono 700 14, muted. Control dot hollow (white, 1.5 hairline strong); control line dashed 3/3 in hairline strong |
| Playhead | Gold-bronze `#a8781f`, 2 px vertical line through all wires; 10 × 10 handle (rx 2) on top |

Every stroke is 1.5 px (the icon weight, since glyphs are under 64 px), with round caps and joins. Corners are 2 px. Coordinates sit on the 4 px grid wherever the 40 px cell allows.

## 3. Circuit layout

- **Pitch:** 40 px per wire and per gate column; 56 px for register-block columns.
- **Label gutter:** 72 px. Wire labels `q0`–`q7` in mono 11 muted, right-aligned 10 px before the wire. Register labels `COUNTING` and `TARGET` in mono caps 10, letter spacing 0.08em, muted, 12 px above the register's first wire.
- **Stage headings:** Inter 12 muted at the top, over a 1 px hairline strong rule spanning the stage's columns, with a 4 px gap between stages. The **current stage** is Inter 600 ink over a 2 px navy rule.
- **Playhead:** sits between columns, after the last applied operation. The operation it has just passed takes the gold tint fill (`#f2e6c8`) until the next step.

## 4. States

| State | Where | Treatment |
| --- | --- | --- |
| Default | Everywhere | White box, navy 1.5, ink letter |
| Hover | Placed gates in the playground; marks in the circuit | Surface inset `#eef1ee` fill. 300 ms ease-out |
| Keyboard focus | Placed gates (the playground circuit is one composite widget; arrow keys move between gates, Delete removes) | 2 px gold-bronze ring, offset 2 px (34 × 34, rx 4) |
| Selected / active | A gate chosen in the palette and waiting to be placed; the gate under the pointer while pressed | Navy fill, white letter |
| Just applied | Circuit and playground, the operation the playhead just passed | Gold tint fill; it fades in over 300 ms ease-out |
| Disabled / unavailable | Palette gates a task does not allow; two-qubit gates when only one qubit exists | 1.5 hairline strong outline, muted letter, no hover |
| Empty | Playground with no gates | Wires and labels only; one Inter 13 muted line over the first wire: "Choose a gate, then a wire." |
| Error | An impossible placement (for example CNOT on its own control) | The placement is refused. The palette stays as it was, and an Inter 13 ink message appears under the palette. No red; nothing on the wires changes |

## 5. Motion

- **The playhead** steps between columns over 400 ms with a cubic ease-out (a chart state change).
- **The just-applied tint** and hover fills change over 300 ms ease-out.
- **A placed gate** appears at once in its final position: no drop or scale animation, no bounce.
- **With reduced motion,** everything jumps to its end state.

## 6. Phone, 375 px

- The panel's content is 311 px. Glyphs keep their 40 px size, so every gate remains a 40 px touch target.
- The 72 px label gutter (wire and register labels) stays fixed, and the wires and gates scroll sideways beneath it.
- A 4 px surface-inset track with a hairline strong thumb shows the scroll position.
- When the playhead moves out of view, the circuit scrolls it back to about one third of the visible width (300 ms ease-out, instant with reduced motion).
- Stage headings scroll with their columns.
- In the playground, the gate palette wraps to two rows of 40 px buttons.

## 7. Numbers used

`×7 mod 15`, `×4 mod 15` and `×1` are the controlled multipliers from BRIEF.md section 6 (q0: × 7; q1: × 4; q2 and q3: × 1, nothing to do). The controlled-phase example angle **`−π/2`** comes from the inverse QFT in `reference/m5-circuit.png`; section 6 does not list the inverse QFT angles (QUESTIONS.md).

## 8. Checklist

- [x] H, X, Z, S and T boxes (and Y). CNOT dot and target. Controlled phase with its angle label. SWAP with two crosses. Measure meter. The `×7 mod 15` block across 4 wires. The greyed identity `×1` variant.
- [x] Each glyph on the 40 × 40 grid; SVG sheet with ids, and no text elements.
- [x] Palette only; gold-bronze only on the playhead and keyboard focus (plus gold tint for the just-applied operation).
- [x] Plex Mono letters, Inter headings, minus as U+2212.
- [x] Every state, motion, reduced motion, and the 375 px phone layout.
