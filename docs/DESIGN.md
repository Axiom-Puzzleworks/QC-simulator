# Quantum Threat Explorer — Initial Design Document

**Project:** Browser-based quantum computer simulator and learning aid for Axiom-verity.com
**Audience for this document:** project sponsor, content reviewers, implementing engineers
**Status:** Initial design proposal, v0.1 (31 October 2026)
**Companion document:** [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md)

---

## 1. Purpose and framing

Senior leaders in retail financial services are being asked to sign off on post-quantum cryptography (PQC) migration budgets, to answer regulator questions about "harvest now, decrypt later" exposure, and to judge vendor claims about quantum risk. Most have never seen what a quantum computer actually *does* to a key. Slide decks describe it; nothing lets them watch it.

This project builds **Quantum Threat Explorer**, a visually rich, interactive web application that runs a real (classically simulated) quantum computer in the visitor's browser and uses it to:

1. **Factor a miniature RSA key** with Shor's algorithm, recovering the private key and decrypting a message, step by step.
2. **Halve the effective strength of a symmetric key** with Grover's algorithm, searching for a toy cipher key in roughly the square root of the classical effort.
3. **Explain the scaling wall**: why the same simulator cannot touch RSA-2048, and why a fault-tolerant quantum computer could.

The source specification in this folder ("Software Design Specification: Classical State-Vector Simulation of Shor's Cryptanalytic Algorithm for RSA-15 Factorization") defines the mathematical core: an 8-qubit state-vector simulator, a 4-qubit counting register and 4-qubit target register, modular exponentiation by controlled permutations, an inverse Quantum Fourier Transform (QFT), measurement, continued fractions, and RSA key reconstruction for N = 15, e = 3, d = 3, message 7, ciphertext 13. This design adopts that core faithfully and wraps it in a TypeScript simulation engine, a layered learning narrative, and an interactive visual layer.

### 1.1 What this is not

- Not a general-purpose quantum SDK. The gate set and register layout are the minimum needed to teach the two algorithms clearly.
- Not a benchmark of real hardware. Everything runs noise-free on the visitor's CPU. The application says so repeatedly, because the difference between "we simulated 8 qubits" and "someone built 4,000 logical qubits" is itself a key learning outcome.
- Not investment or procurement advice. The implications module presents public consensus (NIST PQC standards, regulator guidance, published resource estimates) with sources and dates.

---

## 2. Audience and learning outcomes

### 2.1 Primary persona

**"Priya", Chief Operating Officer, retail bank.** Numerate, comfortable with percentages and risk registers, no physics or number theory since school. Has 20 minutes on a laptop, possibly 5 minutes on a phone before a board meeting. Wants to leave able to explain to the board, in their own words, what a quantum computer does differently and why RSA is exposed but AES is less so.

### 2.2 Secondary personas

- **Security architect / CISO team member** who wants to verify that the demonstration is mathematically honest and to see the circuit and amplitudes.
- **Graduate / early-career technologist** using the site as a first encounter with quantum computing.

Every screen therefore has two layers: a **plain-English layer** (always visible) and a **"Show me the maths" layer** (collapsed by default). Nothing in the plain-English layer depends on reading the maths layer.

### 2.3 Learning outcomes

After completing the journey a visitor should be able to:

| # | Outcome | Theme | Assessed by |
|---|---------|-------|-------------|
| LO1 | Explain, in one sentence, what RSA relies on (multiplying two primes is easy, un-multiplying is hard) and name where their organisation uses it (TLS, card schemes, digital signatures, HSM key wrapping). | RSA | Self-check quiz, module 1 |
| LO2 | Encrypt and decrypt a number with a toy RSA key by hand, with the tool checking each step. | RSA | Interactive exercise, module 2 |
| LO3 | Describe a qubit as something that holds a weighted mix of 0 and 1 until measured, and state that measurement is random with probabilities set by those weights. | Quantum | Qubit playground, module 3 |
| LO4 | Explain that a quantum computer's power comes from *interference* (making wrong answers cancel and right answers reinforce), not from "trying all answers at once". | Quantum | Interference demo, module 3; Shor module 5 |
| LO5 | Narrate the five stages of Shor's algorithm (superposition, modular exponentiation, inverse QFT, measurement, continued fractions) at the level of "what each stage achieves". | Shor | Step-through, module 5 |
| LO6 | State that Shor's algorithm is probabilistic and sometimes fails, and that failure is cheap to retry. | Shor | Repeated-run statistics, module 5 |
| LO7 | Explain why Grover's algorithm halves the effective bit-strength of a symmetric key and why AES-256 is therefore considered safe while AES-128 is marginal. | Grover | Iteration explorer, module 6 |
| LO8 | Articulate why the browser simulator cannot scale (exponential memory) and why a real quantum computer is not bound by that, and relate this to published qubit-count estimates for RSA-2048. | Scale | Scale wall, module 7 |
| LO9 | Name the three board-level actions: cryptographic inventory, crypto-agility, migration to NIST PQC standards (ML-KEM, ML-DSA), prioritised by data longevity. | Implications | Executive summary, module 7 |

LO3 to LO6 and LO8 are the core "understand a quantum computer" outcomes. LO1, LO2 and LO9 cover the RSA and business context the sponsor asked for.

---

## 3. Experience design

### 3.1 Structure: a guided journey with free exploration

The site is a single-page application with eight modules (0 to 7) in a fixed narrative order, plus a persistent **Lab** mode that exposes every simulator control without narration. A progress rail on the left (top on mobile) shows modules and estimated minutes. Each module ends with a one-question self-check and a "What this means for you" card.

| Module | Title | Time | Core visual | Learning outcomes |
|--------|-------|------|-------------|-------------------|
| 0 | Why you are here | 2 min | Animated timeline: harvest-now-decrypt-later; data-lifetime vs. quantum-arrival bands | LO9 (preview) |
| 1 | Locks made of numbers (RSA) | 4 min | "Prime multiplication machine": drag two primes together, watch the modulus form; the reverse direction is a locked door | LO1 |
| 2 | Your own tiny RSA key | 4 min | Live key panel for N = 15, e = 3, d = 3; encrypt 7 to 13 and back on an animated clock-arithmetic dial | LO2 |
| 3 | Meet the qubit | 5 min | Bloch sphere, coin-flip vs. qubit comparison, interference see-saw, two-qubit entanglement | LO3, LO4 |
| 4 | Building circuits | 3 min | Drag-and-drop gate playground on 1 to 4 qubits with live state-vector bars | LO3, LO4 |
| 5 | Breaking the key: Shor's algorithm | 8 min | The full 8-qubit state vector as a 16 x 16 amplitude grid, circuit playhead, measurement histogram, continued-fractions ladder, factor reveal, private-key reconstruction and decryption | LO5, LO6 |
| 6 | Shrinking the haystack: Grover's algorithm | 5 min | Amplitude bars across the key space, geometric rotation view, iteration slider, "effective bits" gauge | LO7 |
| 7 | The scale wall and what to do | 4 min | Logarithmic "memory mountain" from 8 qubits to RSA-2048; resource-estimate timeline; three-action board card | LO8, LO9 |

Total guided time is about 35 minutes. Module 0 plus modules 5 and 7 form a 15-minute **executive path** offered on the landing page.

### 3.2 Visual language

- **Amplitude is bar height, phase is hue.** Every state-vector view uses the same encoding: bar height (or cell brightness) is |amplitude|², and colour hue around a fixed wheel is the complex phase. A legend wheel is always visible. This makes interference literally visible: two bars of opposite hue cancel.
- **Registers are rooms.** The counting register and target register are drawn as two labelled panels; the 256-element joint state is a 16 x 16 grid with counting value on one axis and target value on the other. Visitors see the "staircase" form during modular exponentiation and the "peaks" emerge after the inverse QFT.
- **Circuits are timelines.** A horizontal circuit diagram with a draggable playhead. Scrubbing the playhead re-renders the state at that gate (the simulator snapshots state after each gate for circuits of this size).
- **Measurement is a dice roll you can repeat.** A prominent "Measure" button, a histogram that accumulates over repeated runs, and a counter of successes and failures.
- **Scale is a mountain.** The final module uses a log-scale chart where the visitor's own laptop, a supercomputer, "all the atoms in the Earth" and "the observable universe" appear as horizon lines, and the state vectors for RSA-512 and RSA-2048 tower above them.
- Tone: calm, confident, no science-fiction clichés. Colour palette and typography follow Axiom-verity.com brand guidelines (to be supplied); dark and light themes are both supported.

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

| Concern | Choice | Reason |
|---------|--------|--------|
| Language | TypeScript 5.x, strict mode | Sponsor requirement; browser execution; strong typing for the numeric core |
| Build | Vite | Fast, static output, trivial deployment to any host |
| UI framework | React 18, function components and hooks | Large component ecosystem, easy for future contributors; the UI is view-only over a pure simulation core, so the framework is replaceable |
| State | Zustand (small store) for app and lesson state; simulation state lives in a Web Worker | Keeps React renders cheap and the simulator independent of the UI |
| Visualisation | SVG via React for circuits and small state views; HTML Canvas 2D for the 16 x 16 grid and large amplitude bar charts; D3 scales and shapes only (no D3 DOM manipulation) | SVG for crisp, accessible, inspectable diagrams; Canvas where thousands of bars must animate at 60 fps |
| Bloch sphere | Three.js in a lazily loaded chunk, with an SVG orthographic fallback | Only the qubit module needs 3D; the fallback keeps the site working without WebGL |
| Maths typesetting | KaTeX, rendered at build time where possible | Fast; the maths layer must not slow the plain-English layer |
| Content | MDX files per module | Writers edit prose and embed interactive components without touching TypeScript |
| Worker bridge | Comlink | Typed RPC to the simulation worker |
| Testing | Vitest (unit), Playwright (end-to-end and visual regression), axe-core (accessibility) | |
| Lint and format | ESLint, Prettier, typescript-eslint | |
| Analytics | Privacy-respecting, cookie-less page and module-completion counts (for example Plausible), configurable off | Audience includes regulated institutions; no personal data |

No backend. The build output is a folder of static files. Routing uses history routing with a 404 fallback to index.html, or hash routing if the Axiom-verity.com host cannot provide rewrites (to be confirmed in phase 0 of the implementation plan).

### 5.2 Source layout

```
quantum-threat-explorer/
  src/
    core/                 Pure TypeScript simulation engine. No DOM, no React.
      state-vector.ts     StateVector class: Float64Array re/im, n qubits
      gates.ts            H, X, Z, S, T, phase, controlled-phase, SWAP, CNOT kernels
      permutation.ts      Controlled permutation (modular multiply) kernel
      qft.ts              QFT and inverse QFT as gate sequences
      measure.ts          Marginal distributions, seedable sampling, collapse
      circuit.ts          Circuit = ordered GateOps; executor with per-gate snapshots
      complex.ts          Small helpers (hue from phase, magnitude)
    algorithms/
      number-theory.ts    gcd, extended Euclid, modular inverse, modpow, continued fractions
      rsa-toy.ts          Key generation, encrypt, decrypt for small p, q
      shor.ts             Builds the order-finding circuit for (N, a, t, m); post-processing
      grover.ts           Builds oracle + diffusion circuit for a predicate; optimal iterations
      toy-cipher.ts       4-bit block cipher used by the Grover oracle
    worker/
      sim.worker.ts       Comlink-exposed API: run, step, snapshot, measure, batch-run
      protocol.ts         Message types shared with the UI
    viz/                  Reusable visual components (React)
      AmplitudeBars.tsx   Bars with phase hue, Canvas-backed above ~64 states
      StateGrid.tsx       16 x 16 (or r x c) joint-register grid
      CircuitDiagram.tsx  SVG circuit with playhead
      Histogram.tsx       Measurement histogram with accumulating runs
      BlochSphere.tsx     Three.js with SVG fallback
      PhaseWheel.tsx      Legend
      ContinuedFractionLadder.tsx
      GroverRotation.tsx  2D rotation view
      MemoryMountain.tsx  Log-scale scaling chart
    lessons/              One folder per module: MDX content and module-specific components
      00-why/ 01-rsa/ 02-toy-key/ 03-qubit/ 04-circuits/ 05-shor/ 06-grover/ 07-scale/
    app/                  Shell, routing, progress rail, theme, Lab mode
    content/              Glossary, citations.json (with "last reviewed" dates), quiz bank
  tests/
    core/                 Unit tests against the specification's numbers
    algorithms/
    e2e/                  Playwright journeys
  public/
  docs/                   This document, implementation plan, architecture decision records
```

The `core` and `algorithms` folders have no dependency on anything in `viz`, `app` or the DOM. They are the only parts of the system where correctness is mathematically checkable, and they are tested exhaustively.

### 5.3 Simulation engine design

**State representation.** A `StateVector` holds `re: Float64Array` and `im: Float64Array` of length 2^n (structure of arrays, which is faster in JavaScript engines than an array of complex objects and reduces garbage collection). Indexing follows the specification: little-endian, qubit k has weight 2^k, the counting register occupies the low t bits, the target register the next m bits.

**Gate kernels.** Implemented exactly as the specification describes, operating in place or into a reused scratch buffer:

- Single-qubit unitary on qubit k: iterate over indices with bit k clear, pair each with the index with bit k set, apply the 2 x 2 matrix. Hadamard and X are specialised for speed.
- Controlled-phase: multiply amplitudes where both control and target bits are set by e^(iθ).
- SWAP: exchange amplitudes between index pairs that differ in exactly the two bits.
- Controlled modular multiply: a controlled permutation of the target sub-register. Precompute `perm[y] = (a·y) mod N` for y < N coprime to N, identity otherwise; copy amplitudes into the scratch buffer under the permuted index for all indices with the control bit set. Unitarity is guaranteed because the map is a bijection on the sub-register.
- Oracle (Grover): phase flip (multiply by −1) on indices satisfying a predicate; the predicate is evaluated classically once and cached as a bitmask.
- Diffusion (Grover): available both as the gate form H⊗n · (2|0⟩⟨0| − I) · H⊗n, used for the circuit diagram, and as reflection about the mean amplitude in a single pass, used for speed at larger n.

**Circuits and snapshots.** A `Circuit` is an ordered array of `GateOp` records (type, targets, controls, parameters, label, stage tag). The executor runs the ops and, when asked, stores a copy of the state after each op. For 8 qubits that is 256 amplitudes x 16 bytes x about 20 gates, which is trivial. For the 15-qubit N = 21 preset, snapshots are stored per *stage* rather than per gate to stay under a few megabytes. The stage tag is what the narrative uses to label the playhead.

**Measurement.** Marginal distribution over a sub-register by summing |amp|² into 2^t bins. Sampling uses a seedable PRNG (xoshiro128**), so lesson defaults are reproducible while "Measure again" uses a fresh seed. Collapse (project and renormalise) is supported for the gate playground.

**Performance envelope.** Target: any circuit up to 16 qubits renders a full step-through at interactive speed on a 2020 laptop; up to 20 qubits (1 million amplitudes, 16 MB) runs without snapshots for the Grover module's larger key sizes; 24 qubits is permitted only in Lab mode behind an explicit opt-in and a memory check. All simulation runs in a Web Worker so the UI never freezes; long batch runs (the 100-run Shor statistics) report progress.

**Numerical validation.** Unit tests assert the specification's results to 1e-12: after the inverse QFT the counting-register distribution for N = 15, a = 7 is 0.25 at 0, 4, 8 and 12 and 0 elsewhere; the order table for all a coprime to 15; continued-fraction convergents for x/16; factor extraction; d = 3; decryption of 13 to 7. Further tests verify unitarity (norm preserved to 1e-12 after every gate), that each gate matches its dense-matrix definition on random 3-qubit states, and that the inverse QFT applied after the QFT returns the identity.

### 5.4 Visual layer design

- Every visual component takes plain data (a `Float64Array` of probabilities and phases, or a `CircuitView` model) so it can be reused in Lab mode and in MDX lessons.
- Rendering budget: 16 ms per frame for animations; Canvas views redraw only on data change; SVG circuit diagrams are memoised per circuit.
- Animations between simulator snapshots interpolate amplitude magnitude and phase (shortest arc) over 300 to 600 ms, are skippable, and are disabled under `prefers-reduced-motion`.
- Colour: phase hue uses a perceptually uniform cyclic colour map so that equal phase differences look equally different; magnitude is encoded in height or lightness, never only in hue, so the views remain usable for colour-blind visitors. Every chart carries a text alternative and a data-table toggle.

### 5.5 Content pipeline

- Module prose lives in MDX with a small set of custom components (`<Interactive>`, `<Maths>`, `<Callout kind="business">`, `<SelfCheck>`, `<Cite id>`).
- Citations are kept in `content/citations.json` with title, URL, access date and a "claim" field; the Works Cited list in the specification seeds this file. A build step fails if an MDX `<Cite>` references an unknown id.
- A glossary (qubit, amplitude, interference, superposition, period, modulus, oracle, logical vs. physical qubit, PQC, crypto-agility) powers hover definitions.

### 5.6 Accessibility, privacy and compliance

- WCAG 2.2 AA target: keyboard operation of every control including the playhead and sliders; sensible focus order; ARIA live regions for measurement results; colour contrast; text alternatives for all charts.
- No cookies, no accounts, no personal data. Progress is stored in `localStorage` only, with a visible "clear my progress" control.
- Content security policy with no inline scripts; all third-party assets self-hosted (fonts, KaTeX, Three.js) so the site works inside corporate networks that block CDNs.

### 5.7 Deployment

- `vite build` produces `dist/`. Output is deployed to Axiom-verity.com under a path to be agreed (proposal: `axiom-verity.com/quantum`), with Vite's `base` configured accordingly.
- The hosting mechanism depends on how Axiom-verity.com is served today (static host, CMS, reverse proxy). Phase 0 of the implementation plan confirms this and sets up a staging URL.
- CI builds on every pull request, runs unit, end-to-end and accessibility tests, and publishes a preview. Production deploys are from tagged releases.

---

## 6. Key design decisions and alternatives considered

| Decision | Alternatives | Why this choice |
|----------|-------------|-----------------|
| Own simulation engine in TypeScript rather than an existing JavaScript quantum library (for example quantum-circuit, Q.js) | Reuse a library | The specification's kernels are small and precisely defined; owning them lets every visual map directly to a documented operation, keeps the bundle small, and avoids licensing and abandonment risk. |
| Faithful reproduction of the specification's N = 15, a = 7, t = 4 circuit as the primary narrative | Generalised Shor with t = 2m from the start | Exact 0.25 peaks make the interference story unmissable. The general case is offered as the N = 21 preset so the simplification is disclosed, not hidden. |
| Controlled modular multiply as a permutation kernel, not a decomposed Toffoli circuit | Full reversible arithmetic circuit | Decomposition adds hundreds of gates and teaches nothing to this audience; the maths layer and module 7 explain that real hardware must decompose it and that this is a major cost. |
| Grover oracle marks states by classical evaluation of a toy cipher | Reversible cipher circuit | Same reason; the "checker" framing is honest and standard for simulators, and the toy cipher gives the oracle a tangible meaning. |
| React and Vite single-page app, no backend | Next.js, Astro, Svelte | Static output and zero server dependency simplify hosting on an existing domain; React's ecosystem suits the number of reusable visuals. Astro was a close second for content-heavy sites and could still host the shell if Axiom-verity.com already uses it. |
| Canvas for the big views, SVG for the rest | All SVG, or WebGL everywhere | Thousands of animated bars need Canvas; circuits and small views benefit from SVG's accessibility and crispness; WebGL is confined to the optional Bloch sphere. |
| Honest failure handling in Shor runs | The specification script's fallback to a resonant state | Probabilistic failure is a learning outcome (LO6). |
| No sign-in, no personal data | Accounts for progress tracking | The audience's institutions have strict rules; frictionless access matters more than tracking. |

---

## 7. Risks and open questions

| Risk or question | Mitigation or decision needed |
|------------------|-------------------------------|
| Hosting constraints on Axiom-verity.com (path, rewrites, CSP, CMS) are unknown | Phase 0 discovery; the design supports hash routing and sub-path deployment as fallbacks |
| Brand guidelines not yet supplied | Build with design tokens; swap palette and type once supplied |
| Mathematical or factual errors in content would damage credibility with the CISO persona | Subject-matter review gate before launch; unit tests pin the maths; citations carry review dates |
| Published quantum resource estimates change quickly | Keep estimates in one data file with "last reviewed" dates and ranges; schedule a quarterly review |
| Performance on low-end devices and locked-down corporate laptops | Worker-based simulation, no WebGL dependency, capability checks, CI run on a throttled Playwright profile |
| Scope creep toward a general quantum IDE | Lab mode is explicitly limited to the gate set in section 5.3; new gates require a design review |
| The toy cipher could be mistaken for a real cipher | Persistent labelling; the cipher is named "Toy-4" throughout the UI |

---

## 8. Success criteria for version 1.0

1. A visitor on a mid-range laptop can complete the executive path (modules 0, 5, 7) in under 15 minutes with no page freezes.
2. The Shor module reproduces every numeric result in the specification, verified by automated tests.
3. The Grover module demonstrates the square-root iteration count for key sizes 4 to 12 bits and the "effective bits" conclusion.
4. An accessibility audit passes WCAG 2.2 AA with no critical issues.
5. Two subject-matter reviewers (one cryptographer, one quantum computing practitioner) sign off the content.
6. Three members of the target audience complete a moderated walkthrough and can state LO1, LO4, LO7 and LO9 in their own words afterwards.
