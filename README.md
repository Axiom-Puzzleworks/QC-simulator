# Quantum Threat Explorer

A browser-based quantum computer simulator and learning aid for senior leaders in retail financial services. It runs Shor's algorithm against a toy RSA key and Grover's algorithm against a toy symmetric key, step by step, entirely in the visitor's browser.

It is intended for eventual publication on Axiom-verity.com. Until the sponsor decides to publish, it is developed and staged here on its own.

- Design: [docs/DESIGN.md](docs/DESIGN.md)
- Plan: [docs/IMPLEMENTATION_PLAN.md](docs/IMPLEMENTATION_PLAN.md)
- Decisions: [docs/adr/](docs/adr/)
- Source specification: `Quantum RSA Cracking Specification.docx`
- Visuals hand-off for the Cowork session: [visuals/BRIEF.md](visuals/BRIEF.md)

## Status

Phases 0 and 1 are complete. The SvelteKit shell, design tokens, placeholder pages for all eight modules, tests and CI are in place. The simulation engine and Shor's algorithm reproduce every number in the specification. Phase 2 connects the engine to the visual components.

```sh
npm run shor                 # break the specification's toy RSA key on the command line
npm run test:coverage        # unit tests with the 95% coverage gate
```

## Run it

Node 26.12.1 or later; `.nvmrc` pins 26.13.0, the current active LTS release, which includes the October 2026 security fixes. CI and Render use the same version.

```sh
npm install
npm run dev            # http://localhost:5173
```

## Check it

```sh
npm run check          # svelte-check type checking
npm run lint           # prettier --check and eslint
npm run visuals:check  # validate visuals/manifest.json and delivered files
npm run test:unit      # Vitest
npm run test:e2e       # Playwright against the production build (first run: npx playwright install chromium)
npm run format         # apply Prettier
```

The pre-commit hook runs lint, the visuals check and the unit tests.

## Build and deploy

```sh
npm run build          # static site in build/
npm run preview        # serve the build locally
```

Staging is a Render Static Site defined in `render.yaml`. Render builds from `main` after GitHub CI passes and builds a preview for each pull request. There is no server, database or secret.

## Project rules

- **The Axiom-verity.com repository is reference only.** Nothing in this project changes it. Publication there is a separate decision ([ADR 001](docs/adr/001-publishing-context.md)).
- **Client-only.** No page may make a network request to another host after load. The end-to-end tests enforce this.
- **Prerendered.** Every page's prose is in its HTML before JavaScript runs. The end-to-end tests enforce this.
- **All simulator code lives under `src/lib/quantum`**, so it can move into the site as one folder.
- **No `{@html}`.** ESLint enforces this.
- **Formatting matches the site:** tabs, single quotes, no trailing commas, 100-character lines.
- **Visuals are referenced by manifest id** through the `Visual` component, never by file path ([ADR 002](docs/adr/002-visuals-handoff.md)).

## Layout

```
src/lib/quantum/       everything the simulator needs (engine, visuals, content, tokens)
src/routes/            standalone shell and one prerendered page per module
visuals/               Cowork hand-off: brief, manifest, assets, specs, drafts
tests/unit/            Vitest
tests/e2e/             Playwright: prerender, isolation, console errors, accessibility
scripts/               build-time helpers
docs/                  design, plan, ADRs
```
