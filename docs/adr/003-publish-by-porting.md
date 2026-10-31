# ADR 003: No separate staging; publish by porting into the axiomverity repository

**Status:** Accepted
**Date:** 2026-10-31
**Deciders:** Sponsor (Bambleweenyltd), with Claude as implementer
**Supersedes:** ADR 001 decision 4 (Render Static Site staging) and the Render header in decision 8

## Context

- ADR 001 proposed a Render Static Site to stage this repository for review.
- The sponsor clarified the deployment model on 31 October 2026. `QC-simulator` is the local build environment. The `axiomverity` repository is fully integrated with Render: a push to its `main` publishes to axiom-verity.com automatically.
- The explorer is a set of prerendered pages with no server, database or secret, so the site's existing Render service can serve it unchanged.

## Decision

1. There is no hosted staging for this repository. Development, testing and review run locally (`npm run dev`, or `npm run build` then `npm run preview`). `render.yaml` is removed.
2. GitHub Actions CI stays, but deploys nothing. Amended 31 October 2026 at the sponsor's request to save paid Actions minutes: CI runs only on pull requests that change code and by hand, not on every push. Every push is instead verified locally by the pre-push hook (`npm run verify`), which runs the same checks.
3. Publishing means porting the explorer's code into the `axiomverity` repository and merging to its `main`, following [docs/PORTING.md](../PORTING.md).
4. The explorer will live at `/labs/quantum-threat-explorer` on axiom-verity.com, with each module at `/labs/quantum-threat-explorer/<module-slug>` (sponsor decision, 31 October 2026; PORTING.md section 2). Local routes use the same path.
5. URLs have no trailing slash, matching the site.

## Consequences

- No Render account changes, cost or extra service for this project.
- Reviewers other than the sponsor see the explorer only once it is ported, or by running this repository locally. Section 6 of PORTING.md allows a quiet draft publication on the live domain for that purpose.
- The content security policy in `vite.config.ts` now protects the local build only; the site applies its own headers after the port.
- The pre-port work in PORTING.md section 4 (mirrored URLs, scoped styling, a `SeoHead`-compatible head) becomes part of the implementation plan.

## Alternatives considered

- **Render Static Site staging** (ADR 001): unnecessary once publishing is through the site's own pipeline; it would have added a public URL to maintain.
- **Sub-domain**: already rejected by the sponsor.
