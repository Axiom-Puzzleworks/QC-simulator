# m7-estimates-timeline: notes

**Status:** draft for review, 31 October 2026
**Mockup:** `specs/m7-estimates-timeline.png` (2× of a 1216 px sheet): the panel at the manifest size of 1120 × 360.

This refines `reference/m7-estimates-timeline.png`. It keeps the title, the logical and physical rows, the TBC values and the last-reviewed stamp. The running-time row stays in the "Show the numbers" table as TBC.

## Content

- Logical (error-corrected) qubits: thousands, as a range marked **TBC**.
- Physical qubits with error correction: millions, as a range marked **TBC**.
- Citation markers [1]–[4] at the range ends, with a citation list "source TBC".
- A "Last reviewed: TBC" stamp.
- The order-of-magnitude axis is labelled in words: hundreds, thousands, tens of thousands, hundreds of thousands, millions, tens of millions. Range positions are **placeholders**; the content author supplies the cited figures.

## What changed, and why

| Current | Refined | Why |
| --- | --- | --- |
| A table of words | Range bars on a shared order-of-magnitude axis | Shows the gap between logical and physical counts at a glance |
| "Last reviewed" as a footnote | A stamp at top right: mono 11.5, gold ink, 1 px gold-bronze border | Freshness is visible |
| No citation markers | [n] chips (mono 10.5, hairline-strong border) at each range end, matched to a citation list below | Required by the manifest |

## States

- **Citation chips** are links to their sources; hover underlines them, and focus gets a gold ring.
- **Ranges:** hover or focus shows "from x to y, source [n]" once figures exist.
- **Motion:** none.

## Phone, 375 px

The rows stack. The axis keeps three labels (thousands, millions, tens of millions), and the citations wrap.
