# Sponsor actions

**Updated:** 4 December 2026. Everything that is waiting on you, in the order that unblocks the most.

## Still open

**A7. Repository link and licence for the Labs entry.** Labs entries link a public GitHub repository; this one is private and has no licence. Making it public is your call and cannot be quietly undone, so the developer has not changed it.
_Reply:_ **make public with Apache-2.0** (matches craft-a-bot), **make public with another licence**, or **stay private** (the entry then needs a different link or none).

**A9. Node version on Render.** In the Render dashboard, check which Node version the site's service uses and send it to the developer. The explorer is tested on Node 26.13.

## Part A: decided 4 December 2026

| #   | Decision                       | Applied                                                                                                                                                                                                                        |
| --- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| A1  | AES wording in module 6        | Confirmed: NIST still rates AES-128 as secure; 256-bit keys advised for long-lived data                                                                                                                                        |
| A2  | Elliptic curves in module 1    | Confirmed: they rest on discrete logarithms, which Shor's algorithm also solves                                                                                                                                                |
| A3  | Source list                    | All 36 sources verified. Proos & Zalka, RFC 8017 and Fermilab were re-read on 4 December. The Mosca paper's full text sits behind a bot check; its abstract and secondary summaries agree, and it is approved on your decision |
| A4  | RSA-2048 estimates             | Module 7 shows about 1,400 to 6,200 logical qubits, about 1 million to 20 million physical qubits and about 8 hours to 5 days, with numbered sources; the two preprints are footnoted                                          |
| A5  | Memory-chart lines             | "A leading supercomputer: El Capitan, about 6 PB" (second on the November 2026 TOP500 list) and "Atoms in the Earth: about 10⁵⁰"                                                                                               |
| A6  | Regulators' dates              | Module 7 now gives NIST's 2030 and 2035 dates and the NCSC's 2028, 2031 and 2035 milestones, as dates for finishing the change, not forecasts                                                                                  |
| A8  | Governance-note links          | No links: the draft Labs entry's four notes stand on their own                                                                                                                                                                 |
| A10 | How reviewers see the explorer | Screen share from your machine, unless you choose a draft port later                                                                                                                                                           |

**The content freeze is in force:** `npm run verify` now fails on any unverified source or uncited figure.

### For later, no answer needed now

- **SvelteKit 3:** move the explorer and the site together, not the explorer first ([hardening-report.md](hardening-report.md)).
- **The site's existing checks:** 156 formatting issues and 587 lint errors are on the site's `main` today.
- **Quarterly review of the estimates:** they fell twentyfold between 2021 and 2025. Next review due March 2027.

## Part B: work that needs people

Each item has a ready pack. The developer triages the results within the week.

| #   | Task                                                                                    | Who                                                 | Time              | Pack                                                  |
| --- | --------------------------------------------------------------------------------------- | --------------------------------------------------- | ----------------- | ----------------------------------------------------- |
| B1  | Book two subject-matter reviewers: a cryptographer and a quantum computing practitioner | You                                                 | —                 | [Review guide](review/sme-review-guide.md)            |
| B2  | Review window 1: findings                                                               | Reviewers                                           | 2 hours each      | Same guide, findings table                            |
| B3  | Three usability walkthroughs with target-audience leaders                               | You or a moderator                                  | 45 minutes each   | [Walkthrough script](review/usability-walkthrough.md) |
| B4  | Screen-reader pass (NVDA or VoiceOver)                                                  | Anyone with a screen reader; ideally a regular user | 90 minutes        | [Checklist](review/screen-reader-checklist.md)        |
| B5  | Review window 2: sign-off, after the fixes                                              | Reviewers                                           | Under 1 hour each | Same guide, sign-off section                          |
| B6  | Your sign-off, then the developer tags v1.0.0                                           | You                                                 | 15 minutes        | [Release notes draft](release-notes/1.0.0.md)         |
| B7  | Decide to publish: the real port, as a draft first                                      | You                                                 | —                 | [Port rehearsal checklist](port-rehearsal.md)         |

B1, B3 and B4 can run at the same time; nothing in Part B now waits on a decision.
