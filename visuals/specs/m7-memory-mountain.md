# m7-memory-mountain: notes

**Status:** draft for review, 31 October 2026
**Mockup:** `specs/m7-memory-mountain.png` (2× of a 1216 px sheet): the panel at the manifest size of 1120 × 560.

This refines `reference/m7-memory-mountain.png`. It keeps the log-scale bars, the horizon lines, "You are here", the TBC lines and "Show the numbers".

## Numbers (section 6, binary units)

| Row | Under the bar | On the bar |
| --- | --- | --- |
| N = 15 | 8 qubits, 256 amplitudes | 4 KB |
| 8-bit N | 24 qubits, about 16.7 million | 256 MB |
| 16-bit N | 48 qubits, about 2.8 × 10¹⁴ | 4 PB |
| RSA-512 | about 1,536 qubits, 2^1536 | beyond any physical memory |
| RSA-2048 | about 6,144 qubits, 2^6144 | beyond any physical memory |

Horizon lines:
- **A 16 GB laptop:** "30-qubit simulation".
- **Largest supercomputer:** TBC.
- **Atoms in the Earth:** TBC.
- **Atoms in the observable universe:** about 10⁸⁰.

The supercomputer and Earth lines are drawn at **placeholder** heights, as the brief directs.

## What changed, and why

| Current | Refined | Why |
| --- | --- | --- |
| Gold bars for RSA-512 and RSA-2048, plus a gold marker | All bars navy; the two RSA bars break off the top with a white zigzag and "beyond any physical memory". Gold only for "You are here" | One accent; navy and gold only, no phase colour |
| Powers-of-ten axis labels and 10⁴⁶⁴ / 10¹⁸⁵¹ figures | Unlabelled log gridlines with a "MEMORY (LOG SCALE)" caption; magnitudes come from the canonical labels and horizon lines | Those figures are not in section 6 |
| Horizon lines as text only | Each line starts with its `m7-horizon-icons` icon (at 24 px) and a two-line label: name, then value or TBC | Required by the manifest |
| "You are here" label overlapping the data | A gold leader from a dot on the N = 15 bar to a label in clear space: "You are here · this explorer, 8 qubits" | Legible |

## States

- **Bar hover / focus:** 1 px ink outline and a tooltip with the row's qubits, amplitudes and memory.
- **The chart** is one tab stop with arrow-key navigation (chart style sheet).
- **Show the numbers:** opens the section 6 table.
- **Motion:** bars rise once over 400 ms with a cubic ease-out when the panel scrolls into view. **With reduced motion,** there is no rise.

## Phone, 375 px

- The chart rotates to horizontal bars (rows down the screen, log scale across), with the horizon lines as vertical dashed lines with their icons at the top.
- Under-bar labels move to the row start.
