# ADR 002: Visual artefacts are produced in a separate Cowork session through the visuals folder

**Status:** Accepted
**Date:** 2026-10-31
**Deciders:** Sponsor (Bambleweenyltd), with Claude as implementer

## Context

The sponsor will use a separate Claude Cowork session to create all the visual artefacts. That session needs a self-contained brief and a predictable place to put its work. Development must continue meanwhile, using placeholders.

## Decision

1. `visuals/` is the hand-off folder. It contains:
   - `BRIEF.md`: the self-contained brief for the Cowork session.
   - `manifest.json`: every required visual, with an id, purpose, size, format, what it must show, and a status.
   - `assets/`: finished artwork that ships in the app (`delivery: "asset"`), named `<id>.<ext>` or `<id>-<part>.<ext>` for sets.
   - `specs/`: design mockups for interactive components the developer builds in code (`delivery: "spec"`), named the same way, each with a `<id>.md` note.
   - `drafts/`: work in progress; never read by the app.
2. The app's `Visual` component looks for `visuals/assets/<id>.*` at build time. If it is present, the artwork renders. If not, a labelled placeholder renders, showing the spec mockup behind it when one exists. No code change is needed when artwork arrives.
3. `npm run visuals:check` validates the manifest and flags any delivered file whose name matches no id. It runs in CI and in the pre-commit hook.
4. Cowork changes only `status` and `notes` in the manifest. New ids, renamed ids and changed requirements go through this repository, because module code refers to the ids.

## Consequences

- Placeholders appear on staging until artwork arrives, so reviewers always see the full layout.
- Interactive visuals (the state grid, histogram, circuit, Bloch sphere and so on) are designed by Cowork but built by the developer in Svelte. The mockups are the design reference, not the shipped component.
- Spec mockups in `visuals/specs/` are bundled into the staging build so reviewers can see them. Before any publication they should be excluded; the phase 7 integration-readiness review checks this.

## Alternatives considered

- **Cowork builds the interactive components in code**: rejected; the components depend on the simulation engine and its tests, which live here.
- **Drop artwork straight into `static/`**: rejected; there would be no record of what is missing, and nothing to check names against.
