# Quantum Threat Explorer — Implementation Plan

**Companion to:** [DESIGN.md](DESIGN.md)
**Status:** v0.2 (31 October 2026; revised after reviewing the Axiom-verity.com repository)
**Planning assumptions:** one full-time TypeScript developer with AI pair-programming support, one part-time content author (about two days a week), subject-matter reviewers available for two review windows. Durations are in working weeks and should be re-baselined after phase 1.

**Boundary:** all work happens in the `QC-simulator` repository. The Axiom-verity.com repository is read for reference only and is not changed by this plan. Publishing on the live site is a separate decision the sponsor will take once the simulator is complete and proven; this plan ends with the simulator proven locally and a passed port rehearsal. Publishing is then a merge to the `axiomverity` repository's `main`, which deploys automatically ([PORTING.md](PORTING.md)).

---

## 1. Delivery approach

- **Core first, then visuals, then narrative.** The simulation engine is the part that can be proven correct against the specification; it is built and tested before any pixel is drawn. Visual components are then built against real simulator output, and lesson prose is written last against working interactives.
- **Vertical slice early.** By the end of phase 3 the Shor module works end to end, ugly but true. Everything after that is widening and polishing. The sponsor sees the centrepiece at week 7, not week 16.
- **Trunk-based development.** Short-lived feature branches merged to `main` after the full local verification (`npm run verify`, run automatically by the pre-push hook). GitHub CI runs only on pull requests and by hand, to save paid Actions minutes. This repository deploys nothing; the sponsor reviews each milestone locally. Publication is a port into the `axiomverity` repository ([PORTING.md](PORTING.md)), whose `main` deploys to axiom-verity.com automatically.
- **Built to be moved.** The simulator shares the live site's framework (SvelteKit, Svelte 5 runes), formatting conventions and design tokens, and keeps all of its code under one `$lib/quantum` folder, so that a future move into the site repository is a copy rather than a port. Nothing in the simulator calls a server or a database.
- **Definition of done** for every ticket: typed, passes `svelte-check` and lint, unit-tested where it touches `core` or `algorithms`, prerenders to meaningful HTML, accessible by keyboard, works in the target browsers, documented in the relevant architecture decision record (ADR) or lesson file where it changes behaviour.

---

## 2. Phases, milestones and deliverables

### Phase 0 — Foundations (week 1)

**Goal:** an empty but deployable application with CI, so every later phase ships to a URL.

Tasks:

1. Record the hosting and integration findings from the site repository review in `docs/adr/001-publishing-context.md`: Render, SvelteKit with `adapter-node` and sitewide prerendering, client-only Labs classification, the three publication options, and the decision to develop standalone.
2. Scaffold the repository with the SvelteKit CLI: Svelte 5 (runes forced, as the site does in `vite.config.ts`), TypeScript strict, `adapter-static`, mdsvex, ESLint with `eslint-plugin-svelte`, Prettier with the Svelte plugin, `svelte-check`, Vitest, Playwright, axe-core, Husky pre-commit hooks. Pin the same Svelte, SvelteKit and Vite major versions as the site. Copy the site's Prettier settings (tabs, single quotes, no trailing commas, 100-character width).
3. Set up CI (GitHub Actions): install, `svelte-check`, lint, unit tests, build, Playwright smoke test, upload the build as an artifact, no deployment ([ADR 003](adr/003-publish-by-porting.md) later removed the Render staging site first planned here).
4. Create `src/lib/quantum/tokens.css` by copying the colour, typography, radius, spacing and shadow values from the site's `DESIGN.md` frontmatter and named rules. Install the same `@fontsource` packages (Newsreader, Inter, IBM Plex Mono). Record in the ADR that tokens are copied, not imported, so this repository never depends on the site's.
5. Write `README.md` (how to run, test, deploy; the boundary with the site repository) and `docs/adr/000-template.md`.
6. Seed `content/citations.json` from the specification's Works Cited list.

**Milestone M0:** the local build serves prerendered pages in the site's visual register; CI is green.

**Phase 0 status (31 October 2026):** built and verified locally. Done beyond the original task list: placeholder pages for all eight modules, the `Visual` component and visuals manifest for the Cowork hand-off (section 6.1), and end-to-end tests for prerendering, network isolation, console errors and accessibility. The code is pushed to the private repository `Axiom-Puzzleworks/QC-simulator` and CI is green on Node 26.13.0. M0 is met. The Render staging site first planned here was dropped (ADR 003): publication goes through the `axiomverity` repository instead.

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

**Phase 1 status (31 October 2026): M1 met.** All eleven tasks are done, with these differences from the task list:

- The modular-multiplication table builder lives in `algorithms/shor.ts`, not `core/permutation.ts`, so the engine core has no dependency on number theory.
- Post-processing follows the specification's own rule rather than a separate `limitDenominator`: it takes the last continued-fraction convergent whose denominator is below N, then tests that denominator and its multiples. It never substitutes a different measurement after a failure.
- The command-line report is `npm run shor`, with options `--p --q --e --message --a --t --seed --attempts`, and runs on Node's built-in TypeScript support. Its format follows the specification's Python script; it shows failed runs and measures again.
- Type checking now covers `tests/` and `scripts/`; the generated SvelteKit configuration only covered `test/`.

Results:

| Check                               | Result                                                 |
| ----------------------------------- | ------------------------------------------------------ |
| Unit tests                          | 124 pass, including 600 property-based random circuits |
| Coverage of `core` and `algorithms` | 99.8% of lines, 100% of branches and functions         |
| N = 15 distribution                 | exactly 0.25 at 0, 4, 8 and 12                         |
| Success per run, N = 15             | 75% with the multiple check, 50% without               |
| N = 21 preset (15 qubits)           | about 11 ms per full run; 82% success per run          |

Verifying the phases after the inverse QFT corrected one statement in the visuals brief: the counting-0 column has a single phase, not differing ones. `visuals/BRIEF.md` section 5 now lists the exact phases.

### Phase 2 — Worker bridge and visual primitives (weeks 4 to 5)

**Goal:** the engine runs off the main thread and the five core visual components exist, driven by real data.

Tasks:

1. `worker/sim.worker.ts` with Comlink: `loadCircuit`, `runTo(opIndex)`, `getSnapshot(opIndex)`, `measure(register, seed)`, `batchRun(n, onProgress)`. Transferable `Float64Array` buffers to avoid copies.
2. `worker/client.svelte.ts`: a runes-based `SimulationSession` class exposing current op index, snapshot, probabilities, phases and controls as `$state`/`$derived`, constructing the worker only in `onMount`. A synchronous in-thread fallback computes the lesson's default state at build time so every component has a meaningful server-rendered frame.
3. `viz/PhaseWheel.svelte` legend and the shared `phaseToColour` function with the cyclic colour map; contrast-checked against the paper and surface backgrounds. The colour-map exception is already accepted by the sponsor (design document section 5.7).
4. `viz/AmplitudeBars.svelte`: SVG up to 64 states, Canvas above; animated transitions; text alternative and data-table toggle.
5. `viz/StateGrid.svelte`: joint-register grid (rows = target value, columns = counting value), Canvas-backed, hover tooltip with amplitude, probability and phase.
6. `viz/CircuitDiagram.svelte`: SVG circuit from a `Circuit`, grouped by stage tags, draggable and keyboard-operable playhead, greyed "identity" ops.
7. `viz/Histogram.svelte`: measurement histogram with expected distribution overlay and accumulating tally, in navy and gold-bronze only.
8. A `/dev/gallery` route, outside the ported path so it never reaches the site, showing each component driven by a live N = 15 run, in the site's `.page`/`.section` layout vocabulary.
9. Visual regression baselines in Playwright for each component.
10. **Port readiness** ([PORTING.md](PORTING.md) section 4): once the sponsor chooses the URL, move the routes under `src/routes/labs/<slug>/` so the local address matches production, with `/` redirecting there; scope every explorer style under a root class so nothing applies to `body` or bare headings; move delivered visual assets under `src/lib/quantum` so the `$visuals` alias is local-only.

**Milestone M2:** gallery route shows the N = 15 circuit scrubbing from setup to the four-peak distribution, at 60 fps, with the worker doing the work.

**Phase 2 status (31 October 2026): M2 met.** All ten tasks are done. Open the gallery with `npm run dev`, then `http://localhost:5173/dev/gallery`. Differences from the task list:

- **Engine API.** `worker/engine.ts` is the API; `sim.worker.ts` exposes it through Comlink; `session.svelte.ts` (the `ShorSession` class) is the runes wrapper components use. The session runs the circuit on the main thread first, so prerendered pages contain the real opening frame, then hands over to the worker in the browser. The worker builds its own copy of the circuit rather than receiving one, so only frames cross the boundary.
- **SVG and Canvas.** The state grid is SVG up to 1,024 cells (the N = 15 grid has 256), so it prerenders and has no Canvas fallback gap. Canvas takes over for the 32,768-cell N = 21 grid. Amplitude bars switch to Canvas above 64 bars.
- **Accessibility.** Every chart sits in a shared figure with a summary sentence in the prerendered HTML and a "Show the numbers" table. The state grid is one keyboard stop with an arrow-key cursor and a spoken readout. The circuit playhead is a slider that supports Left, Right, Home, End, Page Up and Page Down.
- **Phase colour map.** The provisional map is interpolated in OKLab, a perceptually even colour space. It is tested so that every colour has at least 3:1 contrast against white, neighbouring degrees blend smoothly, and phase 0 and phase π are clearly distinct. A delivered `phase-colour-map.json` replaces it with no code change.
- **Visual regression is local only** (`npm run test:visual`). Baselines are rendered with this Windows machine's fonts and would not match the Linux CI runner.
- **Port readiness (task 10)** is done: mirrored URL, scoped styles, synced assets, and a `SeoHead` stand-in. See PORTING.md section 4.

| Check                                            | Result                                                                      |
| ------------------------------------------------ | --------------------------------------------------------------------------- |
| Unit tests                                       | 148, including server-render tests of every component                       |
| Coverage of engine, algorithms and chart helpers | 99.8% of lines, 99.4% of branches                                           |
| End-to-end tests                                 | 37, including worker, keyboard, drag, measurement, N = 21 and accessibility |
| Visual baselines                                 | 9 screenshots, local                                                        |

### Phase 3 — Shor module vertical slice (weeks 6 to 7)

**Goal:** module 5 works end to end in the narrative shell, with provisional prose.

Tasks:

1. Explorer shell as a nested layout under `/labs/<slug>`: progress rail, module page template built from the site's class vocabulary (`.page`, `.hero`, `.section`, `.panel`, `.callout`) scoped under the explorer's root class, "Simulated on your device" label, reduced-motion handling, visible breadcrumb, and a head component with the same interface as the site's `SeoHead`. Light mode only. The root layout keeps only a local stand-in for the site's masthead and footer, and is never ported. Decided by the sponsor on 31 October 2026: the explorer sits inside the site's chrome (no layout reset).
2. mdsvex pipeline with the custom components (`<BoardSummary>`, `<Interactive>`, `<Maths>`, `<Callout>`, `<SelfCheck>`, `<Cite>`), build-time KaTeX rendering, the citation-id build check, and a lint rule forbidding `{@html}` in lesson files.
3. Module 5 stage-by-stage flow (eight stages as described in the design), wiring `StateGrid`, `CircuitDiagram`, `Histogram`.
4. `viz/ContinuedFractionLadder.svelte` and the factor-extraction and key-reconstruction panels.
5. Honest failure path for x = 0 and for the a = 14 trivial-factor case, with retry.
6. "Change the base a" control and the live order table.
7. "Run it 100 times" batch with progress and success-rate readout under both acceptance rules.
8. N = 21 preset (t = 10, m = 5) with per-stage snapshots.
9. Playwright journey: open module 5, step through all stages, measure, reach decryption of 7.
10. Internal demo to the sponsor; capture feedback into the backlog.

**Milestone M3:** sponsor demo of the Shor module, run locally. Go/no-go on the remaining scope and re-baseline of the schedule.

**Phase 3 status (31 October 2026): built and tested; the sponsor demo (task 10) is next.** Open `http://localhost:5173/labs/quantum-threat-explorer/breaking-the-key` after `npm run dev`. Differences from the task list:

- **Chrome.** Decided by the sponsor: the explorer sits inside the site's masthead and footer.
- **Maths.** KaTeX runs at build time but emits MathML only. The browser renders it natively, so no KaTeX fonts or stylesheet ship, and screen readers can read it. Lesson authors write `\(…\)` and `\[…\]`.
- **Lesson components.** `<BoardSummary>`, `<Maths>` (a native "Show me the maths" disclosure), `<Takeaway>`, `<SelfCheck>` and `<Cite>`. Interactive pieces are ordinary Svelte components imported into the `.svx` file, so no separate `<Interactive>` wrapper was needed.
- **Content check.** `npm run content:check` runs in CI and before every commit. It fails on `{@html}`, an unknown citation id, or a lesson without a board summary or self-check. Unverified citations only warn until the phase 6 content freeze, when `--frozen` makes them errors. No source has been verified yet, so module 5 cites none and makes only mathematical claims.
- **The walkthrough.** Eight stages, with a stage strip that unlocks only as each stage produces what the next needs. Failures are explained in plain English with a retry, never hidden. A table lets the visitor change the base, including a = 14, which always fails. "Run it 100 times" uses the worker and both acceptance rules. N = 21 runs the same eight stages on 15 qubits.

| Check                    | Result                                                                                                                                                         |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unit tests               | 12 new, including server rendering of every panel and of the lesson itself                                                                                     |
| End-to-end tests         | 6 new: full journey to "The message was 7", honest failure and retry, base 14, the 100-run batch, accessibility at the final stage, and the prerendered lesson |
| Batch run in the browser | 75 of 100 with the multiple check, 49 of 100 without (expected 75% and 50%)                                                                                    |

### Phase 4 — Qubit fundamentals and circuit playground (weeks 8 to 9)

**Goal:** modules 3 and 4.

Tasks:

1. `viz/BlochSphere.svelte`: SVG orthographic projection with latitude and longitude guides; drag to set state; derived probability bars; measure-and-tally. No WebGL.
2. Interference demo component (two-path wave view with adjustable phase).
3. Two-qubit entanglement demo with correlated measurement.
4. Gate playground: palette, drag-and-drop onto 1 to 4 wires, live `AmplitudeBars`, undo/redo, reset, three checked tasks.
5. Module 3 and 4 lesson content with maths layers.
6. Playwright journeys and accessibility checks for both modules.

**Milestone M4:** modules 3 to 5 complete.

**Phase 4 status (31 October 2026): M4 met.** Modules 3, 4 and 5 are complete apart from final prose review and Cowork artwork. Differences from the task list:

- **Bloch sphere.** An orthographic projection in the textbook orientation, with tested geometry: projection and its exact inverse for dragging live in `viz/bloch.ts`. It can be dragged, moved with the arrow keys, or set from five named states. "Measure" visibly collapses the state, with a Restore button; "Measure 100 copies" shows the probabilities emerging.
- **Interference.** The demo runs H, then P(φ), then H in the simulator, alongside two waves and their sum. At "Opposite" the outcome-0 probability is exactly 0.
- **Entanglement.** The Bell pair is compared with two independent coins. 100 measured pairs agree 100 times, against about half for the coins.
- **Gate playground.** Gates are placed by drag-and-drop, or by choosing a gate then a wire, which also covers touch and keyboard. Two-qubit gates (CNOT, CZ, SWAP) ask for control then target. There are undo, redo and clear, a list of steps with remove buttons, a playhead to inspect earlier states, free play on 1 to 4 qubits, and three tasks checked against the final state. The logic is a pure model (`lessons/playground/model.ts`) tested on its own, including near misses for each task. The measure gate was left out: measurement is covered in modules 3 and 5.
- **A real bug found by the tests:** when the number of qubits changed, the animated charts briefly drew the new number of bars from the old data, producing invalid values. Both animated charts now draw new data directly while the animation catches up.

| Check            | Result                                                                                                                                                                                                                             |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unit tests       | 15 new: Bloch geometry, playground model and tasks, and server rendering of every new component and both lessons                                                                                                                   |
| End-to-end tests | 9 new: presets, keys, a real mouse drag on the sphere, measurement and restore, the interference slider, entanglement, all three tasks by click and by drag-and-drop, free play with the playhead, and accessibility on both pages |
| Visual baselines | the Bloch sphere added (local only)                                                                                                                                                                                                |

### Phase 5 — Grover module (weeks 10 to 11)

**Goal:** module 6.

Tasks:

1. `algorithms/toy-cipher.ts`: Toy-4 block cipher (4-bit block, n-bit key for n = 4 to 12), with test vectors and a statement in the maths layer of exactly what it is.
2. `algorithms/grover.ts`: oracle from a predicate (bitmask cache), diffusion in gate form and mean-reflection form, optimal iteration count, circuit builder with stage tags per iteration.
3. `viz/GroverRotation.svelte`: 2D rotation view synchronised to the amplitude bars.
4. Iteration slider with overshoot, classical-tries and Grover-iterations readouts, "effective bits" gauge.
5. AES extrapolation panel with cited caveats (no cheap parallelisation; relative difficulty versus Shor on RSA-2048).
6. Module 6 lesson content; Playwright journey; performance check at n = 12 (4,096 amplitudes with per-iteration snapshots) and at n = 20 in Lab mode without snapshots.

**Milestone M5:** module 6 complete.

**Phase 5 status (31 October 2026): M5 met.** Differences from the task list:

- **Toy-4** has a 4-bit block, an n-bit key from 4 to 12 bits, and four rounds using the PRESENT cipher's S-box. With a 4-bit block one known pair rules out only about 15 keys in 16, so `knownPairs()` adds pairs until exactly one key fits: 1 to 4 pairs depending on size, tested for every size.
- **Engine.** Two new operations, `oracle` (sign flip of marked states) and `diffusion` (inversion about the mean), with kernels in `core/oracle.ts`. The textbook gate form of diffusion (H, X, multi-controlled Z, X, H) is kept in `algorithms/grover.ts` and tested equal to the kernel up to a global phase of −1. The kernel is used for display so the phases shown are the textbook ones.
- **The module.** Key size 4 to 12 bits; an iteration slider running to twice the best count, so overshoot is visible; the 2D rotation view; measure-and-check against the known pairs; an effective-strength table for the toy key, AES-128 and AES-256. Caveats are stated as arithmetic only, such as √1,000 ≈ 32 for parallel machines and 585 years for 2^64 iterations at an assumed rate. No external claim is made, because no source has been verified yet.
- **Honest rounding.** Probabilities within a hair of 1 now show as ">99.9%", never "100%".
- **Performance.** A 12-bit key, the module's maximum, runs 50 iterations in about 2 ms; 16 bits runs 201 iterations in about 30 ms. 20 bits takes about 2 seconds for 804 iterations, which suits a future Lab mode, not the slider.

| Check            | Result                                                                                                                                                            |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unit tests       | 15 new: cipher vectors and uniqueness, the brief's probability table, circuit against kernels, gate-form diffusion, and server rendering of the module and lesson |
| Timing budgets   | 2 new (12-bit and 16-bit Grover)                                                                                                                                  |
| End-to-end tests | 4 new: iterating, measuring the key, overshoot, 12-bit Canvas, accessibility                                                                                      |

### Phase 6 — RSA modules, scale wall and executive content (weeks 12 to 13)

**Goal:** modules 0, 1, 2 and 7; the executive path.

Tasks:

1. Module 1: prime multiplication machine; business tie-in card.
2. Module 2: toy key panel (p, q selection; N, φ, e, d; extended Euclid ladder), clock-arithmetic dial, hand-encrypt exercise with checking.
3. Module 0: harvest-now-decrypt-later timeline.
4. Module 7: `viz/MemoryMountain.svelte` from the specification's scaling table; "Try 24 qubits" gated experiment with memory check; real-hardware estimates panel from `content/estimates.json` with review dates; draggable data-lifetime band chart; three-action board card; final five-question self-check with shareable text summary.
5. Landing page with the full journey and the executive path.
6. Glossary and hover definitions.
7. Content author completes all lesson prose to first-draft quality in the site's board-paper register, with a `<BoardSummary>` opening every module.

**Milestone M6:** feature-complete. Content freeze for review.

**Phase 6 status (31 October 2026): feature-complete; the content freeze waits on sourced figures.** All eight modules now have lessons. Differences from the task list:

- **Pure logic first.** Every number modules 0, 1, 2 and 7 show comes from `lessons/logic.ts` (trial division, digit counts, the clock path, exposure, the scaling table, the final check) and is unit-tested against the specification.
- **Module 1** pairs the prime machine with a trial-division readout and a growth table (617 digits for RSA-2048). The bank tie-in is written as places to check, with the `m1-rsa-in-the-bank` artwork shown once delivered.
- **Module 2** defaults to the specification's key and shows the full working, 343 = 22 × 15 + 13, with two clock dials and a hand-encryption exercise checked in the page.
- **Module 0 and module 7** share one harvest-now-decrypt-later timeline. Quantum arrival is the visitor's assumption, drawn as an uncertain range, never a date. Module 7 adds example data lifetimes, labelled as illustrations.
- **Try 24 qubits** runs in a worker of its own that is terminated afterwards, behind a confirmation and a check of the browser's reported memory. It takes about 1.3 seconds and 256 MB on the development machine.
- **Estimates and horizon lines** stay TBC. `content/estimates.json` holds no figure, and the content check fails any figure without a verified citation. The supercomputer and Earth horizon lines are named as TBC rather than drawn at invented heights.
- **Glossary**: twelve terms in `content/glossary.json`, shown by `<Term>` on hover, focus or tap; the content check fails an unknown term. None matches an existing site glossary entry today.

Still needed for the content freeze: the content author verifies the sources in `citations.json`, supplies cited estimates, and confirms the two remaining horizon lines. `npm run content:check -- --frozen` must then pass.

### Phase 7 — Review, hardening and launch (weeks 14 to 16)

**Goal:** a version 1.0 that meets the design document's success criteria.

Tasks:

1. Subject-matter review window 1 (cryptographer and quantum practitioner): factual and mathematical review of all modules and the maths layers. Fix list triaged within the week.
2. Moderated usability walkthroughs with three target-audience participants; measure LO1, LO4, LO7, LO9 recall; fix list triaged.
3. Accessibility audit (automated axe-core across all routes plus a manual keyboard and screen-reader pass); fix to WCAG 2.2 AA.
4. Performance pass: bundle analysis, no runtime KaTeX, Lighthouse score targets (performance 90+, accessibility 100, best practices 100), low-end device test, confirmation that every route's HTML contains its prose and default chart frames before hydration.
5. Security and privacy pass: no inline scripts, no network requests after page load (verified in Playwright by failing the test on any request), `localStorage` clearing, dependency audit.
6. **Port rehearsal**, written as `docs/port-rehearsal.md`: follow [PORTING.md](PORTING.md) sections 3 and 5 in a throwaway local clone of the `axiomverity` repository that is never pushed, so the real site repository is untouched. Record: the site's `npm run check`, `npm run lint` and `npm run build` results with the explorer in place; that every explorer page prerenders and nothing else on the site changes appearance; any version differences in Svelte, SvelteKit, Vite or fonts; the draft `labs.ts` entry with `governanceNotes` pointing at existing site glossary and risk slugs; the `sitemap.xml` and `llms.txt` additions; the dependencies and `vite.config.ts` lines the site needs; and the site's Render Node version against the current security release. The output is a ready-to-apply checklist.
7. Subject-matter review window 2: sign-off.
8. Tag v1.0.0 in this repository and hand the sponsor the sign-offs and the port rehearsal report.

Reviewers in tasks 1, 2 and 7 see the explorer either on the sponsor's machine (run locally or screen-shared), or, if the sponsor chooses, through an early draft port: a Labs entry with `status: 'draft'` is reachable on axiom-verity.com by direct link only (PORTING.md section 6).

**Phase 7 status (31 October 2026): tasks 3 to 6 done by the developer; tasks 1, 2 and 7, the manual screen-reader pass and the tag wait on people.**

- **Accessibility, performance, security:** see [hardening-report.md](hardening-report.md). A new audit suite runs with every `npm run verify`: a keyboard pass of every page, axe in interactive states, and phone layouts. Lighthouse on the production build scores 100 for accessibility and best practices on every page, and 100 for performance on desktop (92 to 97 on a simulated slow phone).
- **Port rehearsal:** see [port-rehearsal.md](port-rehearsal.md). The port is a copy plus four small edits; the site type-checks and builds with the explorer, and the explorer's tests pass against the site's production server. Three issues only the site's styles exposed are fixed here.
- **Content freeze prepared (1 November 2026):** every source re-researched and proposed in `content/citations.json` (36 kept, 17 of the specification's set aside with reasons); 16 source markers in the lessons; RSA-2048 estimates and memory-chart figures proposed in `content/estimates.json`. Two accuracy fixes made: the AES-128 wording (module 6, LO7) and elliptic curves (module 1).
- **Review packs ready:** [review guide](review/sme-review-guide.md), [walkthrough script](review/usability-walkthrough.md), [screen-reader checklist](review/screen-reader-checklist.md), [release notes draft](release-notes/1.0.0.md) and the [draft Labs entry](labs-entry-draft.md).
- **Content freeze in force (4 December 2026):** the sponsor approved every source, the estimates, the memory-chart figures and the regulators' dates for module 7. `npm run content:check` now runs with `--frozen`, so `npm run verify` fails on any unverified source or uncited figure.
- **Sponsor decisions complete (5 December 2026):** the repository is public under Apache-2.0 and Render runs Node 26. **Open:** the reviews and sign-offs (Part B). See [sponsor-actions.md](sponsor-actions.md).

**Milestone M7:** v1.0.0 tagged, with sign-offs recorded in `docs/release-notes/1.0.0.md` and a port rehearsal that passed. Publishing on Axiom-verity.com is then a merge to the `axiomverity` repository's `main`, at the sponsor's decision.

---

## 3. Timeline summary

| Phase                   | Weeks    | Milestone                            |
| ----------------------- | -------- | ------------------------------------ |
| 0 Foundations           | 1        | M0 local build and CI                |
| 1 Simulation core       | 2 to 3   | M1 CLI matches specification         |
| 2 Worker and visuals    | 4 to 5   | M2 gallery scrubs the N = 15 circuit |
| 3 Shor vertical slice   | 6 to 7   | M3 sponsor demo, go/no-go            |
| 4 Qubit and circuits    | 8 to 9   | M4 modules 3 to 5 complete           |
| 5 Grover                | 10 to 11 | M5 module 6 complete                 |
| 6 RSA, scale, executive | 12 to 13 | M6 feature complete, content freeze  |
| 7 Review and release    | 14 to 16 | M7 v1.0.0 proven, port-ready         |

Sixteen weeks to a proven release. If the schedule must compress, phases 4 and 5 can run in parallel with a second developer (saving about two weeks), and module 7's "Try 24 qubits" experiment can be deferred to v1.1 without affecting the learning outcomes.

---

## 4. Work breakdown by component

| Component                                               | Phase  | Estimate (days) | Depends on             |
| ------------------------------------------------------- | ------ | --------------- | ---------------------- |
| Repo scaffold (SvelteKit), CI                           | 0      | 3               |                        |
| Design tokens copied from the site, fonts, README, ADRs | 0      | 2               |                        |
| StateVector, gates, permutation                         | 1      | 3               |                        |
| QFT, measurement, circuit executor                      | 1      | 2               | gates                  |
| Number theory, RSA toy                                  | 1      | 1               |                        |
| Shor builder and post-processing                        | 1      | 2               | all core               |
| Test suite and CLI                                      | 1      | 2               | all core               |
| Worker and runes session client                         | 2      | 2               | circuit executor       |
| PhaseWheel, AmplitudeBars                               | 2      | 2               | worker                 |
| StateGrid                                               | 2      | 2               | worker                 |
| CircuitDiagram with playhead                            | 2      | 3               | circuit types          |
| Histogram                                               | 2      | 1               | measure                |
| Gallery and visual baselines                            | 2      | 1               | all viz                |
| Standalone shell, routing, site class vocabulary        | 3      | 3               | tokens                 |
| mdsvex pipeline and custom components                   | 3      | 2               | shell                  |
| Shor module flow and panels                             | 3      | 4               | viz, shell             |
| Base selector, 100-run batch, N = 21 preset             | 3      | 2               | Shor flow              |
| Bloch sphere (SVG)                                      | 4      | 2               | shell                  |
| Interference and entanglement demos                     | 4      | 2               | AmplitudeBars          |
| Gate playground                                         | 4      | 4               | CircuitDiagram, worker |
| Toy cipher and Grover builder                           | 5      | 2               | core                   |
| GroverRotation, slider, gauges                          | 5      | 3               | AmplitudeBars          |
| AES extrapolation panel                                 | 5      | 1               | citations              |
| RSA machine and toy key panel                           | 6      | 3               | number theory          |
| HNDL timeline, MemoryMountain, estimates panel          | 6      | 3               | citations              |
| Landing page, glossary, self-checks                     | 6      | 2               | shell                  |
| Content first draft (author)                            | 3 to 6 | 20 (part-time)  | interactives           |
| SME review cycles and fixes                             | 7      | 5               | content freeze         |
| Usability walkthroughs and fixes                        | 7      | 3               | M6                     |
| Accessibility, performance, security passes             | 7      | 4               | M6                     |
| Port rehearsal and report                               | 7      | 3               | M6                     |
| Release tagging and handover                            | 7      | 1               | sign-offs              |

Developer total: about 75 days, consistent with sixteen weeks allowing for review latency.

---

## 5. Testing strategy

| Layer                     | Tooling                                       | What is checked                                                                                                                                                                | When                                             |
| ------------------------- | --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------ |
| Unit: core and algorithms | Vitest                                        | Gate matrices, unitarity, QFT inverse, every specification number, number theory edge cases (odd order, trivial factors, x = 0), toy cipher vectors, Grover optimal iterations | Every commit                                     |
| Property-based            | fast-check in Vitest                          | Random circuits preserve norm; permutation kernels are bijections; continued fractions round-trip                                                                              | Every commit                                     |
| Types and framework       | `svelte-check`, ESLint with the Svelte plugin | Type errors, runes misuse, legacy Svelte syntax, `{@html}` in lessons                                                                                                          | Every commit                                     |
| Component                 | Vitest with Svelte Testing Library            | Visual components render text alternatives, respond to keyboard, and render a meaningful frame on the server                                                                   | Every commit                                     |
| Prerender and isolation   | Playwright                                    | Each route's HTML contains its prose before hydration; no network request occurs after page load                                                                               | Every pull request                               |
| End-to-end                | Playwright                                    | Executive path and full journey; each module's key interaction; failure-path retry in Shor; slider overshoot in Grover                                                         | Every pull request                               |
| Visual regression         | Playwright screenshots                        | Each viz component against fixtures, both themes                                                                                                                               | Every pull request                               |
| Accessibility             | axe-core in Playwright, manual pass           | WCAG 2.2 AA                                                                                                                                                                    | Every pull request (automated); phase 7 (manual) |
| Performance               | Lighthouse CI, custom timing in e2e           | Budgets: first contentful paint under 1.5 s for the production build; 16-qubit step-through under 100 ms per op; no main-thread block over 50 ms                               | Every pull request                               |
| Content                   | Build-time checks                             | Citation ids resolve; every module has a self-check; no `TODO` in lesson files                                                                                                 | Every build                                      |
| Cross-browser             | Playwright projects                           | Latest Chrome, Edge, Firefox, Safari; one low-end Windows profile with CPU throttling                                                                                          | Nightly                                          |

---

## 6. Content production workflow

1. Developer ships the interactive for a module with placeholder prose.
2. Content author writes the plain-English layer in mdsvex against the working interactive, following the module brief in the design document, then the maths layer.
3. Developer and author pair for an hour per module to align narrative beats with simulator stages (stage tags).
4. Every factual claim gets a `<Cite>`; the citation record carries the claim text and a review date.
5. Module is marked "ready for SME" and reviewed in phase 7's first window.
6. Glossary terms are added as they first appear.

Style guide for prose: the site's board-paper register for the plain-English layer (implication first, short declarative sentences, no hedging, jargon glossed on first use) and practitioner register for the maths layer. Second person, present tense, sentences under 25 words, one idea per paragraph. Every module opens with a "What this means for the board" summary and ends with a "What this means for you" card. British English spelling to match Axiom-verity.com. Labels above headings are functional only, never decorative.

### 6.1 Visual artefacts: the Cowork session

The sponsor runs a separate Claude Cowork session to design every visual artefact ([ADR 002](adr/002-visuals-handoff.md)). The hand-off is the `visuals/` folder:

- `visuals/BRIEF.md` is the self-contained brief: audience, visual language, the accepted phase colour map exception, canonical numbers, deliverable formats, order of work and checklist.
- `visuals/manifest.json` lists all 34 visuals with id, purpose, size, format, required content and status. Module code refers to visuals only by these ids.
- Finished artwork goes in `visuals/assets/` and appears in the app automatically. Designs for interactive components go in `visuals/specs/` and appear inside the placeholder in the local build; the developer then builds them in Svelte.
- `npm run visuals:check` validates names and statuses in CI and the pre-commit hook.

The brief's order of work follows this plan: chart foundations and the Shor visuals first (needed in phases 2 and 3), then identity, then modules 3 and 4, then Grover, then the RSA, scale and landing visuals. Until each design arrives, development uses the labelled placeholders, so no phase waits on artwork. Where a phase needs a spec that has not arrived, the developer builds to the brief and adjusts when the design lands.

---

## 7. Risks, dependencies and mitigations

| Risk                                                                          | Likelihood        | Impact                                      | Mitigation                                                                                                                                  | Owner             |
| ----------------------------------------------------------------------------- | ----------------- | ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| Site framework versions move on during the sixteen weeks                      | Medium            | Integration friction later                  | Pin the site's major versions at the start; re-check at the port rehearsal and upgrade then if needed                                       | Developer         |
| Accidental change to the Axiom-verity.com repository                          | Low               | Breach of the sponsor's instruction         | All work in `QC-simulator`; the site repository is opened read-only for reference; the ADR states the boundary                              | Developer         |
| Several future projects share the Axiom-verity.com domain and `/labs` section | Medium            | Naming or routing collisions at publication | Keep all code under `$lib/quantum` and all routes under one slug; the slug follows the `/labs/<project>` convention in PORTING.md section 2 | Developer         |
| SME reviewers unavailable in the review windows                               | Medium            | Launch slips                                | Book both windows at project start; allow asynchronous review via screen-share recordings, a draft port, and a comments document            | Project lead      |
| Canvas/SVG performance on low-end corporate laptops                           | Medium            | Degraded experience                         | Worker isolation, Canvas above 64 states, snapshot-per-stage for large circuits, nightly throttled tests                                    | Developer         |
| Mathematical error in prose or maths layer                                    | Medium            | Credibility                                 | Specification numbers pinned in tests; every maths-layer formula cross-checked by SME; ADR records any deviation from the specification     | Developer and SME |
| Scope growth in Lab mode                                                      | High              | Schedule                                    | Gate set frozen in design section 5.3; new gates go to v1.1 backlog                                                                         | Project lead      |
| Resource estimates in module 7 go stale                                       | Certain over time | Credibility                                 | Single data file with review dates; quarterly review task in the runbook                                                                    | Content author    |
| mdsvex diverges from the site's content pattern                               | Medium            | Conversion effort at publication            | Prose kept separable from components; dry-run conversion of one module in the readiness review quantifies the cost                          | Developer         |

---

## 8. Backlog for version 1.1 and beyond

Not in scope for v1.0 but recorded so the architecture leaves room:

- Publication on Axiom-verity.com as a native `/labs` route, with an accompanying `/learning` path walking the eight modules in order, if the sponsor decides to proceed after the port rehearsal.
- Noise model toggle (depolarising and dephasing channels) to show why error correction is needed.
- WebGL Bloch sphere, if the SVG version proves limiting.
- Shor on user-chosen semiprimes up to N = 63 in Lab mode.
- A "circuit depth and gate count" readout comparing the permutation shortcut with a decomposed modular multiplier.
- Downloadable one-page board briefing generated from the visitor's final self-check.
- Localisation (the mdsvex pipeline keeps prose separate from code for this reason).
- Embeddable single-module widgets for Axiom-verity.com articles.

---

## 9. Immediate next steps

1. Sponsor reviews [DESIGN.md](DESIGN.md) and this plan; confirms the module list, the sixteen-week baseline, the two review windows, and the switch to SvelteKit.
2. Decided 31 October 2026: the phase colour-map exception is accepted; a standalone look and feel is acceptable; no sub-domain. Also decided: no hosted staging; publication is a port into the `axiomverity` repository (ADR 003).
3. Developer executes phase 0 and opens the first pull request: SvelteKit scaffold with the site's conventions and tokens, CI on every push.
4. Phase 1 begins with the `StateVector` and gate kernels, test-first against the specification's N = 15 numbers.
