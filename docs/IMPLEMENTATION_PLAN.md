# Quantum Threat Explorer — Implementation Plan

**Companion to:** [DESIGN.md](DESIGN.md)
**Status:** v0.1 (31 October 2026)
**Planning assumptions:** one full-time TypeScript developer with AI pair-programming support, one part-time content author (about two days a week), subject-matter reviewers available for two review windows. Durations are in working weeks and should be re-baselined after phase 1.

---

## 1. Delivery approach

- **Core first, then visuals, then narrative.** The simulation engine is the part that can be proven correct against the specification; it is built and tested before any pixel is drawn. Visual components are then built against real simulator output, and lesson prose is written last against working interactives.
- **Vertical slice early.** By the end of phase 3 the Shor module works end to end, ugly but true. Everything after that is widening and polishing. The sponsor sees the centrepiece at week 7, not week 16.
- **Trunk-based development.** Short-lived feature branches merged to `main` through pull requests with green CI. Every merge deploys to a staging URL. Production deploys are tagged releases.
- **Definition of done** for every ticket: typed, linted, unit-tested where it touches `core` or `algorithms`, accessible by keyboard, works in the three target browsers, documented in the relevant architecture decision record (ADR) or MDX file where it changes behaviour.

---

## 2. Phases, milestones and deliverables

### Phase 0 — Foundations (week 1)

**Goal:** an empty but deployable application with CI, so every later phase ships to a URL.

Tasks:

1. Confirm hosting for Axiom-verity.com: how the domain is served, whether a sub-path (`/quantum`) or sub-domain is preferred, whether rewrites to `index.html` are possible, what CSP headers are in place. Record the answer in `docs/adr/001-hosting.md`.
2. Scaffold the repository: Vite + React + TypeScript (strict), ESLint, Prettier, Vitest, Playwright, axe-core, Husky pre-commit hooks.
3. Set up CI (GitHub Actions or equivalent): install, type-check, lint, unit tests, build, Playwright smoke test, upload `dist/` as an artifact, deploy to staging on `main`.
4. Create the design-token file (colours, type scale, spacing, motion durations) with placeholder values pending brand guidelines.
5. Write `README.md` (how to run, test, deploy) and `docs/adr/000-template.md`.
6. Seed `content/citations.json` from the specification's Works Cited list.

**Milestone M0:** staging URL serves a "hello" page; CI is green on a trivial pull request.

### Phase 1 — Simulation core (weeks 2 to 3)

**Goal:** a pure-TypeScript state-vector engine that reproduces every number in the specification.

Tasks:

1. `core/state-vector.ts`: `StateVector` with `re`/`im` Float64Arrays, `clone()`, `norm()`, `probabilities()`, `phases()`, index helpers for sub-registers.
2. `core/gates.ts`: H, X, Y, Z, S, T, generic single-qubit unitary, controlled-phase, CNOT, SWAP, all as in-place kernels following the specification's index-pairing rule.
3. `core/permutation.ts`: controlled permutation of a sub-register from a lookup table; modular-multiply table builder.
4. `core/qft.ts`: QFT and inverse QFT as `GateOp` sequences (swap network, controlled-phase cascade, Hadamards) matching the specification's ordering and negative angles for the inverse.
5. `core/measure.ts`: marginal distribution over a sub-register, xoshiro128** seedable sampler, projective collapse.
6. `core/circuit.ts`: `GateOp` and `Circuit` types with stage tags; executor with optional per-op or per-stage snapshots.
7. `algorithms/number-theory.ts`: gcd, extended Euclid, modular inverse, modpow, continued fraction expansion, convergents, `limitDenominator`.
8. `algorithms/rsa-toy.ts`: key generation from (p, q, e), encrypt, decrypt, validity checks.
9. `algorithms/shor.ts`: `buildOrderFindingCircuit(N, a, t, m)`, `postProcess(x, t, N, a)` returning a structured result (phase, convergents, candidate r, multiple checks, parity, trivial-factor check, p, q, derived d, decrypted message, failure reason).
10. Test suite:
    - Every gate against its dense matrix on random 3-qubit states.
    - Norm preserved to 1e-12 after each gate.
    - QFT then inverse QFT is the identity.
    - Specification results for N = 15, a = 7, t = 4: distribution exactly 0.25 at 0, 4, 8, 12; staircase pattern after modular exponentiation; order table for all a coprime to 15; post-processing outcomes for x = 0, 4, 8, 12; d = 3; decryption of 13 to 7.
    - N = 21 with t = 10 recovers a factor in the majority of seeded runs.
    - Performance test: 16-qubit Hadamard layer plus 50 controlled-phase gates completes under 100 ms in Node on CI hardware.
11. A command-line script (`npm run shor -- --N 15 --a 7`) that prints the same report as the specification's Python script, for side-by-side verification.

**Milestone M1:** the CLI prints a report matching the specification's reference output; test coverage of `core` and `algorithms` is at or above 95 percent.

### Phase 2 — Worker bridge and visual primitives (weeks 4 to 5)

**Goal:** the engine runs off the main thread and the five core visual components exist, driven by real data.

Tasks:

1. `worker/sim.worker.ts` with Comlink: `loadCircuit`, `runTo(opIndex)`, `getSnapshot(opIndex)`, `measure(register, seed)`, `batchRun(n, onProgress)`. Transferable `Float64Array` buffers to avoid copies.
2. React hook `useSimulation(circuit)` exposing current op index, snapshot, probabilities, phases, and controls.
3. `viz/PhaseWheel.tsx` legend and the shared `phaseToColour` function with the cyclic colour map; contrast-checked against both themes.
4. `viz/AmplitudeBars.tsx`: SVG up to 64 states, Canvas above; animated transitions; text alternative and data-table toggle.
5. `viz/StateGrid.tsx`: joint-register grid (rows = target value, columns = counting value), Canvas-backed, hover tooltip with amplitude, probability and phase.
6. `viz/CircuitDiagram.tsx`: SVG circuit from a `Circuit`, grouped by stage tags, draggable and keyboard-operable playhead, greyed "identity" ops.
7. `viz/Histogram.tsx`: measurement histogram with expected distribution overlay and accumulating tally.
8. Storybook (or a lightweight `/dev/gallery` route) showing each component with fixtures from the N = 15 run.
9. Visual regression baselines in Playwright for each component.

**Milestone M2:** gallery route shows the N = 15 circuit scrubbing from setup to the four-peak distribution, at 60 fps, with the worker doing the work.

### Phase 3 — Shor module vertical slice (weeks 6 to 7)

**Goal:** module 5 works end to end in the narrative shell, with provisional prose.

Tasks:

1. App shell: routing, progress rail, module page template, theme toggle, "Simulated on your device" label, reduced-motion handling.
2. MDX pipeline with the custom components (`<Interactive>`, `<Maths>`, `<Callout>`, `<SelfCheck>`, `<Cite>`), KaTeX rendering, and the citation-id build check.
3. Module 5 stage-by-stage flow (eight stages as described in the design), wiring `StateGrid`, `CircuitDiagram`, `Histogram`.
4. `viz/ContinuedFractionLadder.tsx` and the factor-extraction and key-reconstruction panels.
5. Honest failure path for x = 0 and for the a = 14 trivial-factor case, with retry.
6. "Change the base a" control and the live order table.
7. "Run it 100 times" batch with progress and success-rate readout under both acceptance rules.
8. N = 21 preset (t = 10, m = 5) with per-stage snapshots.
9. Playwright journey: open module 5, step through all stages, measure, reach decryption of 7.
10. Internal demo to the sponsor; capture feedback into the backlog.

**Milestone M3:** sponsor demo of the Shor module on staging. Go/no-go on the remaining scope and re-baseline of the schedule.

### Phase 4 — Qubit fundamentals and circuit playground (weeks 8 to 9)

**Goal:** modules 3 and 4.

Tasks:

1. `viz/BlochSphere.tsx`: Three.js implementation in a lazy chunk; SVG orthographic fallback; drag to set state; derived probability bars; measure-and-tally.
2. Interference demo component (two-path wave view with adjustable phase).
3. Two-qubit entanglement demo with correlated measurement.
4. Gate playground: palette, drag-and-drop onto 1 to 4 wires, live `AmplitudeBars`, undo/redo, reset, three checked tasks.
5. Module 3 and 4 MDX content with maths layers.
6. Playwright journeys and accessibility checks for both modules.

**Milestone M4:** modules 3 to 5 complete on staging.

### Phase 5 — Grover module (weeks 10 to 11)

**Goal:** module 6.

Tasks:

1. `algorithms/toy-cipher.ts`: Toy-4 block cipher (4-bit block, n-bit key for n = 4 to 12), with test vectors and a statement in the maths layer of exactly what it is.
2. `algorithms/grover.ts`: oracle from a predicate (bitmask cache), diffusion in gate form and mean-reflection form, optimal iteration count, circuit builder with stage tags per iteration.
3. `viz/GroverRotation.tsx`: 2D rotation view synchronised to the amplitude bars.
4. Iteration slider with overshoot, classical-tries and Grover-iterations readouts, "effective bits" gauge.
5. AES extrapolation panel with cited caveats (no cheap parallelisation; relative difficulty versus Shor on RSA-2048).
6. Module 6 MDX content; Playwright journey; performance check at n = 12 (4,096 amplitudes with per-iteration snapshots) and at n = 20 in Lab mode without snapshots.

**Milestone M5:** module 6 complete on staging.

### Phase 6 — RSA modules, scale wall and executive content (weeks 12 to 13)

**Goal:** modules 0, 1, 2 and 7; the executive path.

Tasks:

1. Module 1: prime multiplication machine; business tie-in card.
2. Module 2: toy key panel (p, q selection; N, φ, e, d; extended Euclid ladder), clock-arithmetic dial, hand-encrypt exercise with checking.
3. Module 0: harvest-now-decrypt-later timeline.
4. Module 7: `viz/MemoryMountain.tsx` from the specification's scaling table; "Try 24 qubits" gated experiment with memory check; real-hardware estimates panel from `content/estimates.json` with review dates; draggable data-lifetime band chart; three-action board card; final five-question self-check with shareable text summary.
5. Landing page with the full journey and the executive path.
6. Glossary and hover definitions.
7. Content author completes all MDX prose to first-draft quality.

**Milestone M6:** feature-complete on staging. Content freeze for review.

### Phase 7 — Review, hardening and launch (weeks 14 to 16)

**Goal:** a version 1.0 that meets the design document's success criteria.

Tasks:

1. Subject-matter review window 1 (cryptographer and quantum practitioner): factual and mathematical review of all modules and the maths layers. Fix list triaged within the week.
2. Moderated usability walkthroughs with three target-audience participants; measure LO1, LO4, LO7, LO9 recall; fix list triaged.
3. Accessibility audit (automated axe-core across all routes plus a manual keyboard and screen-reader pass); fix to WCAG 2.2 AA.
4. Performance pass: bundle analysis, lazy chunks for Three.js and KaTeX, Lighthouse score targets (performance 90+, accessibility 100, best practices 100), low-end device test.
5. Security and privacy pass: CSP, no third-party requests, `localStorage` clearing, dependency audit.
6. Brand application once guidelines arrive: swap design tokens, review typography and spacing.
7. Subject-matter review window 2: sign-off.
8. Production deployment runbook; tag v1.0.0; deploy to Axiom-verity.com; post-launch monitoring of error reports and analytics for two weeks.

**Milestone M7:** v1.0.0 live on Axiom-verity.com with sign-offs recorded in `docs/release-notes/1.0.0.md`.

---

## 3. Timeline summary

| Phase | Weeks | Milestone |
|-------|-------|-----------|
| 0 Foundations | 1 | M0 staging URL and CI |
| 1 Simulation core | 2 to 3 | M1 CLI matches specification |
| 2 Worker and visuals | 4 to 5 | M2 gallery scrubs the N = 15 circuit |
| 3 Shor vertical slice | 6 to 7 | M3 sponsor demo, go/no-go |
| 4 Qubit and circuits | 8 to 9 | M4 modules 3 to 5 complete |
| 5 Grover | 10 to 11 | M5 module 6 complete |
| 6 RSA, scale, executive | 12 to 13 | M6 feature complete, content freeze |
| 7 Review and launch | 14 to 16 | M7 v1.0.0 live |

Sixteen weeks to launch. If the schedule must compress, phases 4 and 5 can run in parallel with a second developer (saving about two weeks), and module 7's "Try 24 qubits" experiment and the Bloch sphere's Three.js version can be deferred to v1.1 without affecting the learning outcomes.

---

## 4. Work breakdown by component

| Component | Phase | Estimate (days) | Depends on |
|-----------|-------|-----------------|------------|
| Repo scaffold, CI, staging | 0 | 3 | hosting answer |
| Design tokens, README, ADR template | 0 | 2 | |
| StateVector, gates, permutation | 1 | 3 | |
| QFT, measurement, circuit executor | 1 | 2 | gates |
| Number theory, RSA toy | 1 | 1 | |
| Shor builder and post-processing | 1 | 2 | all core |
| Test suite and CLI | 1 | 2 | all core |
| Worker and hook | 2 | 2 | circuit executor |
| PhaseWheel, AmplitudeBars | 2 | 2 | worker |
| StateGrid | 2 | 2 | worker |
| CircuitDiagram with playhead | 2 | 3 | circuit types |
| Histogram | 2 | 1 | measure |
| Gallery and visual baselines | 2 | 1 | all viz |
| App shell, routing, theme | 3 | 3 | tokens |
| MDX pipeline and custom components | 3 | 2 | shell |
| Shor module flow and panels | 3 | 4 | viz, shell |
| Base selector, 100-run batch, N = 21 preset | 3 | 2 | Shor flow |
| Bloch sphere (Three.js and SVG fallback) | 4 | 3 | shell |
| Interference and entanglement demos | 4 | 2 | AmplitudeBars |
| Gate playground | 4 | 4 | CircuitDiagram, worker |
| Toy cipher and Grover builder | 5 | 2 | core |
| GroverRotation, slider, gauges | 5 | 3 | AmplitudeBars |
| AES extrapolation panel | 5 | 1 | citations |
| RSA machine and toy key panel | 6 | 3 | number theory |
| HNDL timeline, MemoryMountain, estimates panel | 6 | 3 | citations |
| Landing page, glossary, self-checks | 6 | 2 | shell |
| Content first draft (author) | 3 to 6 | 20 (part-time) | interactives |
| SME review cycles and fixes | 7 | 5 | content freeze |
| Usability walkthroughs and fixes | 7 | 3 | M6 |
| Accessibility, performance, security passes | 7 | 4 | M6 |
| Brand application | 7 | 2 | guidelines |
| Launch and runbook | 7 | 1 | sign-offs |

Developer total: about 75 days, consistent with sixteen weeks allowing for review latency and integration.

---

## 5. Testing strategy

| Layer | Tooling | What is checked | When |
|-------|---------|-----------------|------|
| Unit: core and algorithms | Vitest | Gate matrices, unitarity, QFT inverse, every specification number, number theory edge cases (odd order, trivial factors, x = 0), toy cipher vectors, Grover optimal iterations | Every commit |
| Property-based | fast-check in Vitest | Random circuits preserve norm; permutation kernels are bijections; continued fractions round-trip | Every commit |
| Component | Vitest + Testing Library | Visual components render text alternatives and respond to keyboard | Every commit |
| End-to-end | Playwright | Executive path and full journey; each module's key interaction; failure-path retry in Shor; slider overshoot in Grover | Every pull request |
| Visual regression | Playwright screenshots | Each viz component against fixtures, both themes | Every pull request |
| Accessibility | axe-core in Playwright, manual pass | WCAG 2.2 AA | Every pull request (automated); phase 7 (manual) |
| Performance | Lighthouse CI, custom timing in e2e | Budgets: first contentful paint under 1.5 s on staging; 16-qubit step-through under 100 ms per op; no main-thread block over 50 ms | Every pull request |
| Content | Build-time checks | Citation ids resolve; every module has a self-check; no `TODO` in MDX | Every build |
| Cross-browser | Playwright projects | Latest Chrome, Edge, Firefox, Safari; one low-end Windows profile with CPU throttling | Nightly |

---

## 6. Content production workflow

1. Developer ships the interactive for a module with placeholder prose.
2. Content author writes the plain-English layer in MDX against the working interactive, following the module brief in the design document, then the maths layer.
3. Developer and author pair for an hour per module to align narrative beats with simulator stages (stage tags).
4. Every factual claim gets a `<Cite>`; the citation record carries the claim text and a review date.
5. Module is marked "ready for SME" and reviewed in phase 7's first window.
6. Glossary terms are added as they first appear.

Style guide for prose: second person, present tense, sentences under 25 words, one idea per paragraph, no unexplained acronyms, a "what this means for you" card at the end of every module. British English spelling to match Axiom-verity.com.

---

## 7. Risks, dependencies and mitigations

| Risk | Likelihood | Impact | Mitigation | Owner |
|------|-----------|--------|------------|-------|
| Hosting answer delayed beyond week 1 | Medium | Blocks production deploy only | Build to a neutral static target; deploy to a temporary staging host; design supports sub-path and hash routing | Sponsor |
| Brand guidelines arrive late | High | Cosmetic rework | Design tokens isolate brand; schedule brand application in phase 7 | Sponsor |
| SME reviewers unavailable in the review windows | Medium | Launch slips | Book both windows at project start; allow asynchronous review via staging and a comments document | Project lead |
| Canvas/SVG performance on low-end corporate laptops | Medium | Degraded experience | Worker isolation, Canvas above 64 states, snapshot-per-stage for large circuits, nightly throttled tests | Developer |
| Mathematical error in prose or maths layer | Medium | Credibility | Specification numbers pinned in tests; every maths-layer formula cross-checked by SME; ADR records any deviation from the specification | Developer and SME |
| Scope growth in Lab mode | High | Schedule | Gate set frozen in design section 5.3; new gates go to v1.1 backlog | Project lead |
| Resource estimates in module 7 go stale | Certain over time | Credibility | Single data file with review dates; quarterly review task in the runbook | Content author |
| Three.js bundle size | Low | Performance budget | Lazy chunk; SVG fallback is the default on slow connections | Developer |

---

## 8. Backlog for version 1.1 and beyond

Not in scope for v1.0 but recorded so the architecture leaves room:

- Noise model toggle (depolarising and dephasing channels) to show why error correction is needed.
- Shor on user-chosen semiprimes up to N = 63 in Lab mode.
- A "circuit depth and gate count" readout comparing the permutation shortcut with a decomposed modular multiplier.
- Downloadable one-page board briefing generated from the visitor's final self-check.
- Localisation (the MDX pipeline keeps prose separate from code for this reason).
- Embeddable single-module widgets for Axiom-verity.com articles.

---

## 9. Immediate next steps

1. Sponsor reviews [DESIGN.md](DESIGN.md) and this plan; confirms the module list, the sixteen-week baseline and the two review windows.
2. Sponsor supplies hosting details for Axiom-verity.com and brand guidelines (or a date for them).
3. Developer executes phase 0 and opens the first pull request: repository scaffold with CI deploying to staging.
4. Phase 1 begins with the `StateVector` and gate kernels, test-first against the specification's N = 15 numbers.
