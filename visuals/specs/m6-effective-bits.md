# m6-effective-bits: notes

**Status:** draft for review, 31 October 2026
**Mockup:** `specs/m6-effective-bits.png` (2× of a 1170 px sheet): the panel at the manifest size of 640 × 240, plus the 375 px phone layout.

This refines `reference/m6-effective-bits.png`. It keeps the title, the AES-128 and AES-256 rows, and the caveat.

## Numbers (BRIEF.md section 6)

- AES-128: a 128-bit key becomes 64-bit effective strength.
- AES-256: a 256-bit key becomes 128-bit effective strength, still considered safe.

The current table's other figures (`2^127`, `about 2^64`, √1,000 ≈ 32, 585 years, the toy key's 6 → 3) are not in section 6, so they are left out.

## What changed, and why

| Current | Refined | Why |
| --- | --- | --- |
| Four-column table, with bars on different scales per row | Two rows on one 256-bit scale: an outline for key length, navy fill for effective strength (exactly half) | The halving is the one idea; a shared scale makes AES-256's remaining 128 bits visibly equal to AES-128's full length |
| Three bullet caveats with extra numbers | One caveat line: "**Grover does not parallelise cheaply.** Splitting the search across many machines saves far less time than it costs, and the iterations must run one after another." | Required caveat; no uncanonical figures |
| No emphasis | The AES-256 row has the gold tint, with "still considered safe" in gold ink | The answer an executive needs |

## Layout and states

- Panel: white, 1 px hairline, 6 px corners, 16 px padding.
- Legend in Inter 12 muted.
- Rows 44 px: name in Inter 600 14; bar 14 px with 2 px corners; value in mono 12 (`128 → 64 bits`, effective value in ink).
- Caveat in Inter 13 below a hairline.
- The panel is static: no interaction states. Rows are a table for screen readers, with headers Key, Length and Effective strength.
- **Motion:** none. When first shown, the bars appear in their end state.

## Phone, 375 px

Rows stack as name, then value (mono 13), then note. Bars are dropped below 360 px, because the numbers carry the meaning. The caveat is shortened to one sentence.

## Checklist

- [x] AES-128 → 64 effective bits; AES-256 → 128 effective bits; the caveat that Grover does not parallelise cheaply.
