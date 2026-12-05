# Porting Quantum Threat Explorer into Axiom-verity.com

**Status:** v0.5, 5 December 2026. Published at https://axiom-verity.com/projects/quantum-threat-explorer from tag `v1.0.2` (section 7). Rehearsed against the v4 site: [port-rehearsal.md](port-rehearsal.md).
**Decision record:** [ADR 003](adr/003-publish-by-porting.md)

## 1. How publishing works

There are two repositories and one deployment pipeline.

| Repository                | Role                                                                                 | Deploys?                                                                                      |
| ------------------------- | ------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------- |
| `QC-simulator` (this one) | The build environment. All development, testing and review happen here, run locally. | No. Every push is verified locally first; nothing is hosted.                                  |
| `axiomverity`             | The live site.                                                                       | Yes. A push to its `main` is built and published to axiom-verity.com automatically by Render. |

So publishing the explorer means one thing: **porting its code into the `axiomverity` repository and merging to `main`.** No separate hosting, staging service, database or Render configuration is needed. The site's existing Render service, which already prerenders static pages, serves the explorer's pages like any other page.

The site has no test runner. This repository's tests are therefore the quality gate: the port happens only from a commit where every check here passes.

## 2. The URL

The v5 site (November 2026) retired Labs. Its research work now sits in one registry, `$lib/projects.ts`, listed at `/projects`. `/labs` and `/labs/*` answer with a 301 to `/projects`, so the explorer cannot live there.

**Decision (sponsor, 5 December 2026): `/projects/quantum-threat-explorer`.** The landing page is `/projects/quantum-threat-explorer` and each module follows the prefix directly, with no `/modules/` segment, for example `/projects/quantum-threat-explorer/breaking-the-key`.

The registry entry sets `home` to the landing page. With `home` set, `/projects` links straight to the explorer and the site generates no `/projects/[slug]` page for it, so the explorer's static routes never collide with the generic entry page. The explorer was never public at `/labs/quantum-threat-explorer`, so no redirect is needed.

`/projects` is in the site's Research section, so every explorer page gets the Research sub-nav under the masthead.

This repository's routes live under the same path, so the local address matches production exactly: `http://localhost:5173/projects/quantum-threat-explorer`. The local root `/` redirects there.

The earlier `/labs` options and the 31 October decision are in this file's git history and in [port-rehearsal.md](port-rehearsal.md).

## 3. What moves, and what stays

Files that are **not** ported say so in a comment at their top ("LOCAL STAND-IN" or "LOCAL ONLY").

| In this repository                                                           | At port time                            | Notes                                                                                                                                                                     |
| ---------------------------------------------------------------------------- | --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/lib/quantum/`                                                           | Copied to the site's `src/lib/quantum/` | Engine, worker, components, content, tokens, and the synced visuals manifest and artwork. Self-contained.                                                                 |
| `src/routes/projects/quantum-threat-explorer/`                               | Copied to the same path in the site     | The explorer's layout, landing page and module pages.                                                                                                                     |
| `src/routes/+layout.svelte`, `+page.ts`, `+error.svelte`, `site-standin.css` | **Not copied**                          | Local stand-ins for the site's masthead, footer, error page and global stylesheet.                                                                                        |
| `src/lib/components/SeoHead.svelte`                                          | **Not copied**                          | Local stand-in with the same path and props as the site's real component, so explorer pages need no change.                                                               |
| `src/routes/dev/`                                                            | **Not copied**                          | The component gallery: a local development page outside the ported path.                                                                                                  |
| `visuals/` (brief, manifest, assets, specs, drafts)                          | **Not copied**                          | The Cowork hand-off. `npm run visuals:sync` copies the manifest and finished artwork into `src/lib/quantum/visuals/`; spec mockups are never copied, so they cannot ship. |
| `static/` (favicon, robots.txt)                                              | **Not copied**                          | The site has its own.                                                                                                                                                     |
| `vite.config.ts` content security policy                                     | **Not copied**                          | The site sets its own headers.                                                                                                                                            |
| `vite.config.ts` mdsvex settings                                             | Added to the site's `vite.config.ts`    | Or the lessons are converted to the site's typed-static pattern instead.                                                                                                  |
| `tests/`, `scripts/`, `docs/`, `.github/`                                    | **Stay here**                           | The site has no test runner; checks run here before every port.                                                                                                           |

## 4. Work in this repository that makes the port a copy

These are scheduled in the implementation plan and tracked there.

1. **Mirror the production URL locally.** Done in phase 2 and moved on 5 December 2026: routes live under `src/routes/projects/quantum-threat-explorer/`, and `/` redirects there.
2. **Match the site's URL style.** No trailing slash. Done on 31 October 2026.
3. **Scope all styling.** Done in phase 2. The explorer's tokens are declared on its `.qte` root element, not `:root`; its own classes are prefixed `qte-`; and it uses the site's shared layout classes (`.page`, `.hero`, `.section`, `.panel`, `.callout`, `.card`, `.button`, `.eyebrow`, `.mono`) without redefining them. Locally those come from `site-standin.css`, which mirrors the v5 template (paper ground, letterhead hero, hairline-separated sections, one 3px radius, Inter and Newsreader at 400 and 600 only, Latin subset). An end-to-end test checks that no explorer token reaches `body`.
4. **How the explorer sits in the site's chrome. Decided (sponsor, 31 October 2026): inside the site's own masthead, breadcrumb and footer.** On the v5 site the masthead is sticky, a 4px navy rule over a 64px bar, with the Research section's 44px sub-nav beneath it; the local stand-in uses the same heights. No layout reset. The explorer's layout nests inside the site's root layout, exactly as it does inside the local stand-in, so the site's navigation stays available on every explorer page.
5. **Use a head component with the site's `SeoHead` interface.** Done in phase 2: explorer pages import `$lib/components/SeoHead.svelte`, a local stand-in with the site's path and props.
6. **Keep dependencies and versions aligned** with the site: Svelte, SvelteKit, Vite, fonts. Added so far: `comlink` (runtime), and `mdsvex` and `katex` (build only). The site's `vite.config.ts` needs the same two preprocess steps, in this order: `mathsPreprocessor()` from `$lib/quantum/build/maths.ts`, then `mdsvex({ extensions: ['.svx'] })`, plus `'.svx'` in `extensions`.
7. **No network requests and no database use.** Enforced by the end-to-end tests.
8. **The Web Worker.** The simulation runs in a module worker created with `new Worker(new URL(...), { type: 'module' })`, which the site's Vite build bundles without configuration. If the site ever sends a content security policy for these pages, it must allow `worker-src 'self'`.

## 5. Changes made in the site repository at port time

None of these happens before the sponsor decides to publish. Work on a branch and pull request; the site's `main` deploys automatically.

1. Copy the folders in section 3, unchanged, from a tagged commit where `npm run verify` passes here.
2. Add `comlink` to the site's `dependencies` and `katex` and `mdsvex` to its `devDependencies`. Do not upgrade the site's Svelte, SvelteKit or Vite.
3. Add the mdsvex settings inside `sveltekit({...})` in the site's `vite.config.ts` (the site has no `svelte.config.js`), and two lines to its `.prettierignore` for the generated visuals manifest and artwork (exact lines in [port-rehearsal.md](port-rehearsal.md)).
4. Add a `projects.ts` entry with `kind: 'instrument'`, `stage: 'live'`, `home: '/projects/quantum-threat-explorer'` and `status: 'draft'`. The draft is in [projects-entry-draft.md](projects-entry-draft.md). No navigation entry and no redirect.
5. Run the site's own `npm run check`, `npm run lint` and a build, then preview locally. Run this repository's end-to-end suite against the site preview.
6. Merge to `main`. Render publishes it.

The site's Node version is already pinned to 26 (`.node-version`).

**Site facts confirmed by the rehearsal.** The site runs on `@sveltejs/adapter-node` with a sitewide `prerender = true`, so the explorer's pages prerender there as they do here. Its global stylesheet gives every table a 42rem minimum width; the explorer overrides that inside `.qte`, and the local stand-in mirrors the rule so tests here catch similar issues. The site's build and its masthead need its Supabase settings, which Render has.

## 6. Publishing in two steps

A `draft` projects entry is reachable by direct link but not listed on `/projects`, the sitemap or `llms.txt`. The first merge therefore publishes the explorer quietly, for a final check on the live domain. A second small merge sets the entry to `published` and adds the landing page and the eight module pages to the `staticRoutes` list in the site's `sitemap.xml` route. `llms.txt` lists the landing page automatically from the entry's `home`.

To withdraw it, revert the merge commit on the site's `main`.

## 7. Publication record

Published on 5 December 2026 from tag `v1.0.2`, in two merges to the `axiomverity` repository's `main`:

| Step                                          | Site merge commit |
| --------------------------------------------- | ----------------- |
| Draft: code, dependencies, config and entry   | `2d89dd2`         |
| Published: entry listed, nine sitemap entries | `2d5cd0e`         |

Live addresses: the landing page at https://axiom-verity.com/projects/quantum-threat-explorer and each module at `https://axiom-verity.com/projects/quantum-threat-explorer/<module>`.

This repository stays the build environment and source of truth. A later change is made and verified here, tagged, then copied across unchanged as a fresh pull request to the site, replacing `src/lib/quantum/` and `src/routes/projects/quantum-threat-explorer/` and moving the explorer's sitemap `lastmod` dates.
