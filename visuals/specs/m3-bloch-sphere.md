# m3-bloch-sphere: notes

**Status:** draft for review, 31 October 2026
**Mockup:** `specs/m3-bloch-sphere.png` (2× of a 1530 px sheet).
- Frame A: the default state.
- Frame B: |+i⟩ chosen, with keyboard focus on the handle.
- Named-state buttons and handle states, and the 375 px phone layout.

Both frames are at the manifest size of 480 × 480.

This refines `reference/m3-bloch-sphere.png`. It keeps:
- the flat SVG sphere and the draggable state;
- the named-state buttons |0⟩, |1⟩, |+⟩, |−⟩ and |+i⟩;
- the ket readout and the probability bars.

## Numbers (BRIEF.md section 6)

- **Default state:** θ = 60°, phase π/4, |ψ⟩ = 0.87|0⟩ + (0.35 + 0.35i)|1⟩, P(0) = 75.0%, P(1) = 25.0%.
- **Named states:** |0⟩ 100%; |1⟩ 100%; |+⟩ and |−⟩ 50% each, at phases 0 and π; |+i⟩ 50% each, at phase π/2.

## Geometry (flat SVG, no 3D engine)

- **Orthographic projection** with azimuth 30° and elevation 15°:
  - screen x = cx + R(y·cos az − x·sin az)
  - screen y = cy − R(z·cos el − (x·cos az + y·sin az)·sin el)
  - A point is on the front when (x·cos az + y·sin az)·cos el + z·sin el ≥ 0.
- **Sphere outline:** circle, 1.5 px hairline strong, white fill. R = 130 in the 480 frame, 112 on the phone.
- **Equator and the x–z meridian:** 1 px hairline strong, solid on the front half and dashed 3/4 on the back. The z axis is a 1 px hairline.
- **Pole and axis points:** 3 px muted dots. Labels `|0⟩` (top), `|1⟩` (bottom), `|+⟩` and `|+i⟩` in mono 13 ink.
- **State arrow:** navy 2.5 px with round caps from a 3.5 px navy centre dot. **Handle:** a gold-bronze 8 px circle with a 24 px hit area.
- **Probabilities:** two bars per the chart style sheet (36 px wide, 2 px top corners) on a 100% scale. P(0) is navy (phase 0); P(1) takes the phase-map colour of the |1⟩ amplitude's phase. Each value is written above its bar in mono 11.

## What changed, and why

| Current | Refined | Why |
| --- | --- | --- |
| Faint grey outline and guides at one weight | Outline 1.5 px; equator and meridian 1 px, dashed behind | Depth reads without shading |
| Large floating "100%" and bars with no values | Bars beside the sphere with values on them, on the chart style sheet's axis | Probabilities read at once, never by height alone |
| Readout split between left and right | Angle and phase at the top right; ket readout under the sphere | One place for each fact |
| Handle without states | Hover 10 px, focus ring 12 px radius, dragging 10 px | Clear affordance; keyboard access |

## States

| State | Treatment |
| --- | --- |
| Default | Frame A |
| Hover (handle) | Radius 10; cursor `grab`. 300 ms ease-out |
| Keyboard focus | The handle is a two-axis slider: ← and → change the phase in π/4 steps, ↑ and ↓ change θ in 15° steps. 2 px gold-bronze ring at 12 px radius (Frame B) |
| Active (dragging) | Radius 10; cursor `grabbing`; the arrow and readouts follow live |
| Named state chosen | That button is navy with white text; the others are secondary. Dragging deselects them |
| Disabled / empty / error | Not applicable; if SVG fails, the readouts and buttons still work |

## Motion

- Choosing a named state turns the arrow along the shorter great-circle path over **400 ms with a cubic ease-out**; the bars blend over the same time.
- Dragging follows the pointer with no easing.
- **With reduced motion,** the arrow jumps.

## Phone, 375 px

- The named-state buttons wrap above the sphere.
- The sphere is drawn at R 112 across the 311 px content width.
- A readout panel replaces the bars: Angle, Phase (with chip), P(0) and P(1).
- The handle's hit area grows to 40 px on touch.

## Checklist

- [x] |0⟩ at the top, |1⟩ at the bottom; the equator and one meridian as hairlines; a navy state arrow with a gold handle; P(0) and P(1) bars.
- [x] Flat orthographic SVG; numbers from section 6; every state, motion and the phone layout.
