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
2. `npm run visuals:sync` (run automatically before `npm run dev` and `npm run build`) copies `visuals/manifest.json` and `visuals/assets/*` into `src/lib/quantum/visuals/`, so the folder that is ported to the site is self-contained. The app's `Visual` component looks for a synced asset at build time. If it is present, the artwork renders. If not, a labelled placeholder renders, showing the spec mockup from `visuals/specs/` behind it when one exists; specs are read only from the hand-off folder and are never copied, so they cannot ship. No code change is needed when artwork arrives. (Amended 31 October 2026 in phase 2; the original version read assets straight from `visuals/` through a `$visuals` alias.)
3. `npm run visuals:check` validates the manifest, flags any delivered file whose name matches no id, and fails if the synced copy is out of date. It runs in CI and in the pre-commit hook.
4. Cowork changes only `status` and `notes` in the manifest. New ids, renamed ids and changed requirements go through this repository, because module code refers to the ids.

5. **Amended 31 October 2026 (brief version 1.1).** Artwork carries no text: words and numbers go in a label sidecar, `assets/<id>.labels.json`, which the app draws as real text over the image (`src/lib/quantum/visuals/labels.ts` and `LabelledAsset.svelte`), because an SVG loaded as an image cannot use the page's fonts. A `style-tile` item is approved before anything else and becomes binding. `visuals/reference/` holds screenshots of the built components, regenerated locally by `npm run visuals:references`, so designs refine what exists. `npm run visuals:check` validates label sidecars.

## Consequences

- Placeholders appear in the local build until artwork arrives, so the full layout is always visible.
- Interactive visuals (the state grid, histogram, circuit, Bloch sphere and so on) are designed by Cowork but built by the developer in Svelte. The mockups are the design reference, not the shipped component.
- Spec mockups in `visuals/specs/` are bundled into the local build so they can be reviewed in place. They are never ported to the site (docs/PORTING.md section 3).

## Alternatives considered

- **Cowork builds the interactive components in code**: rejected; the components depend on the simulation engine and its tests, which live here.
- **Drop artwork straight into `static/`**: rejected; there would be no record of what is missing, and nothing to check names against.
