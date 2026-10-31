# ADR 001: Build standalone, in the Axiom-verity.com stack, on a Render static staging site

**Status:** Accepted
**Date:** 2026-10-31
**Deciders:** Sponsor (Bambleweenyltd), with Claude as implementer

## Context

- The simulator will eventually be published on Axiom-verity.com, as one of several future projects hosted there. The sponsor has said publication happens only once the simulator is fully developed and proven.
- The Axiom-verity.com repository (`C:\src\axiomverity`) was reviewed read-only on 31 October 2026. **It must not be changed by this project.** Its relevant facts:
  - SvelteKit on Svelte 5 with runes forced in `vite.config.ts`; all SvelteKit options are passed to the Vite plugin, with no `svelte.config.js`.
  - `@sveltejs/adapter-node` on a Render Node web service; sitewide `prerender = true`; real content never waits for hydration.
  - A Supabase backend exists. The sponsor hopes the simulator will not need it, and the design needs no database.
  - A ratified Labs security policy (`src/docs/v4-labs-security-policy.md`) lets client-only demos ship without gating, rate limits or spend caps.
  - A light-only "Central-Bank / Regulator Publication" design system (`DESIGN.md` at the site root).
  - Formatting: tabs, single quotes, no trailing commas, 100-character lines.
- Sponsor decisions on 31 October 2026: the cyclic phase colour map inside charts is an accepted exception to the single-accent rule; a standalone look and feel is acceptable; no sub-domain for now.

## Decision

1. Build in this repository as a standalone SvelteKit project using the site's framework, versions and formatting conventions. All SvelteKit options live in `vite.config.ts`, as on the site.
2. Use `@sveltejs/adapter-static` (3.x, the line compatible with SvelteKit 2) and prerender every page. On a future move into the site, this becomes the site's adapter-node with no route changes.
3. Use trailing-slash URLs (`trailingSlash = 'always'`), so every page builds as `path/index.html` and any static host serves it without rewrite rules.
4. Stage on a **Render Static Site** at Render's default URL, defined by `render.yaml`. No sub-domain.
5. Copy the site's design tokens into `src/lib/quantum/tokens.css` rather than importing them, so this repository never depends on the site repository.
6. Keep every piece of simulator code under `src/lib/quantum`, so a future move is one folder plus a few route files.
7. Make no network request after page load and use no database, server or secret. The end-to-end tests fail if any page contacts another host.
8. Use a hash-based content security policy written by SvelteKit as a `<meta>` tag, plus `frame-ancestors 'none'` as a Render header.

## Consequences

- A future publication is a route copy into the site's `/labs` section, not a port or an iframe. The integration-readiness review in phase 7 checks this.
- The simulator's Svelte, SvelteKit and Vite versions must be re-checked against the site's before any move.
- The site has no test runner; this repository keeps its own Vitest and Playwright suites, which would not move with the code.
- Trailing-slash URLs differ from the site's default. On a move, the routes adopt the site's setting; nothing else depends on it.
- Node.js: `.nvmrc` pins 26.13.0 (active LTS, released 28 October 2026), used by local development, CI and Render; `engines` sets a floor of 26.12.1, the first Node 26 release with the 20-21 October 2026 security fixes. The site's `package.json` declares only Node 20 or later, so before any move into the site, its Render service's Node version must be checked against the current security release.
- To verify at first deploy: that Render serves `404.html` for unknown paths, and that `autoDeployTrigger: checksPass` waits for the GitHub CI workflow.

## Alternatives considered

- **React and Vite** (design v0.1): rejected once the site was found to be SvelteKit; it would force a second framework or an iframe on publication.
- **Sub-domain such as `quantum.axiom-verity.com`**: rejected by the sponsor for now, because several projects will share the main domain.
- **Developing inside the site repository**: rejected by the sponsor's instruction not to amend it before the simulator is proven.
- **adapter-node for staging**: unnecessary; there is nothing for a server to do, and a static site has no running cost or attack surface.
