# Porting Quantum Threat Explorer into Axiom-verity.com

**Status:** v0.1, 31 October 2026. The URL in section 2 is a recommendation awaiting the sponsor's decision.
**Decision record:** [ADR 003](adr/003-publish-by-porting.md)

## 1. How publishing works

There are two repositories and one deployment pipeline.

| Repository                | Role                                                                                 | Deploys?                                                                                      |
| ------------------------- | ------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------- |
| `QC-simulator` (this one) | The build environment. All development, testing and review happen here, run locally. | No. CI checks every push; nothing is hosted.                                                  |
| `axiomverity`             | The live site.                                                                       | Yes. A push to its `main` is built and published to axiom-verity.com automatically by Render. |

So publishing the explorer means one thing: **porting its code into the `axiomverity` repository and merging to `main`.** No separate hosting, staging service, database or Render configuration is needed. The site's existing Render service, which already prerenders static pages, serves the explorer's pages like any other page.

The site has no test runner. This repository's tests are therefore the quality gate: the port happens only from a commit where every check here passes.

## 2. The URL

The site keeps working software under `/labs`. Each entry in its `$lib/labs.ts` has a page at `/labs/<slug>`, and a static route at that path takes precedence over the generic entry page (the site already relies on this for `/labs/asd-ste-formatter`). Several future projects will live on the same domain, so a predictable `/labs/<project>/` prefix keeps them apart.

| Option                                               | Landing page                    | A module page                                    | Assessment                                                                                                                                  |
| ---------------------------------------------------- | ------------------------------- | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------- |
| **A. `/labs/quantum-threat-explorer`** (recommended) | `/labs/quantum-threat-explorer` | `/labs/quantum-threat-explorer/breaking-the-key` | Fits the Labs convention and the project name; leaves room for sibling projects. Long, but descriptive in search results and link previews. |
| B. `/labs/quantum`                                   | `/labs/quantum`                 | `/labs/quantum/breaking-the-key`                 | Short and memorable. Ambiguous if a second quantum project, such as a post-quantum migration tool, joins Labs later.                        |
| C. `/quantum-threat-explorer`                        | `/quantum-threat-explorer`      | `/quantum-threat-explorer/breaking-the-key`      | Top-level. Breaks the Labs pattern and the site's rule that new sections stay out of the main structure unless promoted.                    |

The module slugs (`why-you-are-here` to `the-scale-wall`) are already chosen and appear after the prefix. The current local `/modules/` segment is dropped.

Once the prefix is decided, this repository's routes move under it, so the local address matches production exactly: for option A, `http://localhost:5173/labs/quantum-threat-explorer`.

## 3. What moves, and what stays

| In this repository                                           | At port time                                                                | Notes                                                                                |
| ------------------------------------------------------------ | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `src/lib/quantum/`                                           | Copied to the site's `src/lib/quantum/`                                     | The whole engine, components, content and tokens. One folder.                        |
| `src/routes/labs/<slug>/` (after the move in section 4)      | Copied to the same path in the site                                         | The landing page and module pages.                                                   |
| `src/routes/+layout.svelte`, `+page.svelte`, `+error.svelte` | **Not copied**                                                              | The local stand-in shell. The site provides its own masthead, footer and error page. |
| `visuals/assets/`                                            | Delivered files move into `src/lib/quantum/visuals/assets/` before the port | The `$visuals` alias is local only.                                                  |
| `visuals/specs/`, `drafts/`, `BRIEF.md`, `manifest.json`     | **Not copied**                                                              | Design hand-off material. Spec mockups must not ship.                                |
| `static/` (favicon, robots.txt)                              | **Not copied**                                                              | The site has its own.                                                                |
| `vite.config.ts` content security policy                     | **Not copied**                                                              | The site sets its own headers.                                                       |
| `vite.config.ts` mdsvex settings                             | Added to the site's `vite.config.ts`                                        | Or the lessons are converted to the site's typed-static pattern instead.             |
| `tests/`, `scripts/`, `docs/`, `.github/`                    | **Stay here**                                                               | The site has no test runner; checks run here before every port.                      |

## 4. Work in this repository that makes the port a copy

These are scheduled in the implementation plan and tracked there.

1. **Mirror the production URL locally.** Move the routes under `src/routes/labs/<slug>/`, with `/` redirecting there, once section 2 is decided.
2. **Match the site's URL style.** No trailing slash. Done on 31 October 2026.
3. **Scope all styling.** The site and this repository both use class names such as `.page`, `.hero` and `.section`. The explorer's styles must apply only inside a root element (for example `.qte`), never to `body` or bare headings, or the port would restyle the whole site.
4. **Choose how the explorer sits in the site's chrome.** Either inside the site's masthead and footer, which is the default, or as a full-screen standalone experience using a SvelteKit layout reset (`+layout@.svelte`). The sponsor has accepted a standalone look, so both are open; decide before phase 3 builds the module shell.
5. **Use a head component with the site's `SeoHead` interface**, so the port is a one-line import change.
6. **Keep dependencies and versions aligned** with the site: Svelte, SvelteKit, Vite, fonts. Record any added dependency (mdsvex, KaTeX, Comlink) in the port checklist.
7. **No network requests and no database use.** Already enforced by the end-to-end tests.

## 5. Changes made in the site repository at port time

None of these happens before the sponsor decides to publish.

1. Copy the folders in section 3.
2. Add a `labs.ts` entry for the explorer with `status: 'draft'` and its governance notes, linking to the site's existing glossary, risk and control entries where they exist.
3. Add the module pages to the static list in the site's `sitemap.xml` route, and a line to `llms.txt`.
4. Add the dependencies the explorer needs to the site's `package.json`, and the mdsvex settings to its `vite.config.ts`.
5. Check the Node version the site's Render service uses against the current security release. This repository requires Node 26.12.1 or later; the site's `package.json` asks only for 20 or later.
6. Run the site's own `npm run check`, `npm run lint` and `npm run build`, then preview locally.
7. Merge to `main`. Render publishes it.

## 6. Publishing in two steps

The site's Labs entries have a `draft` status: a draft page is reachable by direct link but not listed on the Labs index, the sitemap or `llms.txt`. The first merge can therefore publish the explorer quietly, as a draft, for a final check on the live domain. Changing the entry to `published` in a second small merge lists it.

To withdraw it, revert the merge commit on the site's `main`.
