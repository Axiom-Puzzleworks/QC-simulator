# Hardening report

**Date:** 31 October 2026
**Plan:** [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md), phase 7 tasks 3, 4 and 5. The port rehearsal (task 6) has its own report: [port-rehearsal.md](port-rehearsal.md).

These are the automated and developer-run parts of phase 7. The subject-matter reviews, usability walkthroughs, the manual screen-reader pass and the sign-offs (tasks 1, 2 and 7, and part of 3) need people and are not covered here.

## Accessibility (task 3)

A new suite, `tests/e2e/audit.spec.ts`, runs with every `npm run verify`:

- **Keyboard pass, every page.** It tabs through every stop on all nine pages. Each stop must have an accessible name and must look different when focused. Sliders, whose focus ring is drawn on the thumb, are compared as screenshots.
- **Axe in interactive states.** The first-load scans in `smoke.spec.ts` could not see later states, so it also scans:
  - every stage of module 5;
  - a solved playground task;
  - the finished Euclid ladder and the decrypt dial;
  - Grover past its peak;
  - the answered final check.

  These scans run with reduced motion, so they measure settled colours rather than a fade in progress.

- **Phone layout, every page.** At 375px wide, each page must scan clean, and nothing may push it sideways.

The audit found and fixed:

| Finding                                                                                    | Fix                                                                                                 |
| ------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------- |
| Glossary definitions, hidden but still taking space, widened three pages on phones         | Closed definitions now take no space; an open one shifts to stay inside the viewport                |
| The site's 42rem table minimum widened three pages on phones (found in the port rehearsal) | `.qte table { min-width: 0 }`; the local stand-in now copies the site's rule so tests here catch it |
| The clock dial faded its steps in on page load                                             | It animates only when the reader switches between Encrypt and Decrypt                               |

Still to do by hand: a screen-reader pass (NVDA or VoiceOver) through each module.

## Performance (task 4)

**Bundle.** The module page used to load all eight lessons (213 KB of JavaScript, 62 KB compressed) whichever module was open. Each lesson is now loaded on its own page. No KaTeX code ships: maths is turned into MathML at build time, and only KaTeX's class names remain in the markup. Every page's HTML contains its prose, its maths (29 MathML blocks on module 5) and its default chart frames before any script runs (`smoke.spec.ts` and the server-render unit tests).

**Render-blocking styles.** Each module page waited on about ten small stylesheets. Stylesheets under 10 KB are now inlined (`inlineStyleThreshold` in `vite.config.ts`); only the site-wide stylesheet remains a request.

**Layout shift.**

- Charts sized from their measured width scaled up before measurement, then jumped back. They now keep a fixed height.
- The local stand-in's web fonts reflowed headings as they arrived, a shift of 0.2 on module 0. The two fonts used above the fold are now preloaded (`src/hooks.server.ts`, local only: the site loads its own fonts).

**Lighthouse 12.8.2**, production build, all nine pages:

| Profile                                   | Performance | Accessibility | Best practices | First paint | Largest paint | Blocking time | Layout shift |
| ----------------------------------------- | ----------- | ------------- | -------------- | ----------- | ------------- | ------------- | ------------ |
| Desktop                                   | 100 on all  | 100 on all    | 100 on all     | 0.4–0.5 s   | 0.5–0.7 s     | 0 ms          | 0.001–0.002  |
| Mobile (simulated slow 4G, 4× slower CPU) | 92–97       | 100 on all    | 100 on all     | 1.7–2.2 s   | 2.3–3.0 s     | 0–10 ms       | 0.018        |

The plan's targets are performance 90 or more, accessibility 100 and best practices 100, and first paint under 1.5 s on the production build. All are met on desktop. On the simulated slow phone, first paint is about 2 s. The mobile profile doubles as the low-end device test.

## Security and privacy (task 5)

| Check                             | Result                                                                                                                                                                                                                                                                  |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Inline scripts                    | One per page, SvelteKit's start-up script, covered by a hash in the page's content security policy                                                                                                                                                                      |
| Network requests                  | None to any other host after load, on every page (`smoke.spec.ts` fails on any)                                                                                                                                                                                         |
| Storage                           | The explorer stores nothing: no `localStorage`, cookies or IndexedDB. SvelteKit's own router keeps scroll positions in `sessionStorage`                                                                                                                                 |
| `eval` and `new Function`         | None in the shipped JavaScript                                                                                                                                                                                                                                          |
| URLs in the bundle                | XML namespaces, Svelte error-help links, the site's own domain for page metadata, and the citation list's source links. None is fetched                                                                                                                                 |
| `npm audit`, shipped dependencies | 0 vulnerabilities                                                                                                                                                                                                                                                       |
| `npm audit`, all dependencies     | 18 advisories (5 low, 13 moderate), all in development tools: the linter chain and SvelteKit's server-side code, which a static build never runs. Every package is on the newest release of its current major version; the fixes need SvelteKit 3 and new linter majors |

**Recommendation:** move to SvelteKit 3 together with the site, not ahead of it. The two must stay on the same major version for the port to remain a copy, and the site is on SvelteKit 2 today.

## Not yet done

- The content freeze: verified sources for the citation list, and cited figures for the hardware estimates and the two placeholder horizon lines.
- Phase 7 tasks 1, 2 and 7 (reviews and sign-off), and the manual screen-reader pass.
- Tagging v1.0.0, which follows the sign-offs.
