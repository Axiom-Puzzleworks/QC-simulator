# Quantum Threat Explorer — Initial Design Document

**Project:** Browser-based quantum computer simulator and learning aid for Axiom-verity.com
**Audience for this document:** project sponsor, content reviewers, implementing engineers
**Status:** Initial design proposal, v0.2 (31 October 2026; revised the same day after reviewing the Axiom-verity.com repository)
**Companion document:** [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md)

---

## 1. Purpose and framing

Senior leaders in retail financial services are being asked to sign off on post-quantum cryptography (PQC) migration budgets, to answer regulator questions about "harvest now, decrypt later" exposure, and to judge vendor claims about quantum risk. Most have never seen what a quantum computer actually _does_ to a key. Slide decks describe it; nothing lets them watch it.

This project builds **Quantum Threat Explorer**, a visually rich, interactive web application that runs a real (classically simulated) quantum computer in the visitor's browser and uses it to:

1. **Factor a miniature RSA key** with Shor's algorithm, recovering the private key and decrypting a message, step by step.
2. **Halve the effective strength of a symmetric key** with Grover's algorithm, searching for a toy cipher key in roughly the square root of the classical effort.
3. **Explain the scaling wall**: why the same simulator cannot touch RSA-2048, and why a fault-tolerant quantum computer could.

The source specification in this folder ("Software Design Specification: Classical State-Vector Simulation of Shor's Cryptanalytic Algorithm for RSA-15 Factorization") defines the mathematical core: an 8-qubit state-vector simulator, a 4-qubit counting register and 4-qubit target register, modular exponentiation by controlled permutations, an inverse Quantum Fourier Transform (QFT), measurement, continued fractions, and RSA key reconstruction for N = 15, e = 3, d = 3, message 7, ciphertext 13. This design adopts that core faithfully and wraps it in a TypeScript simulation engine, a layered learning narrative, and an interactive visual layer.

### 1.1 What this is not

- Not a general-purpose quantum SDK. The gate set and register layout are the minimum needed to teach the two algorithms clearly.
- Not a benchmark of real hardware. Everything runs noise-free on the visitor's CPU. The application says so repeatedly, because the difference between "we simulated 8 qubits" and "someone built 4,000 logical qubits" is itself a key learning outcome.
- Not investment or procurement advice. The implications module presents public consensus (NIST PQC standards, regulator guidance, published resource estimates) with sources and dates.

### 1.2 Publishing context: what the Axiom-verity.com repository tells us

The live site's repository was reviewed read-only on 31 October 2026. Nothing in it is to be changed by this project; publication on the live site is a separate decision to be taken once the simulator is complete and proven. The findings below shape this design so that the eventual decision is cheap.

| Finding                                                                                                                                                                                                                                                                                                                                          | Source in the site repository               | Consequence for this design                                                                                                                                                                                |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The site is **SvelteKit on Svelte 5** with runes forced project-wide, TypeScript, Vite, hand-authored CSS on custom properties.                                                                                                                                                                                                                  | `CLAUDE.md`, `SVELTE5.md`, `vite.config.ts` | The simulator is built in **SvelteKit and Svelte 5**, not React, so it can later be transplanted as a route without introducing a second UI framework.                                                     |
| Hosting is **Render**, as a Node web service using `adapter-node`. Sitewide `prerender = true`; only routes that read Supabase or auth opt out. The site's rule is that every page returns full server-rendered HTML and never gates real content behind hydration.                                                                              | `CLAUDE.md` Rendering section               | All lesson prose must prerender to static HTML. Only the interactive panels hydrate. Simulator code must be server-safe (no `window` or Worker construction at module scope).                              |
| A **Supabase** backend exists, structurally read-only, with Auth and a member tier.                                                                                                                                                                                                                                                              | `CLAUDE.md` Data section                    | The simulator needs **no database and no backend**. Everything runs in the visitor's browser; progress lives in `localStorage`. This matches the sponsor's wish to avoid the database.                     |
| A ratified **Labs security policy** classifies demos as client-only or server-proxied. Client-only demos "ship freely and first" with no further gate.                                                                                                                                                                                           | `src/docs/v4-labs-security-policy.md`       | The simulator is a client-only demo by construction and therefore falls under the no-gate path.                                                                                                            |
| `/labs/[slug]` entries (v4; the v5 site replaced `labs.ts` with the `projects.ts` registry and `/projects`) are typed-static records with a `governanceNotes` block linking each demo back to the site's risk and control library, and a `draft`/`published` gate. `/learning` holds curated, ordered paths in a board or practitioner register. | `src/lib/labs.ts`, `src/routes/learning`    | The natural future home is a **Labs entry** carrying the running demo, possibly paired with a Learning path that walks the modules in order. The design's eight modules already map onto a path's "stops". |
| The design system is **light-only**, "Central-Bank / Regulator Publication": paper ground, navy ink, one gold-bronze accent, Newsreader serif headings, Inter body, IBM Plex Mono for data, near-square corners, no dark mode, no glow, no second accent hue.                                                                                    | `DESIGN.md` at the repository root          | The simulator adopts these tokens from day one. The earlier proposal for a dark theme is withdrawn. Phase colouring in the visualisations needs a recorded exception (section 5.4).                        |
| Editorial registers are defined: a **board-paper register** (implication first, short declarative sentences, no unexplained jargon) with a **layered-depth pattern** that opens with a "What this means for the board" summary before descending into detail. British English. `.eyebrow` labels are functional only, never decorative.          | `src/docs/v4-editorial-guide.md`            | This matches the plain-English and maths layers already proposed; the labels and voice are aligned to the site's conventions.                                                                              |
| The site has **no test runner** and no analytics yet; validation is `svelte-check` and lint.                                                                                                                                                                                                                                                     | `CLAUDE.md` Commands                        | The simulator repository keeps its own Vitest and Playwright suites. The analytics proposal is dropped; the site will decide analytics sitewide.                                                           |
| Conventions: tabs, single quotes, no trailing commas, 100-character lines, Prettier with the Svelte plugin, Node 20 or later.                                                                                                                                                                                                                    | `CLAUDE.md` Conventions, `package.json`     | The simulator repository adopts the same formatting and tooling so a future transplant produces a clean diff.                                                                                              |

---

## 2. Audience and learning outcomes

### 2.1 Primary persona

**"Priya", Chief Operating Officer, retail bank.** Numerate, comfortable with percentages and risk registers, no physics or number theory since school. Has 20 minutes on a laptop, possibly 5 minutes on a phone before a board meeting. Wants to leave able to explain to the board, in their own words, what a quantum computer does differently and why RSA is exposed but AES is less so.

### 2.2 Secondary personas

- **Security architect / CISO team member** who wants to verify that the demonstration is mathematically honest and to see the circuit and amplitudes.
- **Graduate / early-career technologist** using the site as a first encounter with quantum computing.

Every screen therefore has two layers: a **plain-English layer** (always visible, written in the site's board-paper register) and a **"Show me the maths" layer** (collapsed by default, practitioner register). Nothing in the plain-English layer depends on reading the maths layer. Each module opens with a short summary under the functional label "What this means for the board", following the site's layered-depth pattern.

### 2.3 Learning outcomes

After completing the journey a visitor should be able to:

| #   | Outcome                                                                                                                                                                                                    | Theme        | Assessed by                                |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ | ------------------------------------------ |
| LO1 | Explain, in one sentence, what RSA relies on (multiplying two primes is easy, un-multiplying is hard) and name where their organisation uses it (TLS, card schemes, digital signatures, HSM key wrapping). | RSA          | Self-check quiz, module 1                  |
| LO2 | Encrypt and decrypt a number with a toy RSA key by hand, with the tool checking each step.                                                                                                                 | RSA          | Interactive exercise, module 2             |
| LO3 | Describe a qubit as something that holds a weighted mix of 0 and 1 until measured, and state that measurement is random with probabilities set by those weights.                                           | Quantum      | Qubit playground, module 3                 |
| LO4 | Explain that a quantum computer's power comes from _interference_ (making wrong answers cancel and right answers reinforce), not from "trying all answers at once".                                        | Quantum      | Interference demo, module 3; Shor module 5 |
| LO5 | Narrate the five stages of Shor's algorithm (superposition, modular exponentiation, inverse QFT, measurement, continued fractions) at the level of "what each stage achieves".                             | Shor         | Step-through, module 5                     |
| LO6 | State that Shor's algorithm is probabilistic and sometimes fails, and that failure is cheap to retry.                                                                                                      | Shor         | Repeated-run statistics, module 5          |
| LO7 | Explain why Grover's algorithm, on paper, halves the effective bit-strength of a symmetric key, why in practice NIST still rates AES-128 as secure, and why 256-bit keys are advised for long-lived data.  | Grover       | Iteration explorer, module 6               |
| LO8 | Articulate why the browser simulator cannot scale (exponential memory) and why a real quantum computer is not bound by that, and relate this to published qubit-count estimates for RSA-2048.              | Scale        | Scale wall, module 7                       |
| LO9 | Name the three board-level actions: cryptographic inventory, crypto-agility, migration to NIST PQC standards (ML-KEM, ML-DSA), prioritised by data longevity.                                              | Implications | Executive summary, module 7                |

LO3 to LO6 and LO8 are the core "understand a quantum computer" outcomes. LO1, LO2 and LO9 cover the RSA and business context the sponsor asked for.

---

## 3. Experience design

### 3.1 Structure: a guided journey with free exploration

The site is a single-page application with eight modules (0 to 7) in a fixed narrative order, plus a persistent **Lab** mode that exposes every simulator control without narration. A progress rail on the left (top on mobile) shows modules and estimated minutes. Each module ends with a one-question self-check and a "What this means for you" card.

| Module | Title                                      | Time  | Core visual                                                                                                                                                                              | Learning outcomes |
| ------ | ------------------------------------------ | ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| 0      | Why you are here                           | 2 min | Animated timeline: harvest-now-decrypt-later; data-lifetime vs. quantum-arrival bands                                                                                                    | LO9 (preview)     |
| 1      | Locks made of numbers (RSA)                | 4 min | "Prime multiplication machine": drag two primes together, watch the modulus form; the reverse direction is a locked door                                                                 | LO1               |
| 2      | Your own tiny RSA key                      | 4 min | Live key panel for N = 15, e = 3, d = 3; encrypt 7 to 13 and back on an animated clock-arithmetic dial                                                                                   | LO2               |
| 3      | Meet the qubit                             | 5 min | Bloch sphere, coin-flip vs. qubit comparison, interference see-saw, two-qubit entanglement                                                                                               | LO3, LO4          |
| 4      | Building circuits                          | 3 min | Drag-and-drop gate playground on 1 to 4 qubits with live state-vector bars                                                                                                               | LO3, LO4          |
| 5      | Breaking the key: Shor's algorithm         | 8 min | The full 8-qubit state vector as a 16 x 16 amplitude grid, circuit playhead, measurement histogram, continued-fractions ladder, factor reveal, private-key reconstruction and decryption | LO5, LO6          |
| 6      | Shrinking the haystack: Grover's algorithm | 5 min | Amplitude bars across the key space, geometric rotation view, iteration slider, "effective bits" gauge                                                                                   | LO7               |
| 7      | The scale wall and what to do              | 4 min | Logarithmic "memory mountain" from 8 qubits to RSA-2048; resource-estimate timeline; three-action board card                                                                             | LO8, LO9          |

Total guided time is about 35 minutes. Module 0 plus modules 5 and 7 form a 15-minute **executive path** offered on the landing page.

### 3.2 Visual language

- **Amplitude is bar height, phase is hue.** Every state-vector view uses the same encoding: bar height (or cell brightness) is |amplitude|², and colour hue around a fixed wheel is the complex phase. A legend wheel is always visible. This makes interference literally visible: two bars of opposite hue cancel.
- **Registers are rooms.** The counting register and target register are drawn as two labelled panels; the 256-element joint state is a 16 x 16 grid with counting value on one axis and target value on the other. Visitors see the "staircase" form during modular exponentiation and the "peaks" emerge after the inverse QFT.
- **Circuits are timelines.** A horizontal circuit diagram with a draggable playhead. Scrubbing the playhead re-renders the state at that gate (the simulator snapshots state after each gate for circuits of this size).
- **Measurement is a dice roll you can repeat.** A prominent "Measure" button, a histogram that accumulates over repeated runs, and a counter of successes and failures.
- **Scale is a mountain.** The final module uses a log-scale chart where the visitor's own laptop, a supercomputer, "all the atoms in the Earth" and "the observable universe" appear as horizon lines, and the state vectors for RSA-512 and RSA-2048 tower above them.
- Tone: calm, confident, no science-fiction clichés. Colour palette and typography follow the Axiom-verity.com design system: paper-white ground, navy ink, one gold-bronze accent, Newsreader headings, Inter body, IBM Plex Mono for numbers and labels, near-square corners. Light mode only; there is no dark theme, matching the site.

### 3.3 Interaction principles

1. **Every claim is clickable.** Numbers in the narrative (for example "4 KB of memory") link to the computation that produced them.
2. **Always a way back.** Any experiment can be reset to the narrative's default state with one click.
3. **Nothing hidden behind success.** If a Shor run measures 0 and fails, the UI says "This run failed. Real quantum computers do this too. Try again." It does not silently substitute a successful outcome. (The reference script in the specification falls back to a known-good value when the sample is trivial; the learning tool deliberately does not.)
4. **Respect the clock.** Each module shows remaining minutes; animations can be skipped; the reduced-motion preference is honoured.
5. **Honest labels.** The simulator panel carries a persistent label: "Simulated on your device. No quantum hardware involved."

---

## 4. Content design per module

### Modules 1 and 2 — RSA

- Plain-English model: a padlock anyone can snap shut (public key) that only one key opens (private key). The padlock's strength is that it is built from a number N that is the product of two secret primes.
- Interactive: choose p and q from a small list (3, 5, 7, 11, 13), see N, φ(N), the valid choices of e, and d computed by the extended Euclidean algorithm (animated as a "ladder"). The default walks through p = 3, q = 5, N = 15, φ = 8, e = 3, d = 3, exactly as in the specification, and notes that e = d here is a coincidence of the toy size.
- Encrypt M = 7: 7³ = 343 = 22 x 15 + 13, so C = 13. Decrypt: 13³ mod 15 = 7. Shown on a "clock with 15 hours" dial.
- Business tie-in card: where RSA sits in a bank's estate today (TLS certificates, EMV card authentication, code signing, HSM-wrapped keys, PKI for staff identity), and which of those protect data whose lifetime is longer than the quantum horizon.
- Maths layer: Euler's theorem, why gcd(e, φ) = 1, why knowing p and q gives d immediately.

### Module 3 — Meet the qubit

- Bit vs. qubit: a light switch beside a Bloch sphere. The visitor drags the sphere's arrow; the probability bars for 0 and 1 update live; "Measure" collapses it with a satisfying snap and a tally.
- Interference: two paths to the same outcome drawn as waves; adjust the phase of one path and watch the combined probability go to zero or double. The text: "This is the trick. A quantum computer arranges for wrong answers to cancel."
- Entanglement: a two-qubit Bell state; measure one and the other is fixed. Kept short; needed only so that the 8-qubit register later makes sense.
- Maths layer: amplitudes, normalisation, the Born rule, the Hadamard matrix.

### Module 4 — Building circuits

- Gate palette: H, X, Z, S, T, CNOT, controlled-phase, SWAP, measure. Up to 4 qubits (16 amplitudes), each shown as a bar with hue.
- Three set tasks: make a fair coin; make an entangled pair; make a state where measurement always gives 11. Each task is checked by the simulator.
- Maths layer: the gate matrices and the index-pairing rule the simulator uses (amplitudes whose indices differ only in bit k).

### Module 5 — Shor's algorithm (the centrepiece)

Follows the specification's circuit exactly: N = 15, a = 7, t = 4 counting qubits (q0 to q3), m = 4 target qubits (q4 to q7), little-endian, 256 amplitudes.

Stage by stage, with the visitor pressing "Next" or scrubbing the playhead:

1. **Setup.** Target register set to 1 (X on q4). The grid shows a single lit cell at (counting 0, target 1).
2. **Superposition.** Hadamard on q0 to q3. The grid shows a full column: every counting value 0 to 15 paired with target 1, each with probability 1/16. Narrative: "Sixteen questions asked at once. But asking is free; getting an answer out is the hard part."
3. **Modular exponentiation.** Controlled multiply by 7 (control q0) and by 4 (control q1); the multipliers for q2 and q3 are 1 and are shown greyed out as "nothing to do". The grid becomes a staircase: counting value x maps to target 7^x mod 15, cycling 1, 7, 4, 13. Narrative: "The target register now holds a repeating pattern. The period of that pattern (4) is the secret we are after, but we cannot read it directly."
4. **Inverse QFT.** Swap network, then the controlled-phase cascade and Hadamards on q0 to q3, played gate by gate. The grid stripes interfere; after the final gate only counting values 0, 4, 8, 12 remain, each with probability 1/4. Narrative: "Interference has turned a hidden rhythm into four loud notes."
5. **Measurement.** Histogram over 16 counting values with the four peaks. "Measure" samples one value. The visitor can press it repeatedly; a tally builds.
6. **Continued fractions.** The measured x/16 is expanded as a continued fraction on an animated ladder; the convergent's denominator is the candidate period r. Shown for all four cases: 0 fails (no information), 4 and 12 give r = 4 directly, 8 gives 1/2 and needs the multiple check to reach r = 4.
7. **Factor extraction.** 7² = 49 = 4 mod 15; gcd(4 − 1, 15) = 3; gcd(4 + 1, 15) = 5. A quiet "p = 3, q = 5" reveal with the padlock springing open.
8. **Private key and decryption.** φ = 8, d = 3⁻¹ mod 8 = 3, 13³ mod 15 = 7. The message "7" appears in the decrypted panel.

Also available in this module:

- **Change the base a.** Choose any a coprime to 15; the table from the specification (orders, parity, trivial-factor failures) is rendered live, including the a = 14 case where r = 2 and a^(r/2) = −1 mod 15 gives only trivial factors.
- **Run it 100 times.** Automated repeated runs with a success-rate readout. For a = 7 with t = 4 the expected rate is 75 percent when x = 8 is recovered through the multiple check, 50 percent if only direct convergents are accepted; the UI shows both rules and lets the visitor switch. This drives LO6.
- **Try N = 21.** A second preset with m = 5 target qubits and t = 2m = 10 counting qubits (15 qubits, 32,768 amplitudes, still instant in a browser). Peaks are no longer perfectly sharp, which is the honest general case and motivates the "why t = 2m" note in the maths layer. The specification chooses t = 4 for N = 15 because every possible period divides 16, giving exact peaks; the tool explains this as a deliberate simplification.
- Maths layer: the unitary U_a, its eigenstates, why |1⟩ is a uniform sum of them, the phase s/r, the Legendre bound behind continued fractions, and the exact kernels used by the simulator (quoted from the specification).

### Module 6 — Grover's algorithm against a symmetric key

- Scenario: an attacker holds one plaintext/ciphertext pair from a toy block cipher and wants the key. The toy cipher ("Toy-4") is a small, clearly labelled substitution-permutation network over 4-bit blocks with an n-bit key (n from 4 to 12). It is **not** AES and the UI says so; it exists only to give the oracle something meaningful to check.
- The oracle is explained as a "checker": given a candidate key, it says yes or no. In the simulator the oracle is implemented as a phase flip on the basis states whose key decrypts correctly (computed classically, as every simulator must). The maths layer is explicit that a real quantum oracle would be a reversible circuit for the cipher.
- Visual: 2^n amplitude bars, all equal after the Hadamard layer. Each Grover iteration (oracle, then diffusion) visibly pushes the marked key's bar up and the rest down. A second, synchronised view shows the two-dimensional rotation picture with angle θ where sin θ = 1/√(2^n). An iteration slider lets the visitor overshoot and watch the probability fall again.
- Readouts: classical expected tries (2^n / 2), Grover iterations to the peak (about π/4 · √(2^n)), and an **"effective bits" gauge** showing n going to n/2. A final panel extrapolates: AES-128 to 64-bit effective, AES-256 to 128-bit effective, with the caveat that Grover's gains cannot be parallelised cheaply and that published estimates put a Grover attack on AES-128 far beyond RSA-2048 factoring in difficulty. Both facts matter for prioritisation (LO7, LO9).
- Maths layer: oracle and diffusion operators, the rotation derivation, the optimal iteration count, and the quadratic (not exponential) nature of the speed-up.

### Module 7 — The scale wall and what to do

- The memory mountain chart, built from the specification's scaling table: 8 qubits and 4 KB; 24 qubits and 256 MB; 48 qubits and petabytes; RSA-512 and RSA-2048 beyond physical limits. The visitor's own browser is a marker ("you are here"). A "Try 24 qubits" button is offered but gated behind a warning and a capability check, because 16.7 million complex amplitudes (268 MB as Float64, 134 MB as Float32) is at the edge of what a browser tab should allocate.
- Real-hardware panel: published logical-qubit estimates for RSA-2048 (thousands of logical qubits, millions of physical qubits with surface-code error correction), presented as ranges with citations and a "last reviewed" date, and a plain statement that the arrival date is uncertain and contested.
- Harvest-now-decrypt-later band chart: data lifetime (card data, mortgage records, customer identity) versus migration time versus plausible quantum arrival windows. Visitors can drag their own data lifetime.
- Three-action card for the board: inventory your cryptography; build crypto-agility; migrate long-lived confidentiality first to NIST PQC standards (ML-KEM for key exchange, ML-DSA and SLH-DSA for signatures), with hybrid deployments during transition.
- Final self-check: five questions covering LO1 to LO9, with a shareable summary (no personal data collected).

---

## 5. Technical architecture

### 5.1 Stack

| Concern           | Choice                                                                                                                                                                                  | Reason                                                                                                                                                                                                                    |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Language          | TypeScript (strict), matching the site's TypeScript 6 line                                                                                                                              | Sponsor requirement; browser execution; strong typing for the numeric core                                                                                                                                                |
| Framework         | **SvelteKit with Svelte 5 runes**, the same stack as Axiom-verity.com                                                                                                                   | One UI framework across the site; a future transplant is a route move, not a rewrite; Svelte's compiled output keeps the bundle small                                                                                     |
| Build and adapter | Vite; `adapter-static` for the local build, switching to the site's `adapter-node` on integration                                                                                       | Static output for standalone hosting; the site already prerenders by default so the pages carry over unchanged                                                                                                            |
| State             | Svelte runes (`$state`, `$derived`) in `.svelte.ts` modules for lesson and app state; simulation state lives in a Web Worker                                                            | Matches `SVELTE5.md`; no extra state library                                                                                                                                                                              |
| Visualisation     | SVG rendered by Svelte for circuits and small state views; HTML Canvas 2D for the 16 x 16 grid and large amplitude bar charts; D3 scale and shape helpers only (no D3 DOM manipulation) | SVG for crisp, accessible, inspectable diagrams; Canvas where thousands of bars must animate at 60 fps                                                                                                                    |
| Bloch sphere      | SVG orthographic projection with drag interaction; no WebGL dependency                                                                                                                  | Keeps the restrained visual register and avoids a 600 KB 3D library; a WebGL version is on the backlog if ever wanted                                                                                                     |
| Maths typesetting | KaTeX at build time, emitting MathML only (`src/lib/quantum/build/maths.ts`)                                                                                                            | The prerendered HTML contains the formulas; browsers render MathML natively and screen readers read it, so no maths fonts or stylesheet ship. Decided in phase 3 over KaTeX's HTML output, which needs its fonts and CSS. |
| Content           | mdsvex (Markdown in Svelte) files per module, with a small set of custom components                                                                                                     | Writers edit prose and embed interactives without touching TypeScript; compiles to prerenderable Svelte components. If the site later prefers its typed-static pattern, the prose converts mechanically                   |
| Worker bridge     | Comlink, with the worker created inside `onMount` so server rendering never touches it                                                                                                  | Typed RPC to the simulation worker; prerender-safe                                                                                                                                                                        |
| Testing           | Vitest (unit), Playwright (end-to-end and visual regression), axe-core (accessibility)                                                                                                  | The site has no test runner; the simulator keeps its own suites in its own repository                                                                                                                                     |
| Lint and format   | ESLint with `eslint-plugin-svelte`, Prettier with the Svelte plugin, `svelte-check`; the site's conventions (tabs, single quotes, no trailing commas, 100-character lines)              | A future move into the site repository produces a clean diff                                                                                                                                                              |
| Analytics         | None in the simulator                                                                                                                                                                   | The site decides analytics sitewide; the simulator collects nothing                                                                                                                                                       |

No backend and no database. The local build is a folder of static files. Routing is ordinary SvelteKit file-based routing, prerendered, with no trailing slash, as on the site.

### 5.2 Source layout

The layout follows SvelteKit conventions and keeps everything transplantable under a single `$lib/quantum` namespace, so a future move into the site repository is a copy of one folder plus a handful of route files.

```
quantum-threat-explorer/
  src/
    lib/quantum/
      core/                      Pure TypeScript simulation engine. No DOM, no Svelte.
        state-vector.ts          StateVector class: Float64Array re/im, n qubits
        gates.ts                 H, X, Z, S, T, phase, controlled-phase, SWAP, CNOT kernels
        permutation.ts           Controlled permutation (modular multiply) kernel
        qft.ts                   QFT and inverse QFT as gate sequences
        measure.ts               Marginal distributions, seedable sampling, collapse
        circuit.ts               Circuit = ordered GateOps; executor with per-gate snapshots
        complex.ts               Small helpers (hue from phase, magnitude)
      algorithms/
        number-theory.ts         gcd, extended Euclid, modular inverse, modpow, continued fractions
        rsa-toy.ts               Key generation, encrypt, decrypt for small p, q
        shor.ts                  Builds the order-finding circuit for (N, a, t, m); post-processing
        grover.ts                Builds oracle + diffusion circuit for a predicate; optimal iterations
        toy-cipher.ts            4-bit block cipher used by the Grover oracle
      worker/
        sim.worker.ts            Comlink-exposed API: run, step, snapshot, measure, batch-run
        protocol.ts              Message types shared with the UI
        engine.ts                The engine's message-friendly API, used in the worker and on the server
        session.svelte.ts        ShorSession: runes wrapper; main-thread first frame, then hands over to the worker
      viz/                       Reusable visual components (Svelte 5)
        AmplitudeBars.svelte     Bars with phase hue, Canvas-backed above ~64 states
        StateGrid.svelte         16 x 16 (or r x c) joint-register grid
        CircuitDiagram.svelte    SVG circuit with playhead
        Histogram.svelte         Measurement histogram with accumulating runs
        BlochSphere.svelte       SVG orthographic sphere with drag
        PhaseWheel.svelte        Legend
        ContinuedFractionLadder.svelte
        GroverRotation.svelte    2D rotation view
        MemoryMountain.svelte    Log-scale scaling chart
      lesson/                    Lesson-shell components: Module, Stage, Maths, BoardSummary,
                                 SelfCheck, Cite, Interactive
      content/                   Glossary, citations.json (with "last reviewed" dates), quiz bank,
                                 estimates.json (resource estimates with review dates)
      tokens.css                 Design tokens copied from the site, scoped to the .qte root element
      modules.ts                 The eight modules and the explorer's path
    lib/components/SeoHead.svelte  Local stand-in for the site's component (not ported)
    routes/
      +layout.svelte, +page.ts, +error.svelte, site-standin.css
                                 Local stand-ins for the site's shell; / redirects (not ported)
      labs/quantum-threat-explorer/
        +layout.svelte           The explorer's shell: .qte root, progress rail (ported)
        +page.svelte             Landing page: full journey and executive path (ported)
        [module]/                One route per module; prose in lessons/*.svx via mdsvex (ported)
        lab/                     Lab mode: every simulator control without narration (ported)
      dev/gallery/               Component gallery (local only)
    lessons/
      00-why.svx 01-rsa.svx 02-toy-key.svx 03-qubit.svx 04-circuits.svx
      05-shor.svx 06-grover.svx 07-scale.svx
  tests/
    core/                        Unit tests against the specification's numbers
    algorithms/
    e2e/                         Playwright journeys
  static/
  docs/                          This document, implementation plan, architecture decision records
```

The `core` and `algorithms` folders have no dependency on anything in `viz`, the routes, or the DOM. They are the only parts of the system where correctness is mathematically checkable, and they are tested exhaustively. The `lib/quantum` folder as a whole has no dependency on the standalone shell in `routes/+layout.svelte`, which exists only so the simulator can be developed and reviewed on its own.

### 5.3 Simulation engine design

**State representation.** A `StateVector` holds `re: Float64Array` and `im: Float64Array` of length 2^n (structure of arrays, which is faster in JavaScript engines than an array of complex objects and reduces garbage collection). Indexing follows the specification: little-endian, qubit k has weight 2^k, the counting register occupies the low t bits, the target register the next m bits.

**Gate kernels.** Implemented exactly as the specification describes, operating in place or into a reused scratch buffer:

- Single-qubit unitary on qubit k: iterate over indices with bit k clear, pair each with the index with bit k set, apply the 2 x 2 matrix. Hadamard and X are specialised for speed.
- Controlled-phase: multiply amplitudes where both control and target bits are set by e^(iθ).
- SWAP: exchange amplitudes between index pairs that differ in exactly the two bits.
- Controlled modular multiply: a controlled permutation of the target sub-register. Precompute `perm[y] = (a·y) mod N` for y < N coprime to N, identity otherwise; copy amplitudes into the scratch buffer under the permuted index for all indices with the control bit set. Unitarity is guaranteed because the map is a bijection on the sub-register.
- Oracle (Grover): phase flip (multiply by −1) on indices satisfying a predicate; the predicate is evaluated classically once and cached as a bitmask.
- Diffusion (Grover): available both as the gate form H⊗n · (2|0⟩⟨0| − I) · H⊗n, used for the circuit diagram, and as reflection about the mean amplitude in a single pass, used for speed at larger n.

**Circuits and snapshots.** A `Circuit` is an ordered array of `GateOp` records (type, targets, controls, parameters, label, stage tag). The executor runs the ops and, when asked, stores a copy of the state after each op. For 8 qubits that is 256 amplitudes x 16 bytes x about 20 gates, which is trivial. For the 15-qubit N = 21 preset, snapshots are stored per _stage_ rather than per gate to stay under a few megabytes. The stage tag is what the narrative uses to label the playhead.

**Measurement.** Marginal distribution over a sub-register by summing |amp|² into 2^t bins. Sampling uses a seedable PRNG (xoshiro128**), so lesson defaults are reproducible while "Measure again" uses a fresh seed. Collapse (project and renormalise) is supported for the gate playground.

**Performance envelope.** Target: any circuit up to 16 qubits renders a full step-through at interactive speed on a 2020 laptop; up to 20 qubits (1 million amplitudes, 16 MB) runs without snapshots for the Grover module's larger key sizes; 24 qubits is permitted only in Lab mode behind an explicit opt-in and a memory check. All simulation runs in a Web Worker so the UI never freezes; long batch runs (the 100-run Shor statistics) report progress.

**Numerical validation.** Unit tests assert the specification's results to 1e-12: after the inverse QFT the counting-register distribution for N = 15, a = 7 is 0.25 at 0, 4, 8 and 12 and 0 elsewhere; the order table for all a coprime to 15; continued-fraction convergents for x/16; factor extraction; d = 3; decryption of 13 to 7. Further tests verify unitarity (norm preserved to 1e-12 after every gate), that each gate matches its dense-matrix definition on random 3-qubit states, and that the inverse QFT applied after the QFT returns the identity.

### 5.4 Visual layer design

- Every visual component takes plain data (a `Float64Array` of probabilities and phases, or a `CircuitView` model) through typed `$props()`, so it can be reused in Lab mode and in the mdsvex lessons.
- Components render a meaningful static frame on the server (the lesson's default state, computed at build time) and only start the worker and animations after mount. This honours the site's rule that real content never waits for hydration.
- Rendering budget: 16 ms per frame for animations; Canvas views redraw only on data change; SVG circuit diagrams are derived once per circuit with `$derived`.
- Animations between simulator snapshots interpolate amplitude magnitude and phase (shortest arc) over 300 to 600 ms, are skippable, and are disabled under `prefers-reduced-motion`.
- Colour follows the site's design system everywhere in the interface: navy, ink, paper, hairlines and the single gold-bronze accent for interactive states and labels. **One recorded exception:** the interior of phase-bearing charts uses a perceptually uniform cyclic colour map, because a complex phase is a point on a circle and a single accent hue cannot show it. This is data colour, confined to chart marks, never applied to interface chrome, buttons or text. Magnitude is encoded in height or lightness, never only in hue, so the views remain usable for colour-blind visitors. Charts that carry no phase (histograms, the memory mountain, gauges) use navy and gold-bronze only. Every chart carries a text alternative and a data-table toggle.
- Shapes, spacing, shadows and typography follow the site's named rules: near-square corners, the One Lift Rule (at most one shadow token per surface), Newsreader for headings, IBM Plex Mono for every number in a chart or table.

### 5.5 Content pipeline

- Module prose lives in mdsvex files with a small set of custom components (`<BoardSummary>`, `<Interactive>`, `<Maths>`, `<Callout kind="business">`, `<SelfCheck>`, `<Cite id>`). Each module opens with `<BoardSummary>`, rendered under the functional label "What this means for the board".
- Prose is written to the site's editorial guide: board-paper register in the plain-English layer (implication first, short declarative sentences, jargon glossed on first use), practitioner register in the maths layer, British English throughout. No decorative labels above headings.
- Citations are kept in `content/citations.json` with title, URL, access date and a "claim" field; the Works Cited list in the specification seeds this file. A build step fails if a `<Cite>` references an unknown id. Where a term already exists in the site's glossary, the simulator's glossary entry records the site slug so a future integration can link to it instead.
- A glossary (qubit, amplitude, interference, superposition, period, modulus, oracle, logical vs. physical qubit, PQC, crypto-agility) powers hover definitions.
- No `{@html}` anywhere in lesson rendering, matching the site's standing rule. Lesson authors write LaTeX between `\(` `\)` or `\[` `\]`; a build step turns it into static MathML before mdsvex and Svelte compile the file, so a LaTeX mistake fails the build.

### 5.6 Accessibility, privacy and compliance

- WCAG 2.2 AA target: keyboard operation of every control including the playhead and sliders; sensible focus order; ARIA live regions for measurement results; colour contrast; text alternatives for all charts.
- No cookies, no accounts, no personal data. Progress is stored in `localStorage` only, with a visible "clear my progress" control.
- No inline scripts, so the pages work under a strict content security policy; all assets self-hosted (fonts via `@fontsource`, the same packages the site uses, and KaTeX) so the pages work inside corporate networks that block CDNs.

### 5.7 Deployment and the path to Axiom-verity.com

**Sponsor decisions recorded 31 October 2026.**

- The phase colour-map exception (section 5.4) is accepted.
- A **standalone look and feel is acceptable**. The simulator need not reproduce the site's masthead or page chrome; the site's tokens remain the starting palette and type so that a later move under the site is a light touch, but the simulator may develop its own identity within them.
- **No sub-domain**, at least for now. The simulator is one of several future projects that will live on Axiom-verity.com, so its home is a path on the main domain, not `quantum.axiom-verity.com`. This could be revisited later.
- **Inside the site's chrome.** The explorer's pages keep the site's masthead, breadcrumb and footer; it is not a full-screen experience.
- **No hosted staging** ([ADR 003](adr/003-publish-by-porting.md)). This repository is the local build environment. The `axiomverity` repository is fully integrated with Render: a push to its `main` publishes to axiom-verity.com automatically.

**Now: built and reviewed locally, in this repository.** The simulator is developed and proven in `QC-simulator` as its own SvelteKit project and run locally with `npm run dev`, or as the production build with `npm run build` and `npm run preview`. GitHub Actions CI runs the type check, lint, unit, end-to-end and accessibility tests on every push, and deploys nothing.

**Later, when the sponsor decides to publish: port into the site repository.** The code is copied into `axiomverity` and merged to its `main`, and the site's existing Render pipeline publishes it. [PORTING.md](PORTING.md) is the full procedure. In outline: copy `src/lib/quantum` into the site's `$lib`; copy the explorer's routes to the same path, `/projects/quantum-threat-explorer` (PORTING.md section 2); add a `projects.ts` entry; add the module pages to `sitemap.xml`'s static list and `llms.txt`; render through the site's `SeoHead`. The pages prerender under the site's sitewide default and run on the existing Render Node service with no new environment variables, configuration or database use. A first merge can publish the explorer as a `draft` projects entry, reachable only by direct link, before a second merge lists it.

The routes in this repository will mirror the production path, so the local address matches the live one and the port is a copy rather than an edit. Rejected alternatives: a sub-domain (sponsor decision), an iframe embed (duplicates chrome, complicates accessibility, breaks the site's "no content behind hydration" rule), and separate Render staging (ADR 003).

**Labs policy classification.** Under the site's ratified Labs security policy the simulator is a **client-only** demo: it makes no network request after page load, holds no credentials and incurs no server cost. It therefore qualifies for the policy's "ship freely and first" path and needs no member gating, rate limiting or spend cap. The design keeps it that way: no feature may add a server call.

**Known site constraint to respect.** The simulator must not rely on HTTP security headers for correctness. It does not.

---

## 6. Key design decisions and alternatives considered

| Decision                                                                                                                   | Alternatives                                            | Why this choice                                                                                                                                                                                                                                                              |
| -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Own simulation engine in TypeScript rather than an existing JavaScript quantum library (for example quantum-circuit, Q.js) | Reuse a library                                         | The specification's kernels are small and precisely defined; owning them lets every visual map directly to a documented operation, keeps the bundle small, and avoids licensing and abandonment risk.                                                                        |
| Faithful reproduction of the specification's N = 15, a = 7, t = 4 circuit as the primary narrative                         | Generalised Shor with t = 2m from the start             | Exact 0.25 peaks make the interference story unmissable. The general case is offered as the N = 21 preset so the simplification is disclosed, not hidden.                                                                                                                    |
| Controlled modular multiply as a permutation kernel, not a decomposed Toffoli circuit                                      | Full reversible arithmetic circuit                      | Decomposition adds hundreds of gates and teaches nothing to this audience; the maths layer and module 7 explain that real hardware must decompose it and that this is a major cost.                                                                                          |
| Grover oracle marks states by classical evaluation of a toy cipher                                                         | Reversible cipher circuit                               | Same reason; the "checker" framing is honest and standard for simulators, and the toy cipher gives the oracle a tangible meaning.                                                                                                                                            |
| SvelteKit with Svelte 5, developed standalone, no backend                                                                  | React and Vite (the v0.1 proposal), Next.js, Astro      | Axiom-verity.com is SvelteKit with Svelte 5 runes on Render. Sharing the framework means a future publication is a route move rather than a second framework or an iframe. The simulation core is framework-free either way, so nothing mathematical depends on this choice. |
| Prerender-first components with a meaningful static frame                                                                  | Client-only rendering of interactives                   | The site never gates real content behind hydration; lesson prose and default chart states must be in the HTML.                                                                                                                                                               |
| Canvas for the big views, SVG for the rest, no WebGL                                                                       | All SVG, or WebGL for 3D                                | Thousands of animated bars need Canvas; circuits and small views benefit from SVG's accessibility and crispness; an SVG Bloch sphere avoids a large dependency and suits the restrained visual register.                                                                     |
| Site design tokens from day one; light mode only; one recorded data-colour exception for phase                             | Own palette, dark theme                                 | The site's design system is ratified and light-only; adopting it now removes a re-skin later. Phase needs a cyclic colour map, which is recorded as a chart-interior exception rather than a new interface accent.                                                           |
| Honest failure handling in Shor runs                                                                                       | The specification script's fallback to a resonant state | Probabilistic failure is a learning outcome (LO6).                                                                                                                                                                                                                           |
| No sign-in, no personal data                                                                                               | Accounts for progress tracking                          | The audience's institutions have strict rules; frictionless access matters more than tracking.                                                                                                                                                                               |

---

## 7. Risks and open questions

| Risk or question                                                                         | Mitigation or decision needed                                                                                                                                                                                               |
| ---------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hosting and brand were unknown in v0.1                                                   | Resolved by the repository review (section 1.2): Render, SvelteKit with sitewide prerendering, a ratified light-only design system. Tokens are copied, not linked, so this repository never depends on the site repository. |
| Svelte major-version drift between the two repositories by the time of publication       | Pin the same Svelte, SvelteKit and Vite major versions as the site at project start; re-check at the port rehearsal                                                                                                         |
| The phase colour map could read as a breach of the single-accent rule                    | Resolved: the sponsor accepted the chart-interior exception on 31 October 2026 (section 5.7)                                                                                                                                |
| mdsvex is a dependency the site does not have                                            | Lessons are written so prose and components separate cleanly; the port rehearsal records the conversion effort of one module to the site's typed-static pattern                                                             |
| Mathematical or factual errors in content would damage credibility with the CISO persona | Subject-matter review gate before launch; unit tests pin the maths; citations carry review dates                                                                                                                            |
| Published quantum resource estimates change quickly                                      | Keep estimates in one data file with "last reviewed" dates and ranges; schedule a quarterly review                                                                                                                          |
| Performance on low-end devices and locked-down corporate laptops                         | Worker-based simulation, no WebGL dependency, capability checks, CI run on a throttled Playwright profile                                                                                                                   |
| Scope creep toward a general quantum IDE                                                 | Lab mode is explicitly limited to the gate set in section 5.3; new gates require a design review                                                                                                                            |
| The toy cipher could be mistaken for a real cipher                                       | Persistent labelling; the cipher is named "Toy-4" throughout the UI                                                                                                                                                         |

---

## 8. Success criteria for version 1.0

1. A visitor on a mid-range laptop can complete the executive path (modules 0, 5, 7) in under 15 minutes with no page freezes.
2. The Shor module reproduces every numeric result in the specification, verified by automated tests.
3. The Grover module demonstrates the square-root iteration count for key sizes 4 to 12 bits and the "effective bits" conclusion.
4. An accessibility audit passes WCAG 2.2 AA with no critical issues.
5. Two subject-matter reviewers (one cryptographer, one quantum computing practitioner) sign off the content.
6. Three members of the target audience complete a moderated walkthrough and can state LO1, LO4, LO7 and LO9 in their own words afterwards.
7. A port rehearsal confirms the simulator can be moved into the Axiom-verity.com repository as a client-only Labs entry without design-system exceptions beyond the recorded phase colour map, without any server call, and without any change to the site's data layer. The rehearsal runs in a throwaway local clone; the real move is a separate decision for the sponsor.
