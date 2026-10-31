# Visuals brief for the Cowork session

**Project:** Quantum Threat Explorer
**Brief version:** 1.0, 31 October 2026
**Your working folder:** this `visuals/` folder
**Your to-do list:** [`manifest.json`](manifest.json), 34 visuals

This brief is self-contained. You should not need anything outside this folder. If the wider repository is available to you, `../docs/DESIGN.md` gives the full design, but this brief takes precedence on anything visual.

---

## 1. What you are making, and for whom

Quantum Threat Explorer is a learning website that runs a small, simulated quantum computer in the visitor's browser. It shows that computer breaking a deliberately tiny RSA key with Shor's algorithm, and searching for a toy symmetric key with Grover's algorithm. It then explains why the same mathematics at full scale matters to every bank.

**The audience is senior leaders in retail financial services**: chief operating officers, risk and compliance heads, board members. They are numerate and busy. They read board papers and regulatory publications, not developer blogs. A secondary audience is security architects, who will check that nothing is mathematically dishonest.

Your visuals must make one idea land per picture, for a reader who has five minutes and no physics.

The site will eventually live on Axiom-verity.com, an AI governance and security advisory site. The sponsor has approved a **standalone look and feel**: the explorer may have its own identity, starting from the Axiom Verity palette and type described in section 3.

## 2. Ground rules

1. **Work only in this folder.** Put finished files in `assets/` or `specs/`, and work in progress in `drafts/`. Do not edit anything outside `visuals/`.
2. **Use the manifest ids exactly.** Name every file after its id: `assets/<id>.svg`, or `assets/<id>-<part>.svg` for sets such as `module-thumbnails-0.svg`. The app finds artwork by these names. A misnamed file is invisible to the app and fails the project's checks.
3. **In `manifest.json`, change only `status` and `notes`.** Do not add, remove or rename ids, or change any other field. If a requirement looks wrong, say so in `notes` and in `QUESTIONS.md` (create it in this folder).
4. **The numbers are fixed.** Section 5 lists every number a visual may show. Do not invent, round differently or "illustrate roughly". If a visual needs a number that is not listed, ask in `QUESTIONS.md`.
5. **No real brands.** No bank, card scheme, vendor or Axiom Verity logos. No imitation of real institutions. Generic iconography only.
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
| Surface inset   | `#eef1ee` | Recessed fills, table headers                                                                                |
| Ink             | `#10233a` | Text and headings                                                                                            |
| Muted ink       | `#4a5a72` | Secondary text, captions, axis labels                                                                        |
| Navy            | `#0e2a4a` | Structure: primary fills, key lines, the main data series                                                    |
| Gold-bronze     | `#a8781f` | The single accent: rules, highlights, interactive handles, the one thing to look at. Not for text under 18px |
| Gold ink        | `#7a5a1a` | Gold-coloured text of any size under 18px                                                                    |
| Gold tint       | `#f2e6c8` | Soft highlight backgrounds                                                                                   |
| Hairline        | `#dde2df` | Borders, gridlines                                                                                           |
| Hairline strong | `#c4ccd3` | Emphasised borders, axes                                                                                     |

**One accent.** Gold-bronze is the only accent hue. Do not introduce a second accent such as red, green or blue for emphasis.

**The one exception: phase colour.** A quantum amplitude has a _phase_, an angle around a circle. To show it, charts colour their marks with a **cyclic colour map**. This exception is approved by the sponsor, under three conditions:

- It appears only **inside chart marks** that show phase: state-grid cells and amplitude bars. It never appears on buttons, text, borders, backgrounds or icons.
- It is **cyclic**: phase just below 2π is nearly the same colour as phase 0.
- It is **perceptually even**, and phase 0 versus phase π, which cancel each other, must be the clearest contrast in the map.
- **Every colour in it has at least 3:1 contrast against white** (`#ffffff`), the WCAG minimum for graphics, so the darkest and lightest stops stay in a middle band.

You design this map (id `phase-colour-map`). A provisional six-stop ramp is in use until then, interpolated in OKLab and meeting all three conditions: `#0e2a4a` at 0, `#1f6f8b` at π/3, `#2f7a5c` at 2π/3, `#8a6a12` at π, `#a8481f` at 4π/3, `#6b3a5e` at 5π/3. Improve on it. The project's tests check any delivered map for the 3:1 contrast and for a clear 0 versus π difference.

### The core encoding

Every picture of a quantum state uses the same rule, and every mockup must follow it:

- **Size or brightness is probability.** Taller bar, or brighter cell, means more likely.
- **Hue is phase**, from the phase colour map.

This is what lets a visitor _see_ interference: two marks of opposite hue cancel. Charts that do not show phase, such as histograms, gauges and the memory mountain, use navy and gold-bronze only.

### Typography

All three are free Google Fonts under the SIL Open Font License.

- **Newsreader** (serif), weight 600: every heading and title. Never body text.
- **Inter** (sans), weights 400 to 700: body text, interface labels, captions.
- **IBM Plex Mono**, weights 400 and 700: every number, every bit string such as `0100`, axis ticks, code-like labels, and small all-caps labels with letter spacing 0.08em.

### Shape and depth

- Near-square corners: 0.35rem (about 5–6px) on cards and panels; 0.25rem on small elements. No pill shapes.
- Flat by default. At most one soft shadow on an outer container. No glass, no blur, no glow, no gradients on interface elements.
- Hairline borders (1px, `#dde2df`) do most of the separating work.
- Line icons: 1.5px stroke, navy, square or round caps consistently within a set.

### Accessibility

- Text contrast at least 4.5:1 against its background (navy, ink and muted ink on paper or white all pass; gold-bronze does not for small text, so use gold ink).
- Never encode meaning in colour alone. Phase also shows in a tooltip, and every gauge has its number written on it.
- Every interactive mockup must show a keyboard focus state: a 2px gold-bronze outline, offset 2px.
- Mockups for interactive components must include a **375px-wide mobile** version.
- Respect reduced motion: any animation note must say what happens when motion is turned off (usually: jump to the end state).

## 4. Two kinds of deliverable

Each manifest entry has a `delivery` field.

### `"asset"`: finished artwork that ships in the app

Put it in `assets/`. The app shows it as soon as the file exists.

- **SVG** unless the manifest says otherwise. Set a `viewBox` that matches the manifest size; do not set fixed `width` and `height`.
- **Convert all text to outlines (paths)**, or leave text out. SVGs load as images, and images cannot use the page's fonts, so live text would fall back to a system font.
- No embedded raster images, no external references, no scripts, no `<foreignObject>`.
- Keep each SVG under 100 KB. Remove editor metadata.
- PNG only where the manifest says PNG (the social image): export at the stated size.
- Write suggested alternative text in the manifest entry's `notes`.

### `"spec"`: a design for an interactive component

The developer builds these in code against your design. Put them in `specs/`:

- `specs/<id>.png` (at 2× the manifest size) or `specs/<id>.svg`: the mockup. If several frames are needed, place them side by side in one image, labelled.
- `specs/<id>.md`: notes covering every state (default, hover, focus, active, disabled, empty, error), what changes on interaction, motion and its duration, the 375px mobile layout, and exact colours, sizes and spacing where they matter.

The app shows your spec mockup inside the placeholder when the sponsor runs the explorer locally, so your design can be seen in context even before it is built.

## 5. Canonical numbers

Every number a visual shows must come from this section. These come from the project's source specification and have been checked.

### The toy RSA key

| Item             | Value                                                                                |
| ---------------- | ------------------------------------------------------------------------------------ |
| Primes           | p = 3, q = 5                                                                         |
| Modulus          | N = p × q = 15                                                                       |
| Totient          | φ(N) = (p − 1)(q − 1) = 8                                                            |
| Public exponent  | e = 3                                                                                |
| Private exponent | d = 3, because 3 × 3 = 9 = 1 mod 8. That e equals d is a coincidence of the toy size |
| Message          | M = 7                                                                                |
| Encryption       | C = 7³ mod 15 = 343 mod 15 = 13, since 343 = 22 × 15 + 13                            |
| Decryption       | 13³ mod 15 = 2197 mod 15 = 7                                                         |

### Order finding with a = 7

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

### The 8-qubit register

| Item                   | Value                                                                                  |
| ---------------------- | -------------------------------------------------------------------------------------- |
| Counting register      | qubits q0 to q3 (4 qubits, values 0 to 15)                                             |
| Target register        | qubits q4 to q7 (4 qubits, values 0 to 15)                                             |
| Total                  | 8 qubits, 2⁸ = 256 amplitudes, 4 KB of memory (16 bytes each)                          |
| Controlled multipliers | from q0: × 7; from q1: × 4; from q2: × 1 (nothing to do); from q3: × 1 (nothing to do) |

### The four key frames of the state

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

### Measurement outcomes

| Measured | Binary | Phase x/16 | Fraction | Outcome                                                                           |
| -------- | ------ | ---------- | -------- | --------------------------------------------------------------------------------- |
| 0        | 0000   | 0          | 0        | **Fails**: no information. Try again                                              |
| 4        | 0100   | 0.25       | 1/4      | r = 4. Success                                                                    |
| 8        | 1000   | 0.5        | 1/2      | r = 2 fails the check 7² ≠ 1; the multiple r = 4 passes. Success via the multiple |
| 12       | 1100   | 0.75       | 3/4      | r = 4. Success                                                                    |

Each outcome has probability 1/4. The success rate is 75% when the multiple check is used, 50% without it.

### Grover (use n = 6 for mockups)

| Item                                            | Value                                                                 |
| ----------------------------------------------- | --------------------------------------------------------------------- |
| Key space                                       | 2⁶ = 64 keys                                                          |
| Classical expected tries                        | 32 (half the key space)                                               |
| Grover iterations to the peak                   | 6, from π/4 × √64 ≈ 6.28                                              |
| Probability of the right key after 6 iterations | about 99.7%                                                           |
| Starting amplitude of each key                  | 1/8 (probability 1/64)                                                |
| AES-128                                         | 128-bit key becomes 64-bit effective strength                         |
| AES-256                                         | 256-bit key becomes 128-bit effective strength, still considered safe |

### The scaling wall

| Modulus size    | Qubits in this layout | Amplitudes         | Memory                                         |
| --------------- | --------------------- | ------------------ | ---------------------------------------------- |
| 4 bits (N = 15) | 8                     | 256                | 4 KB                                           |
| 8 bits          | 24                    | about 16.7 million | 256 MB                                         |
| 16 bits         | 48                    | about 2.8 × 10¹⁴   | about 4.5 petabytes                            |
| RSA-512         | about 1,536           | 2^1536             | more than the atoms in the observable universe |
| RSA-2048        | about 6,144           | 2^6144             | more than the atoms in the observable universe |

For comparison, the observable universe holds roughly 10⁸⁰ atoms, about 2^266.

Real-hardware estimates for breaking RSA-2048 (thousands of logical qubits, millions of physical qubits) are **not yet confirmed** for this project. Show them as ranges labelled "TBC".

## 6. Order of work

Do the work in this order. It matches when the developer needs each design.

| Priority | Ids                                                                                                          | Why first                                              |
| -------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------ |
| 1        | `phase-colour-map`, `chart-style-sheet`, `gate-glyphs`                                                       | Every interactive chart depends on these               |
| 2        | `m5-state-grid`, `m5-circuit`, `m5-histogram`, `m5-stage-strip`, `m5-continued-fractions`, `m5-padlock-open` | Shor's algorithm is the centrepiece and is built first |
| 3        | `brand-mark`, `favicon`, `landing-hero`                                                                      | Sets the identity everything else sits inside          |
| 4        | all `m3-` and `m4-` ids                                                                                      | Qubit and circuit modules                              |
| 5        | all `m6-` ids                                                                                                | Grover module                                          |
| 6        | all `m0-`, `m1-`, `m2-`, `m7-` ids, `module-thumbnails`, `og-image`                                          | RSA, scale and closing modules, and the landing cards  |

## 7. Workflow

1. Before starting an item, set its `status` to `"in-progress"` in `manifest.json`.
2. Work in `drafts/`. Nothing there is used by the app.
3. When a draft is ready, move it to `assets/` or `specs/`, named by id, and set `status` to `"draft-for-review"`. Add alternative text and anything a reviewer should know to `notes`.
4. The sponsor reviews drafts by running the explorer locally, where they appear in place. Only the sponsor sets `"approved"`.
5. Record questions, assumptions and requirement problems in `QUESTIONS.md`, one heading per id.

## 8. Checklist for every deliverable

- [ ] Named exactly `<id>.<ext>` or `<id>-<part>.<ext>`, in `assets/` or `specs/` as its `delivery` says.
- [ ] Shows everything in the manifest's `mustShow` list.
- [ ] Every number appears in section 5, written the same way.
- [ ] Palette from section 3 only; phase colour only inside phase-bearing chart marks.
- [ ] Newsreader for headings, Inter for text, IBM Plex Mono for numbers.
- [ ] Text contrast at least 4.5:1; meaning never by colour alone.
- [ ] SVG assets: `viewBox` set, text outlined, no rasters or scripts, under 100 KB.
- [ ] Specs: every state, mobile at 375px, focus state, motion and reduced-motion notes, in `<id>.md`.
- [ ] No real brands, no clichés.
- [ ] `status` and `notes` updated in the manifest.
