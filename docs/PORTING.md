# Porting Quantum Threat Explorer into Axiom-verity.com

**Status:** v0.3, 31 October 2026. URL decided: `/labs/quantum-threat-explorer` (section 2). Rehearsed: [port-rehearsal.md](port-rehearsal.md), with a ready-to-apply checklist.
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

The site keeps working software under `/labs`. Each entry in its `$lib/labs.ts` has a page at `/labs/<slug>`, and a static route at that path takes precedence over the generic entry page (the site already relies on this for `/labs/asd-ste-formatter`). Several future projects will live on the same domain, so a predictable `/labs/<project>/` prefix keeps them apart.

| Option                                          | Landing page                    | A module page                                    | Assessment                                                                                                                                  |
| ----------------------------------------------- | ------------------------------- | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------- |
| **A. `/labs/quantum-threat-explorer`** (chosen) | `/labs/quantum-threat-explorer` | `/labs/quantum-threat-explorer/breaking-the-key` | Fits the Labs convention and the project name; leaves room for sibling projects. Long, but descriptive in search results and link previews. |
| B. `/labs/quantum`                              | `/labs/quantum`                 | `/labs/quantum/breaking-the-key`                 | Short and memorable. Ambiguous if a second quantum project, such as a post-quantum migration tool, joins Labs later.                        |
| C. `/quantum-threat-explorer`                   | `/quantum-threat-explorer`      | `/quantum-threat-explorer/breaking-the-key`      | Top-level. Breaks the Labs pattern and the site's rule that new sections stay out of the main structure unless promoted.                    |

**Decision (sponsor, 31 October 2026): option A.** The module slugs (`why-you-are-here` to `the-scale-wall`) follow the prefix directly, with no `/modules/` segment.

This repository's routes live under the same path, so the local address matches production exactly: `http://localhost:5173/labs/quantum-threat-explorer`. The local root `/` redirects there.

## 3. What moves, and what stays

Files that are **not** ported say so in a comment at their top ("LOCAL STAND-IN" or "LOCAL ONLY").

| In this repository                                                           | At port time                            | Notes                                                                                                                                                                     |
| ---------------------------------------------------------------------------- | --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/lib/quantum/`                                                           | Copied to the site's `src/lib/quantum/` | Engine, worker, components, content, tokens, and the synced visuals manifest and artwork. Self-contained.                                                                 |
| `src/routes/labs/quantum-threat-explorer/`                                   | Copied to the same path in the site     | The explorer's layout, landing page and module pages.                                                                                                                     |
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

1. **Mirror the production URL locally.** Done in phase 2: routes live under `src/routes/labs/quantum-threat-explorer/`, and `/` redirects there.
2. **Match the site's URL style.** No trailing slash. Done on 31 October 2026.
3. **Scope all styling.** Done in phase 2. The explorer's tokens are declared on its `.qte` root element, not `:root`; its own classes are prefixed `qte-`; and it uses the site's shared layout classes (`.page`, `.hero`, `.section`, `.panel`, `.callout`, `.card`, `.button`, `.eyebrow`, `.mono`) without redefining them. Locally those come from `site-standin.css`. An end-to-end test checks that no explorer token reaches `body`.
4. **How the explorer sits in the site's chrome. Decided (sponsor, 31 October 2026): inside the site's own masthead, breadcrumb and footer.** No layout reset. The explorer's layout nests inside the site's root layout, exactly as it does inside the local stand-in, so the site's navigation stays available on every explorer page.
5. **Use a head component with the site's `SeoHead` interface.** Done in phase 2: explorer pages import `$lib/components/SeoHead.svelte`, a local stand-in with the site's path and props.
6. **Keep dependencies and versions aligned** with the site: Svelte, SvelteKit, Vite, fonts. Added so far: `comlink` (runtime), and `mdsvex` and `katex` (build only). The site's `vite.config.ts` needs the same two preprocess steps, in this order: `mathsPreprocessor()` from `$lib/quantum/build/maths.ts`, then `mdsvex({ extensions: ['.svx'] })`, plus `'.svx'` in `extensions`.
7. **No network requests and no database use.** Enforced by the end-to-end tests.
8. **The Web Worker.** The simulation runs in a module worker created with `new Worker(new URL(...), { type: 'module' })`, which the site's Vite build bundles without configuration. If the site ever sends a content security policy for these pages, it must allow `worker-src 'self'`.

## 5. Changes made in the site repository at port time

None of these happens before the sponsor decides to publish.

1. Copy the folders in section 3.
2. Add a `labs.ts` entry for the explorer with `status: 'draft'` and its governance notes, linking to the site's existing glossary, risk and control entries where they exist.
3. Add the module pages to the static list in the site's `sitemap.xml` route, and a line to `llms.txt`.
4. Add the dependencies the explorer needs to the site's `package.json`, the mdsvex settings to its `vite.config.ts`, and two lines to its `.prettierignore` for the generated visuals manifest and artwork (exact lines in [port-rehearsal.md](port-rehearsal.md)).
5. Pin the site's Node version to 26.12.1 or later, for example with a `.node-version` file. Render runs Node 26 (sponsor, 5 December 2026), but the site's `package.json` asks only for 20 or later, so nothing yet guarantees the October 2026 security fixes.
6. Run the site's own `npm run check`, `npm run lint` and `npm run build`, then preview locally.
7. Merge to `main`. Render publishes it.

**Site facts confirmed by the rehearsal.** The site runs on `@sveltejs/adapter-node` with a sitewide `prerender = true`, so the explorer's pages prerender there as they do here. Its global stylesheet gives every table a 42rem minimum width; the explorer overrides that inside `.qte`, and the local stand-in mirrors the rule so tests here catch similar issues. The site's build and its masthead need its Supabase settings, which Render has.

## 6. Publishing in two steps

The site's Labs entries have a `draft` status: a draft page is reachable by direct link but not listed on the Labs index, the sitemap or `llms.txt`. The first merge can therefore publish the explorer quietly, as a draft, for a final check on the live domain. Changing the entry to `published` in a second small merge lists it.

To withdraw it, revert the merge commit on the site's `main`.
