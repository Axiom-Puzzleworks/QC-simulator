# m2-key-panel: notes

**Status:** draft for review, 31 October 2026
**Mockup:** `specs/m2-key-panel.png` (2× of a 1490 px sheet): the desktop panel at the manifest size of 960 × 360, and the phone layout.

This refines `reference/m2-key-panel.png`. It keeps the public and private halves and their values.

## Numbers (section 6)

N = 15, e = 3 (public); p = 3, q = 5, φ(N) = (p − 1)(q − 1) = 8, d = 3 with 3 × 3 = 9 = 1 mod 8 (private). The note says that e = d is a coincidence of the toy size.

## What changed, and why

| Current | Refined | Why |
| --- | --- | --- |
| The public half showed "N = 3 × 5 = 15" | Public: N = 15 and e = 3 only. p, q and the factorisation move to the private half | Showing the factors in the public half undoes the lesson |
| Two plain boxes | Public: white with a hairline-strong border and the style tile's padlock icon. Private: gold tint with the gold key icon and a "keep it secret" caption in gold ink | Public and private clearly separated; the secret half is the thing to look at |
| Values inline with their formulas | Rows of name (mono 15, muted), value (mono 22, ink) and working (mono 12, muted) | Values scan; the working stays available |
| No e = d note | A note line under both halves | Required by the manifest |

## States

The panel is static, with no interaction states. For screen readers it is two description lists headed "Public key" and "Private key". **Motion:** none.

## Phone, 375 px

The halves stack (public first). Values keep mono 22; the working text is dropped. The note is shortened to "Here e = d is a coincidence of the toy size."
