# Visuals brief for the Cowork session

**Project:** Quantum Threat Explorer
**Brief version:** 1.2, 31 October 2026
**Your working folder:** this `visuals/` folder
**Your to-do list:** [`manifest.json`](manifest.json), 35 visuals
**What the explorer looks like today:** [`reference/`](reference/), screenshots of everything already built

This brief is self-contained. You should not need anything outside this folder. If the wider repository is available to you, `../docs/DESIGN.md` gives the full design, but this brief takes precedence on anything visual.

### What changed since version 1.1

1. **Eight more components are built**: `m0-hndl-timeline`, `m1-prime-machine`, `m2-clock-dial`, `m2-key-panel`, `m2-euclid-ladder`, `m7-memory-mountain`, `m7-estimates-timeline` and `m7-board-card`. Their screenshots are in `reference/`, and the same rule applies: refine, do not replace (section 5).
2. **Memory sizes use binary units** throughout, so the 16-bit row reads 4 PB, which is about 4.5 × 10¹⁵ bytes (section 6).
3. `page-module-with-placeholders.png` is replaced by `page-module.png`, since every module now has its content.

### What changed since version 1.0

1. **No text inside artwork.** Words and numbers on a picture now go in a label sidecar file and are drawn by the page (section 5).
2. **A style tile comes first** and must be approved before anything else (new manifest item `style-tile`, section 7).
3. **Illustration and icon style** is now defined (section 4), with stroke weights tied to canvas size.
4. **Thirteen components already existed** in working form. Their screenshots are in `reference/`, and your designs refine them rather than replace them (section 5).
5. **Canonical numbers added** for modules 1 to 4 and for Grover's iterations (section 6).
6. **Spacing and motion tokens** added (section 3).
7. **Context:** the explorer sits inside the Axiom-verity.com masthead and footer; screenshots of both are in `reference/`.

---

## 1. What you are making, and for whom

Quantum Threat Explorer is a learning website that runs a small, simulated quantum computer in the visitor's browser. It shows that computer breaking a deliberately tiny RSA key with Shor's algorithm, and searching for a toy symmetric key with Grover's algorithm. It then explains why the same mathematics at full scale matters to every bank.

**The audience is senior leaders in retail financial services**: chief operating officers, risk and compliance heads, board members. They are numerate and busy. They read board papers and regulatory publications, not developer blogs. A secondary audience is security architects, who will check that nothing is mathematically dishonest.

Your visuals must make one idea land per picture, for a reader who has five minutes and no physics.

**Where it lives.** The explorer will be published inside Axiom-verity.com, an AI governance and security advisory site, at `/labs/quantum-threat-explorer`. Its pages keep the site's own masthead and footer (see `reference/site-masthead-live-axiom-verity.png`). Inside that frame the sponsor has approved a **standalone look and feel**, starting from the Axiom Verity palette and type in section 3. The explorer's brand mark appears under the site masthead, so it must sit comfortably beside the Axiom Verity wordmark and its triangle mark without imitating either.

## 2. Ground rules

1. **Work only in this folder.** Put finished files in `assets/` or `specs/`, and work in progress in `drafts/`. Do not edit anything outside `visuals/`, and treat `reference/` as read-only: it is regenerated from the running explorer.
2. **Use the manifest ids exactly.** Name every file after its id: `assets/<id>.svg`, or `assets/<id>-<part>.svg` for sets such as `module-thumbnails-0.svg`. Label sidecars are `assets/<id>.labels.json`. The app finds artwork by these names. A misnamed file is invisible to the app and fails the project's checks.
3. **In `manifest.json`, change only `status` and `notes`.** Do not add, remove or rename ids, or change any other field. If a requirement looks wrong, say so in `notes` and in `QUESTIONS.md`.
4. **The numbers are fixed.** Section 6 lists every number a visual may show. Do not invent, round differently or "illustrate roughly". If a visual needs a number that is not listed, ask in `QUESTIONS.md`.
5. **No real brands.** No bank, card scheme or vendor logos, and no Axiom Verity wordmark or mark inside your artwork. The site masthead screenshots are context only. Generic iconography only.
6. **No clichés.** No glowing blue circuits, no binary rain, no hooded hackers, no floating glowing spheres, no lens flare, no stock photography, no AI-generated photorealism.

## 3. Visual language

### Register

Calm, exact, editorial. Think of a central bank's Financial Stability Report that happens to contain a beautiful diagram, not a technology product launch. Restraint is the brand. When in doubt, remove.

### Palette

Light mode only. There is no dark theme.

| Token           | Hex       | Use                                                                                                          |
| --------------- | --------- | ------------------------------------------------------------------------------------------------------------ |
| Paper           | `#f7f7f5` | Page background                                                                                              |
| Surface         | `#ffffff` | Cards, panels, chart backgrounds                                                                             |
| Surface inset   | `#eef1ee` | Recessed fills, table headers, empty chart cells                                                             |
| Ink             | `#10233a` | Text and headings                                                                                            |
| Muted ink       | `#4a5a72` | Secondary text, captions, axis labels                                                                        |
| Navy            | `#0e2a4a` | Structure: primary fills, key lines, the main data series                                                    |
| Navy hover      | `#163c66` | Primary button fill on hover and focus only (the site's own hover state)                                     |
| Gold-bronze     | `#a8781f` | The single accent: rules, highlights, interactive handles, the one thing to look at. Not for text under 18px |
| Gold ink        | `#7a5a1a` | Gold-coloured text of any size under 18px                                                                    |
| Gold tint       | `#f2e6c8` | Soft highlight backgrounds                                                                                   |
| Hairline        | `#dde2df` | Borders, gridlines                                                                                           |
| Hairline strong | `#c4ccd3` | Emphasised borders, axes                                                                                     |

**One accent.** Gold-bronze is the only accent hue. Do not introduce a second accent such as red, green or blue for emphasis.

**The one exception: phase colour.** A quantum amplitude has a _phase_, an angle around a circle. To show it, charts colour their marks with a **cyclic colour map**. This exception is approved by the sponsor, under four conditions:

- It appears only **inside chart marks** that show phase: state-grid cells and amplitude bars. It never appears on buttons, text, borders, backgrounds, icons or illustrations.
- It is **cyclic**: phase just below 2π is nearly the same colour as phase 0.
- It is **perceptually even**, and phase 0 versus phase π, which cancel each other, must be the clearest contrast in the map.
- **Every colour in it has at least 3:1 contrast against white** (`#ffffff`), the WCAG minimum for graphics, so the darkest and lightest stops stay in a middle band.

You design this map (id `phase-colour-map`). A provisional six-stop ramp is in use until then, interpolated in OKLab and meeting all four conditions: `#0e2a4a` at 0, `#1f6f8b` at π/3, `#2f7a5c` at 2π/3, `#8a6a12` at π, `#a8481f` at 4π/3, `#6b3a5e` at 5π/3. See it in use in `reference/phase-wheel.png` and `reference/m5-state-grid-4-after-iqft.png`. Improve on it. The project's tests check any delivered map for the 3:1 contrast and for a clear 0 versus π difference.

### The core encoding

Every picture of a quantum state uses the same rule, and every mockup must follow it:

- **Size or brightness is probability.** Taller bar, or stronger cell, means more likely.
- **Hue is phase**, from the phase colour map.

This is what lets a visitor _see_ interference: two marks of opposite hue cancel. Charts that do not show phase, such as histograms, gauges and the memory mountain, use navy and gold-bronze only.

### Typography

All three are free Google Fonts under the SIL Open Font License; download them from fonts.google.com to render mockups.

- **Newsreader** (serif), weight 600: every heading and title. Never body text.
- **Inter** (sans), weights 400 to 700: body text, interface labels, captions.
- **IBM Plex Mono**, weights 400 and 700: every number, every bit string such as `0100`, axis ticks, code-like labels, and small all-caps labels with letter spacing 0.08em. IBM Plex Mono has no Greek letters, so the explorer's mono stack is `"IBM Plex Mono", Inter, monospace`: π, θ and ψ inside mono text are set in Inter.

### Spacing

Everything sits on a 4 px grid. Use these steps only: 4, 8, 12, 16, 24, 32, 48, 64 px. Cards and chart panels have 16 px padding and 16 px gaps between them; related controls sit 8 px apart; sections are separated by 32 px. This is the standard for your designs; where the current code differs (some panels use 20 px padding), the developer will align it to your approved designs.

### Shape and depth

- Near-square corners: 6 px on cards and panels, 4 px on small elements such as buttons and chips. No pill shapes.
- Flat by default. At most one soft shadow on an outer container. No glass, no blur, no glow, no gradients on interface elements.
- Hairline borders (1 px, `#dde2df`) do most of the separating work.

### Motion

The explorer already animates with these values; specs must use them.

| What                                                         | Duration       | Easing         |
| ------------------------------------------------------------ | -------------- | -------------- |
| Interface feedback: hover, focus, fading a control in or out | 300 ms         | ease-out       |
| Chart state changes: bars growing, grid cells changing       | 400 ms         | cubic ease-out |
| A larger reveal, such as the padlock opening                 | 600 ms at most | ease-out       |

Probabilities blend; phases turn the shorter way round the circle. No looping or ambient animation, no bounce or overshoot. When the visitor has asked for reduced motion, nothing animates: every change jumps to its end state.

### Accessibility

- Text contrast at least 4.5:1 against its background (navy, ink and muted ink on paper or white all pass; gold-bronze does not for small text, so use gold ink).
- Never encode meaning in colour alone. Phase also shows in a tooltip, and every gauge has its number written on it.
- Every interactive mockup must show a keyboard focus state: a 2 px gold-bronze outline, offset 2 px.
- Mockups for interactive components must include a **375 px-wide phone** version. `reference/mobile-m5-walkthrough.png` shows a current weakness to fix: the state grid's axis labels become too small at that width.

## 4. Illustration and icon style

Every illustration, icon and thumbnail follows these rules, so that pieces made at different times look like one set. The style tile (section 7) shows them in practice; once approved, it is the standard.

- **Flat and front-on.** Plain front or side views. No perspective, no isometric projection, no 3D shading, no gradients, no shadows. (The Bloch sphere is a chart, not an illustration, and has its own rules.)
- **Line-led.** Shapes are drawn with navy outlines, round caps and round joins.
- **Stroke weight by size, never mixed within one piece:**

| Canvas                                                | Stroke |
| ----------------------------------------------------- | ------ |
| Icons, up to 64 px                                    | 1.5 px |
| Thumbnails and small illustrations, up to 320 px wide | 2 px   |
| Large illustrations, wider than 320 px                | 2.5 px |

- **Fills:** white (surface) or surface inset for bodies; gold tint for the one highlighted element; solid navy only for small details such as dots or a key's teeth.
- **One focal accent.** Gold-bronze marks the single thing to look at in each picture, such as the keyhole or the open shackle. Never more than one accent element.
- **Geometry.** Built on the 4 px grid. Corners 2 px on icons and 4 px on illustrations; circles are fine.
- **Simplicity.** An icon uses no more than ten shapes. An illustration makes one point. Keep at least 10% clear margin on every side and centre the subject.
- **Processes read left to right.** Arrows are a navy line with an open chevron head.
- **Objects and diagrams only.** Padlocks, keys, documents, clocks, circuit wires, plain rectangles for servers. No people, faces or hands.
- **Reuse motifs.** Draw the padlock, key and document once, in the style tile, and reuse those exact shapes everywhere they appear.
- **No phase colours** in illustrations. Where an illustration hints at a chart, as the landing hero does, use navy and gold-bronze only.
- **No text** inside the artwork (section 5).

## 5. Two kinds of deliverable

Each manifest entry has a `delivery` field.

### `"asset"`: finished artwork that ships in the app

Put it in `assets/`. The app shows it as soon as the file exists.

- **SVG** unless the manifest says otherwise. Set a `viewBox` that matches the manifest size; do not set fixed `width` and `height`.
- **No text inside the artwork.** An SVG loaded as an image cannot use the page's fonts, so any text in it would appear in the wrong typeface. Put every word or number that belongs on the picture in a **label sidecar**, and the page draws it as real text in the right font, over your artwork:

```json
{
	"width": 480,
	"height": 280,
	"labels": [
		{ "text": "public key", "x": 120, "y": 262, "align": "middle", "style": "label", "size": 16 },
		{ "text": "N = 15", "x": 360, "y": 140, "style": "number" }
	]
}
```

Save it as `assets/<id>.labels.json`. `width` and `height` repeat your `viewBox`. `x` and `y` are in the same units, and `y` is the text's baseline. `align` is `start` (the default), `middle` or `end`. `style` is `title` (Newsreader 600, ink), `label` (Inter, muted ink, the default) or `number` (IBM Plex Mono, ink). `size` is the font size in viewBox units, 14 by default. Leave room in the artwork where each label will sit. The labels scale with the picture, so they stay in place at any width.

- No embedded raster images, no external references, no scripts, no `<foreignObject>`.
- Keep each SVG under 100 KB. Remove editor metadata.
- PNG only where the manifest says PNG (the social image). Text may appear in that PNG, rendered in the real fonts.
- Write alternative text in the manifest entry's `notes`. It must also say what the labels say, because screen readers read the alternative text, not the drawn labels.

### `"spec"`: a design for an interactive component

The developer builds these in code against your design. Put them in `specs/`:

- `specs/<id>.png`, at 2× the manifest size, rendered with the real fonts: the mockup. If several frames are needed, place them side by side in one image, labelled. Prefer PNG: an SVG mockup is previewed as an image, so its text would show in a fallback font.
- `specs/<id>.md`: notes covering every state (default, hover, focus, active, disabled, empty, error), what changes on interaction, motion using the values in section 3, the 375 px phone layout, and exact colours, sizes and spacing where they matter.

**Components that already exist.** Twenty-one spec items have a working version in the explorer today: `chart-style-sheet`, `gate-glyphs`, `m0-hndl-timeline`, `m1-prime-machine`, `m2-clock-dial`, `m2-key-panel`, `m2-euclid-ladder`, `m3-bloch-sphere`, `m3-interference`, `m4-gate-playground`, `m5-stage-strip`, `m5-state-grid`, `m5-circuit`, `m5-histogram`, `m5-continued-fractions`, `m6-amplitude-bars`, `m6-rotation`, `m6-effective-bits`, `m7-memory-mountain`, `m7-estimates-timeline` and `m7-board-card`. Each manifest entry's `notes` names its screenshots in `reference/`. For these, design a refinement of what exists: keep its structure, controls and data, and improve hierarchy, spacing, legibility and finish. Say in `<id>.md` what you changed and why. A redesign from scratch would throw away tested behaviour; if you believe one is needed, ask in `QUESTIONS.md` first.

**Your own standards are binding.** Once the sponsor approves `style-tile`, `chart-style-sheet` and `gate-glyphs`, every later item must follow them.

The app shows your spec mockup inside the placeholder when the sponsor runs the explorer locally, so your design can be seen in context even before it is built.

## 6. Canonical numbers

Every number a visual shows must come from this section. These come from the project's specification and the simulator, and have been checked.

### Module 1 and 2: the toy RSA key

| Item                             | Value                                                                                |
| -------------------------------- | ------------------------------------------------------------------------------------ |
| Primes                           | p = 3, q = 5                                                                         |
| Modulus                          | N = p × q = 15                                                                       |
| Totient                          | φ(N) = (p − 1)(q − 1) = 8                                                            |
| Valid public exponents for φ = 8 | 3, 5 and 7                                                                           |
| Public exponent                  | e = 3                                                                                |
| Private exponent                 | d = 3, because 3 × 3 = 9 = 1 mod 8. That e equals d is a coincidence of the toy size |
| Message                          | M = 7                                                                                |
| Encryption                       | C = 7³ mod 15 = 343 mod 15 = 13, since 343 = 22 × 15 + 13                            |
| Decryption                       | 13³ mod 15 = 2197 mod 15 = 7                                                         |

On the clock with 15 hours, multiplying step by step: encryption goes 7, then 7 × 7 = 49 = 4, then 4 × 7 = 28 = 13. Decryption goes 13, then 13 × 13 = 169 = 4, then 4 × 13 = 52 = 7.

The extended Euclidean algorithm for d takes four divisions:

| Step | Division | Quotient | Remainder |
| ---- | -------- | -------- | --------- |
| 1    | 3 ÷ 8    | 0        | 3         |
| 2    | 8 ÷ 3    | 2        | 2         |
| 3    | 3 ÷ 2    | 1        | 1         |
| 4    | 2 ÷ 1    | 2        | 0         |

Working back gives 3 × 3 − 1 × 8 = 1, so d = 3.

### Module 3: the qubit

| Item                        | Value                                                                                                         |
| --------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Bloch sphere default state  | θ = 60°, phase π/4: \|ψ⟩ = 0.87\|0⟩ + (0.35 + 0.35i)\|1⟩, P(0) = 75.0%, P(1) = 25.0%                          |
| Named states                | \|0⟩ (P(0) = 100%), \|1⟩ (P(1) = 100%), \|+⟩ and \|−⟩ (50% each, phases 0 and π), \|+i⟩ (50% each, phase π/2) |
| Interference, P(0) by delay | 0°: 100%; 45°: 85.4%; 90°: 50.0%; 135°: 14.6%; 180°: 0%                                                       |
| Entangled pair              | 00 and 11 at 50% each; 01 and 10 never                                                                        |
| Two independent coins       | 00, 01, 10 and 11 at 25% each                                                                                 |

Two-qubit outcomes are written qubit 1 first, then qubit 0: `10` means qubit 1 is 1 and qubit 0 is 0.

### Module 4: building circuits

| Item                   | Value                                                                               |
| ---------------------- | ----------------------------------------------------------------------------------- |
| Gate palette           | H, X, Y, Z, S, T, CNOT, CZ, SWAP                                                    |
| Qubits in free play    | 1 to 4                                                                              |
| Task 1, fair coin      | 1 qubit. Solution: H. Result: 0 and 1 at 50% each                                   |
| Task 2, entangled pair | 2 qubits. Solution: H on q0, then CNOT from q0 to q1. Result: 00 and 11 at 50% each |
| Task 3, always 11      | 2 qubits. Solution: X on q0 and X on q1. Result: 11 at 100%                         |

### Module 5: order finding with a = 7

| Item               | Value                                                            |
| ------------------ | ---------------------------------------------------------------- |
| Powers of 7 mod 15 | 7¹ = 7, 7² = 49 = 4, 7³ = 13, 7⁴ = 1, then repeating 7, 4, 13, 1 |
| Period (order)     | r = 4                                                            |
| Half power         | 7^(r/2) = 7² = 4 mod 15                                          |
| Factors            | gcd(4 − 1, 15) = 3 and gcd(4 + 1, 15) = 5                        |

Other bases coprime to 15:

| Base a | Order r | Result                                                                  |
| ------ | ------- | ----------------------------------------------------------------------- |
| 2      | 4       | factors found                                                           |
| 4      | 2       | factors found                                                           |
| 7      | 4       | factors found (the worked example)                                      |
| 8      | 4       | factors found                                                           |
| 11     | 2       | factors found                                                           |
| 13     | 4       | factors found                                                           |
| 14     | 2       | **fails**: 14¹ = 14 = −1 mod 15 gives only the trivial factors 1 and 15 |

#### The 8-qubit register

| Item                   | Value                                                                                  |
| ---------------------- | -------------------------------------------------------------------------------------- |
| Counting register      | qubits q0 to q3 (4 qubits, values 0 to 15)                                             |
| Target register        | qubits q4 to q7 (4 qubits, values 0 to 15)                                             |
| Total                  | 8 qubits, 2⁸ = 256 amplitudes, 4 KB of memory (16 bytes each)                          |
| Controlled multipliers | from q0: × 7; from q1: × 4; from q2: × 1 (nothing to do); from q3: × 1 (nothing to do) |

#### The four key frames of the state

| Stage                  | What is lit                                                                                          | Probability                                                           |
| ---------------------- | ---------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| Setup                  | one cell: counting 0, target 1                                                                       | 1                                                                     |
| Superposition          | counting 0 to 15, all at target 1 (16 cells)                                                         | 1/16 each                                                             |
| Modular exponentiation | counting x at target 7^x mod 15: targets cycle 1, 7, 4, 13 as x goes 0, 1, 2, 3, 4, 5 ... (16 cells) | 1/16 each                                                             |
| After inverse QFT      | counting 0, 4, 8, 12 crossed with target 1, 4, 7, 13 (16 cells)                                      | 1/16 each; each counting column totals 1/4; phases in the table below |

In the first three frames every lit cell has phase 0. After the inverse QFT, the phases are as follows, computed by the simulator and pinned by its tests. Phase 0 and phase π are the pair that cancel, so make that contrast the clearest in the phase colour map.

| Target \ counting | 0   | 4    | 8   | 12   |
| ----------------- | --- | ---- | --- | ---- |
| 1                 | 0   | 0    | 0   | 0    |
| 7                 | 0   | 3π/2 | π   | π/2  |
| 4                 | 0   | π    | 0   | π    |
| 13                | 0   | π/2  | π   | 3π/2 |

So column 0 is a single colour, column 8 alternates between two opposite colours, and columns 4 and 12 step through all four quarter turns in opposite directions.

#### Measurement outcomes

| Measured | Binary | Phase x/16 | Fraction | Outcome                                                                           |
| -------- | ------ | ---------- | -------- | --------------------------------------------------------------------------------- |
| 0        | 0000   | 0          | 0        | **Fails**: no information. Try again                                              |
| 4        | 0100   | 0.25       | 1/4      | r = 4. Success                                                                    |
| 8        | 1000   | 0.5        | 1/2      | r = 2 fails the check 7² ≠ 1; the multiple r = 4 passes. Success via the multiple |
| 12       | 1100   | 0.75       | 3/4      | r = 4. Success                                                                    |

Each outcome has probability 1/4. The success rate is 75% when the multiple check is used, 50% without it.

### Module 6: Grover (use n = 6 for mockups)

| Item                           | Value                                                                 |
| ------------------------------ | --------------------------------------------------------------------- |
| Key space                      | 2⁶ = 64 keys                                                          |
| Classical expected tries       | 32 (half the key space)                                               |
| Grover iterations to the peak  | 6, from π/4 × √64 ≈ 6.28                                              |
| Starting amplitude of each key | 1/8 (probability 1/64)                                                |
| AES-128                        | 128-bit key becomes 64-bit effective strength                         |
| AES-256                        | 256-bit key becomes 128-bit effective strength, still considered safe |

Probability of finding the right key after each iteration, for the amplitude-bars frames and the rotation view:

| Iterations   | 0    | 1     | 2     | 3     | 4     | 5     | 6     | 7     | 8     |
| ------------ | ---- | ----- | ----- | ----- | ----- | ----- | ----- | ----- | ----- |
| P(right key) | 1.6% | 13.5% | 34.4% | 59.1% | 81.6% | 96.4% | 99.7% | 90.7% | 71.8% |

Iterations 7 and 8 show the overshoot: going past the peak makes the answer less likely again.

### Module 7: the scaling wall

| Modulus size    | Qubits in this layout | Amplitudes         | Memory                                         |
| --------------- | --------------------- | ------------------ | ---------------------------------------------- |
| 4 bits (N = 15) | 8                     | 256                | 4 KB                                           |
| 8 bits          | 24                    | about 16.7 million | 256 MB                                         |
| 16 bits         | 48                    | about 2.8 × 10¹⁴   | 4 PB (binary units; about 4.5 × 10¹⁵ bytes)    |
| RSA-512         | about 1,536           | 2^1536             | more than the atoms in the observable universe |
| RSA-2048        | about 6,144           | 2^6144             | more than the atoms in the observable universe |

For comparison, the observable universe holds roughly 10⁸⁰ atoms, about 2^266. A laptop with 16 GB of memory holds 2³⁰ amplitudes at 16 bytes each: a 30-qubit simulation. Positions for the supercomputer and Earth horizon lines are **not yet confirmed**: draw them and label the values "TBC".

Real-hardware estimates for breaking RSA-2048 (thousands of logical qubits, millions of physical qubits) are **not yet confirmed** for this project. Show them as ranges labelled "TBC".

## 7. Order of work

Do the work in this order. It matches when the developer needs each design.

| Priority | Ids                                                                                                          | Why                                                   |
| -------- | ------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------- |
| 0        | `style-tile`                                                                                                 | **Stop after this one** until the sponsor approves it |
| 1        | `phase-colour-map`, `chart-style-sheet`, `gate-glyphs`, `brand-mark`, `favicon`                              | Every chart, and the identity, depend on these        |
| 2        | `m5-state-grid`, `m5-circuit`, `m5-histogram`, `m5-stage-strip`, `m5-continued-fractions`, `m5-padlock-open` | Shor's algorithm is the centrepiece                   |
| 3        | `landing-hero`, `module-thumbnails`                                                                          | The first page a visitor sees                         |
| 4        | all `m3-` and `m4-` ids                                                                                      | Qubit and circuit modules                             |
| 5        | all `m6-` ids                                                                                                | Grover module, built next                             |
| 6        | all `m0-`, `m1-`, `m2-`, `m7-` ids, `og-image`                                                               | RSA, scale and closing modules, and the social image  |

## 8. Workflow

1. Before starting an item, set its `status` to `"in-progress"` in `manifest.json`.
2. Work in `drafts/`. Nothing there is used by the app.
3. When a draft is ready, move it to `assets/` or `specs/`, named by id, and set `status` to `"draft-for-review"`. Add alternative text and anything a reviewer should know to `notes`.
4. The sponsor reviews drafts by running the explorer locally, where they appear in place. Only the sponsor sets `"approved"`.
5. Record questions, assumptions and requirement problems in `QUESTIONS.md`, one heading per id.

## 9. Checklist for every deliverable

- [ ] Named exactly `<id>.<ext>` or `<id>-<part>.<ext>`, in `assets/` or `specs/` as its `delivery` says; label sidecar named `<id>.labels.json`.
- [ ] Shows everything in the manifest's `mustShow` list.
- [ ] Every number appears in section 6, written the same way.
- [ ] Palette from section 3 only; phase colour only inside phase-bearing chart marks.
- [ ] Newsreader for headings, Inter for text, IBM Plex Mono for numbers.
- [ ] Spacing on the 4 px steps; motion uses the section 3 values, with reduced motion described.
- [ ] Illustrations and icons follow section 4 and the approved style tile: stroke for the canvas size, one accent, no people, no text.
- [ ] Text contrast at least 4.5:1; meaning never by colour alone.
- [ ] SVG assets: `viewBox` set, no text, no rasters or scripts, under 100 KB; labels in the sidecar; alternative text in `notes` covering the labels.
- [ ] Specs: PNG at 2×, every state, phone at 375 px, focus state, motion and reduced-motion notes in `<id>.md`; for an existing component, what changed and why.
- [ ] No real brands, no clichés.
- [ ] `status` and `notes` updated in the manifest.

## 10. Reference screenshots

`reference/` holds screenshots of the explorer as it is now. The developer regenerates them after visible changes; do not edit them.

| File                                                                                           | Shows                                                      |
| ---------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| `site-masthead-live-axiom-verity.png`                                                          | The real Axiom-verity.com masthead the explorer sits under |
| `site-masthead-local-stand-in.png`                                                             | The local stand-in for that masthead                       |
| `page-landing.png`                                                                             | The explorer's landing page, with placeholders             |
| `page-module.png`                                                                              | A module page with its lesson, before artwork arrives      |
| `phase-wheel.png`                                                                              | The phase colour key with the provisional map              |
| `m5-stage-strip.png`                                                                           | The eight-stage strip                                      |
| `m5-state-grid-1-setup.png` to `-4-after-iqft.png`                                             | The state grid at the four key frames                      |
| `m5-circuit.png`                                                                               | The circuit diagram with its playhead and stage headings   |
| `m5-histogram.png`                                                                             | The measurement histogram                                  |
| `m5-continued-fractions.png`, `m5-factors.png`, `m5-private-key.png`                           | The three classical stages                                 |
| `m3-bloch-sphere.png`, `m3-interference.png`, `m3-entanglement.png`                            | Module 3's demos                                           |
| `m4-gate-playground.png`                                                                       | The gate playground with a solved task                     |
| `m6-amplitude-bars.png`, `m6-rotation.png`, `m6-effective-bits.png`, `m6-toy-cipher-pairs.png` | Module 6 at the best iteration, and the known pairs        |
| `m0-hndl-timeline.png`                                                                         | Module 0's harvest-now-decrypt-later timeline              |
| `m1-prime-machine.png`                                                                         | The prime machine after splitting 15                       |
| `m2-key-panel.png`, `m2-euclid-ladder.png`, `m2-clock-dial.png`                                | Module 2's key, ladder and clock for the default key       |
| `m7-memory-mountain.png`, `m7-estimates-timeline.png`, `m7-board-card.png`                     | Module 7's chart, estimates panel and board card           |
|                                                                                                | Both at 375 px wide                                        |
