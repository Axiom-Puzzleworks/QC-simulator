# m1-prime-machine: notes

**Status:** draft for review, 31 October 2026
**Mockup:** `specs/m1-prime-machine.png` (2× of a 1490 px sheet): the desktop panel at the manifest size of 960 × 360, the button focus state, and the phone layout.

This refines `reference/m1-prime-machine.png`. It keeps the two prime selects, the instant product and the "Now split 15 back" button.

## Numbers

3 × 5 = 15 (section 6). The current screen's trial divisions and the 64-bit and RSA-2048 table rows are not in section 6, so they are left out.

## What changed, and why

| Current | Refined | Why |
| --- | --- | --- |
| A row of form controls and text | A machine diagram: two prime tiles (mono 30) feed a × box; the forward arrow is labelled **easy** ("one multiplication") and leads to a navy 15 tile. The reverse path is a dashed hairline-strong arrow back to the primes, blocked by the style tile's padlock (gold keyhole) and labelled **hard** ("nobody gives you the primes back") | One picture, one idea; required arrows and labels |
| Selects at default browser styling | 40 px selects in mono 18 with a navy chevron, beside the diagram | Consistent controls |

## States

- **Selects:** default, hover (surface inset), focus (gold ring), open (native list).
- **Button:** secondary states from the style tile. Pressing it runs the existing trial-division explanation below the panel.
- **Product tile:** updates instantly when a prime changes, with no animation; that instant change is the point.
- **Motion:** none apart from the 300 ms interface feedback. **With reduced motion:** the same.

## Phone, 375 px

- The selects and "= 15" sit on one row.
- A readout replaces the diagram: Forward "easy: one multiplication", Backward "hard: no primes given".
- The button runs full width.
