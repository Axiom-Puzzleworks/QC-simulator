# m2-clock-dial: notes

**Status:** draft for review, 31 October 2026
**Mockup:** `specs/m2-clock-dial.png` (2× of a 1404 px sheet). Frames: Encrypt and Decrypt, each at the manifest size of 420 × 420.

This refines `reference/m2-clock-dial.png`. It keeps the 15-hour clock, the chords for each multiplication, the highlighted start and answer, and the numbered steps.

## Numbers (section 6)

- **Encrypt:** start at 7; 7 × 7 = 49 = 4; 4 × 7 = 28 = 13; annotation 7³ = 343 = 22 × 15 + 13.
- **Decrypt:** start at 13; 13 × 13 = 169 = 4; 4 × 13 = 52 = 7; annotation 13³ mod 15 = 2197 mod 15 = 7.

## Design

- Positions 0–14, with 0 at the top, labelled in mono 12. Hours on the path are 4 px navy dots with ink labels; the others are 3 px hairline-strong dots with muted labels.
- Chords are 2 px navy, drawn in order.
- The start is ringed in navy (2 px, radius 9). The answer is ringed in gold-bronze (2.5 px), the one accent.
- An Encrypt / Decrypt segmented control (32 px; the selected segment navy) replaces the separate pages.
- The working sits under a hairline: steps on the left (mono 12, muted), the full sum on the right (mono 13, ink).

## States and motion

- **Segmented control:** hover, focus (gold ring) and selected states.
- **Switching mode:** the chords draw in sequence over 400 ms each with a cubic ease-out, and each step's text appears as its chord completes. **With reduced motion,** everything appears at once.

## Phone, 375 px

The dial scales to radius 120 across 311 px, with the steps and sum stacked under it.
