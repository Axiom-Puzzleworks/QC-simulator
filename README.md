# Quantum Threat Explorer

A browser-based quantum computer simulator and learning aid for senior leaders in retail financial services. It runs Shor's algorithm against a toy RSA key and Grover's algorithm against a toy symmetric key, step by step, entirely in the visitor's browser.

This repository is the local build environment: everything is developed, tested and reviewed here. It is published on Axiom-verity.com, when the sponsor decides, by porting it into the `axiomverity` repository, whose `main` deploys automatically through Render.

- Design: [docs/DESIGN.md](docs/DESIGN.md)
- Publishing: [docs/PORTING.md](docs/PORTING.md)
- Plan: [docs/IMPLEMENTATION_PLAN.md](docs/IMPLEMENTATION_PLAN.md)
- Decisions: [docs/adr/](docs/adr/)
- Source specification: `Quantum RSA Cracking Specification.docx`
- Visuals hand-off for the Cowork session: [visuals/BRIEF.md](visuals/BRIEF.md)

## Where this is published

The Quantum Threat Explorer is published as a free course on Axiom Verity, an independent AI governance research lab: [Quantum Threat Explorer](https://axiom-verity.com/projects/quantum-threat-explorer). This repository is where it is built and tested. Each tagged release is copied to the site unchanged.

## Status

Version 1.0.2, released 5 December 2026 ([release notes](docs/release-notes/1.0.2.md); first release [1.0.0](docs/release-notes/1.0.0.md)). All eight modules are complete, from "Why you are here" to "The scale wall and what to do". The simulation engine reproduces every number in the specification in a Web Worker, every source is verified and every figure is cited. Accessibility, performance and security are covered in [docs/hardening-report.md](docs/hardening-report.md), and the move into the site is rehearsed in [docs/port-rehearsal.md](docs/port-rehearsal.md).

```sh
npm run shor                 # break the specification's toy RSA key on the command line
npm run test:coverage        # unit tests with the 95% coverage gate
```

## Run it

Node 26.12.1 or later; `.nvmrc` pins 26.13.0, the current active LTS release, which includes the October 2026 security fixes. CI uses the same version.

```sh
npm install
npm start              # build the explorer and open it in your browser
```

For development, `npm run dev` serves it with live reloading at http://localhost:5173.

The explorer lives at `/projects/quantum-threat-explorer`, the same path it has on axiom-verity.com, where it is published (https://axiom-verity.com/projects/quantum-threat-explorer); `/` redirects there. The component gallery is at `/dev/gallery`.

## Check it

```sh
npm run check          # svelte-check type checking
npm run lint           # prettier --check and eslint
npm run visuals:check  # validate visuals/manifest.json and delivered files
npm run test:unit      # Vitest
npm run test:perf      # timing budgets, without coverage instrumentation
npm run test:e2e       # Playwright against the production build (first run: npx playwright install chromium)
npm run test:visual    # local-only screenshot comparison; add -- --update-snapshots=all after an intended change
npm run visuals:sync   # copy delivered Cowork artwork into src/lib/quantum (also runs before dev and build)
npm run content:check  # lesson rules: no {@html}, known citations, board summary and self-check present
npm run visuals:references  # refresh the Cowork reference screenshots in visuals/reference (local only)
npm run format         # apply Prettier
```

The pre-commit hook runs lint, the visuals and content checks, and the unit tests. The pre-push hook runs `npm run verify`: everything CI would run, including the end-to-end tests.

## Build and publish

```sh
npm run build          # production build in build/
npm run preview        # serve that build locally, exactly as it would be served
```

This repository deploys nothing. To save paid GitHub Actions minutes, CI does not run on push: the pre-push hook runs the same checks locally. CI runs only on pull requests that change code, or by hand (`gh workflow run CI`). Publishing is a port of the code into the `axiomverity` repository, described in [docs/PORTING.md](docs/PORTING.md) and decided in [ADR 003](docs/adr/003-publish-by-porting.md). There is no server, database or secret.

## Project rules

- **The Axiom-verity.com repository is reference only.** Nothing in this project changes it. Porting into it is a separate decision for the sponsor ([PORTING.md](docs/PORTING.md)).
- **Client-only.** No page may make a network request to another host after load. The end-to-end tests enforce this.
- **Prerendered.** Every page's prose is in its HTML before JavaScript runs. The end-to-end tests enforce this.
- **All simulator code lives under `src/lib/quantum`**, so it can move into the site as one folder.
- **No `{@html}`.** ESLint enforces this.
- **Formatting matches the site:** tabs, single quotes, no trailing commas, 100-character lines.
- **Visuals are referenced by manifest id** through the `Visual` component, never by file path ([ADR 002](docs/adr/002-visuals-handoff.md)).

## Layout

```
src/lib/quantum/          everything that is ported: engine, worker, components, content, tokens, synced visuals
src/routes/projects/quantum-threat-explorer/   the explorer's pages, at their production path (ported)
src/routes/               otherwise local stand-ins for the site's shell, plus dev/gallery (not ported)
src/lib/components/       local stand-in for the site's SeoHead (not ported)
visuals/                  Cowork hand-off: brief, manifest, assets, specs, drafts
tests/unit/               Vitest, including server-render tests of every component
tests/e2e/                Playwright: prerender, isolation, worker, keyboard, accessibility, visual (local)
scripts/                  command-line Shor report and build-time helpers
docs/                     design, plan, porting guide, ADRs
```

## Licence

Apache License 2.0. See [LICENSE](LICENSE).
