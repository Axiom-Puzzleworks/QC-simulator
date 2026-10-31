# m7-board-card: notes

**Status:** draft for review, 31 October 2026
**Mockup:** `specs/m7-board-card.png` (2× of a 1536 px sheet): the card at the manifest size of 960 × 400, and the A4 print rendering.

This refines `reference/m7-board-card.png`. It keeps the "For the board" kicker, the "Three actions" title and the three actions' wording.

## Content

1. **Inventory your cryptography.** Find where RSA and elliptic-curve keys protect data and identities: web and app traffic, card authentication, code signing, key wrapping and staff identity.
2. **Build crypto-agility.** Make algorithms replaceable by configuration, and require it of suppliers, so the next change is routine rather than a programme.
3. **Migrate long-lived data first** to the NIST post-quantum standards: ML-KEM for key exchange, ML-DSA for signatures. Data that must stay secret for years is exposed to recording today.

## What changed, and why

| Current | Refined | Why |
| --- | --- | --- |
| 2 px navy border all round | 1 px hairline-strong border with a 4 px navy top rule | Calmer; reads as a document card in a board pack |
| List numbers inline | 32 px navy squares with mono 700 numerals; items separated by hairlines | Screenshots crisply; the three actions scan |
| No source line | Footer "Quantum Threat Explorer · Module 7" in Inter 11, muted | Attribution survives a screenshot, with no external brand |

## Print (A4)

`@media print`:
- white background, 20 mm margins, 3 px navy top rule, no shadows;
- buttons and links hidden;
- `break-inside: avoid`;
- type at 12 pt for body and 22 pt for the title; navy squares print solid.

## States

The card is static. A "Copy as image" or "Print" control, if added, sits outside the card as a secondary button.
