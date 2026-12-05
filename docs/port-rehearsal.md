# Port rehearsal

> **Superseded path (5 December 2026).** This rehearsal ran against the v4 site, where the explorer was to live under `/labs` with a `labs.ts` entry. The v5 site retired Labs; the explorer now lives at `/projects/quantum-threat-explorer` with a `projects.ts` entry. [PORTING.md](PORTING.md) has the current procedure. The record below is kept as it was.

**Date:** 31 October 2026
**Plan:** [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md), phase 7 task 6. **Guide followed:** [PORTING.md](PORTING.md), sections 3 and 5.
**Explorer commit:** this repository at the commit that adds this file.
**Site commit:** `axiomverity` `main` at `db74200` ("Merge pull request #27").

The rehearsal ran in a throwaway local clone of the site, made with `git clone` from the local checkout and with its remote removed so it could not be pushed. **The `axiomverity` repository itself was not changed.** The clone was deleted afterwards.

## Result

**The port works as a copy.** With the two folders copied and four small edits to the site, the site type-checks with no errors, builds, prerenders all nine explorer pages inside the site's masthead and footer, and passes 78 of the explorer's 80 browser tests run against the site's own production server. One test is local-only by design, and the other failure was a fault in a new test, since fixed. The rehearsal found three explorer issues that only the site's styles exposed; all three are fixed in this repository and covered by tests here.

## What was done in the clone

| Step (PORTING.md section 5)          | Change                                                                                                                                                                                                              | Result                                                                                       |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| 1. Copy the folders                  | `src/lib/quantum/` and `src/routes/labs/quantum-threat-explorer/` copied unchanged                                                                                                                                  | No conflicts: neither path exists in the site                                                |
| 2. Labs entry                        | A `quantum-threat-explorer` entry in `src/lib/labs.ts` with `status: 'draft'`                                                                                                                                       | Type-checks. Draft keeps it off the Labs index, sitemap and `llms.txt`                       |
| 3. Sitemap and `llms.txt`            | Not needed while the entry is a draft                                                                                                                                                                               | See "When the entry is published" below                                                      |
| 4. Dependencies and Vite settings    | `comlink` (runtime); `katex` and `mdsvex` (build); in `vite.config.ts`, `extensions: ['.svelte', '.svx']` and `preprocess: [mathsPreprocessor(), mdsvex({ extensions: ['.svx'] })]`; two lines in `.prettierignore` | All resolve; the site's own Tailwind and runes settings are unaffected                       |
| 5. Node version                      | Rehearsed on Node 26.13.0. The site asks only for Node 20 or later and has no `render.yaml` or `.node-version`                                                                                                      | Render runs Node 26 (sponsor, 5 December 2026): compatible; pin 26.12.1 or later at the port |
| 6. `check`, `lint`, `build`, preview | See the next section                                                                                                                                                                                                | Pass, with the site's own pre-existing lint findings unchanged                               |

The two `.prettierignore` lines are:

```
/src/lib/quantum/visuals/manifest.json
/src/lib/quantum/visuals/assets/
```

The draft Labs entry used for the rehearsal had empty `governanceNotes` and the private repository's URL as `repoUrl`. Both need decisions before publishing (open questions 1 and 2).

## Site checks, before and after

| Check           | Site before the port                | Site with the explorer                    | Explorer's share                                       |
| --------------- | ----------------------------------- | ----------------------------------------- | ------------------------------------------------------ |
| `npm run check` | 595 files, 0 errors                 | 685 files, 0 errors                       | 90 files, 0 errors                                     |
| Prettier        | 156 files with style issues         | 156 files with style issues               | None: every ported file passes the site's formatter    |
| ESLint          | 587 errors                          | 587 errors                                | None: the ported files lint clean under the site rules |
| `npm run build` | Needs Supabase settings (see below) | Builds; all nine explorer pages prerender | No explorer warnings in the build log                  |

The site's 156 formatting issues and 587 lint errors exist on its `main` today, independently of the explorer. They are worth a separate look in the site repository, but they are not caused by the port and the port does not add to them.

**Building without the site's credentials.** The site's build reads published rows from Supabase while it prerenders pages such as `/risks`. The rehearsal deliberately did not use the site's real credentials or touch the live database. It used placeholder Supabase values and, in the clone only, `prerender.handleHttpError: 'warn'`, so database pages warned instead of stopping the build. Render has the real values, so the real build needs neither change.

## The explorer's tests against the ported site

The site's production server (`node build/index.js`) served the clone's build, and this repository's Playwright suite ran against it with a separate configuration (everything except the visual, reference and gallery suites, which are local tools).

| Run                                    | Passed | Failed | Notes                                                                                                            |
| -------------------------------------- | ------ | ------ | ---------------------------------------------------------------------------------------------------------------- |
| First, server started without settings | 45     | 35     | The site's masthead needs its Supabase settings at run time; without them hydration stopped on every page        |
| Second, with placeholder settings      | 73     | 7      | Revealed the three explorer issues below                                                                         |
| Final, after the fixes                 | 78     | 2      | The local-only root redirect, and a fault in the new audit test's retry loop (fixed; passes three times running) |

## What the site exposed, and the fixes

1. **Tables widened the page on phones.** The site's stylesheet gives every `table` a `min-width` of 42rem, for its own wide tables inside a scrolling wrapper. The explorer's lesson grid stretched to its widest table, pushing three module pages more than 300px sideways at 375px wide. Fixed in `src/lib/quantum/tokens.css` (`.qte table { min-width: 0 }`). The local stand-in now mirrors the site's rule, so the phone overflow test in `tests/e2e/audit.spec.ts` catches this locally.
2. **A contrast flag during the clock dial's fade-in.** The dial's steps faded in on first load, and the accessibility scan caught them mid-fade. The chords now draw only when the reader switches between Encrypt and Decrypt, as the spec describes, and nothing animates on load.
3. **A sticky masthead over the playground palette.** The site's taller sticky header covered the palette in the drag test. The test now centres the palette before dragging. Readers are unaffected.

Transient colours during the stage strip's 300ms fade were also flagged once; accessibility scans of interactive states now run with reduced motion, so they measure what a reader sees once the fade settles.

## Version alignment

| Package                        | Site (installed) | Explorer | Assessment |
| ------------------------------ | ---------------- | -------- | ---------- |
| `@sveltejs/kit`                | 2.70.1           | 2.70.3   | Patch      |
| `svelte`                       | 5.56.6           | 5.57.3   | Minor      |
| `vite`                         | 8.1.5            | 8.3.5    | Minor      |
| `@sveltejs/vite-plugin-svelte` | 7.2.0            | 7.3.1    | Minor      |
| `typescript`                   | 6.0.3            | 6.0.3    | Same       |

The site uses `@sveltejs/adapter-node` with a sitewide `prerender = true`; the explorer uses `adapter-static` locally. That difference does not matter: the explorer's pages prerender in both, and its root-level files (adapter, root layout, security policy) are local stand-ins that are not ported.

## Questions for the sponsor: answered

1. **Repository link.** The repository is public under Apache-2.0, so the Labs entry links it (4 December 2026).
2. **Governance notes.** The notes carry no links and stand on their own (4 December 2026).
3. **Node version on Render.** Render runs Node 26 (5 December 2026). At the port, pin the site to 26.12.1 or later, for example with a `.node-version` file, so a security floor is guaranteed.

## When the entry is published

Changing `status` to `published` lists the landing page in the Labs index, `sitemap.xml` and `llms.txt` automatically. The eight module pages are not Labs entries, so they need adding to the static list in `src/routes/sitemap.xml/+server.ts` (PORTING.md section 5, step 3).

## Checklist for the real port

1. Copy `src/lib/quantum/` and `src/routes/labs/quantum-threat-explorer/` from a commit where `npm run verify` passes here.
2. Add `comlink` to `dependencies`, and `katex` and `mdsvex` to `devDependencies`, at this repository's versions.
3. In `vite.config.ts`, import `mdsvex` and `mathsPreprocessor` from `./src/lib/quantum/build/maths.ts`, and add `extensions` and `preprocess` to the `sveltekit()` options as above.
4. Add the two `.prettierignore` lines.
5. Add the Labs entry with `status: 'draft'`, after open questions 1 and 2 are settled.
6. Run `npm run check` and `npm run build` with the real environment, then preview `/labs/quantum-threat-explorer` and two module pages.
7. Merge to `main`. Check the draft on the live domain, then publish with the sitemap additions.
