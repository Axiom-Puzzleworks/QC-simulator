# Sponsor actions

**Updated:** 1 November 2026. Everything that is waiting on you, in the order that unblocks the most. Part A is decisions you can make from this page; most need only a one-word answer. Part B is work that needs other people.

**To answer Part A in one go,** reply with the item numbers and your choices, for example: "A1 yes, A2 yes, A3 approve all, A4 yes, A5 yes, A6 make public + MIT, …". The developer then applies everything in one pass.

## Part A: decisions (about 30 minutes)

### Content (unblocks the content freeze)

**A1. AES wording in module 6. Already changed; confirm or revert.**
The lesson said AES-128 "drops to the strength of a 64-bit key". NIST says the opposite in practice: "AES 128 will remain secure for decades to come" (PQC FAQ), and its final IR 8547 (October 2026) keeps AES-128 approved. Grover's search must run as one very long sequence and does not split well across machines. The lesson, the effective-bits gauge (AES-128 now reads "still approved by NIST") and learning outcome LO7 in DESIGN.md now say: on paper AES-128 keeps 64 bits, in practice NIST rates it secure, and some agencies (Germany's BSI) advise 256-bit keys for long-lived data.
_Reply:_ **confirm** or **revert**.

**A2. Elliptic curves in module 1. Already changed; confirm or revert.**
The takeaway said every system using RSA _or elliptic curves_ "inherits that single assumption", that factoring is hard. Elliptic curves rest on a different problem (discrete logarithms), which Shor's algorithm also solves. It now says so.
_Reply:_ **confirm** or **revert**.

**A3. Approve the source list.**
[content/citations.json](../src/lib/quantum/content/citations.json) now holds 36 sources, each with the claims it supports and the date it was read: Shor, Grover, NIST FIPS 203 and 204, NIST IR 8547, NCSC, BSI, the RFCs, EMVCo and the RSA-2048 estimates. Lessons carry 16 source markers, which read "[source to be verified]" until you approve. The specification's 17 weaker sources (blogs, aggregators, off-topic papers) are set aside under `dropped`, each with the reason.
Four sources could not be fully read automatically. Please open each in a browser and check the claim shown:

- `mosca-2018`: that the paper states the x + y > z rule (only the abstract was readable).
- `proos-zalka-2003`: that Shor's algorithm extends to elliptic curves.
- `rfc-8017`: OAEP and PSS padding.
- `fermilab-atoms-earth`: about 10⁴⁹ to 10⁵⁰ atoms in the Earth.

_Reply:_ **approve all**, or approve all except the ids you name.

**A4. Approve the RSA-2048 estimates (module 7).**
Proposed in [content/estimates.json](../src/lib/quantum/content/estimates.json) (`proposed`), from Gidney and Ekerå 2021 and Gidney 2025:

| Row                           | Now            | Proposed                      |
| ----------------------------- | -------------- | ----------------------------- |
| Logical qubits                | thousands, TBC | about 1,400 to 6,200          |
| Physical qubits, surface code | millions, TBC  | about 1 million to 20 million |
| Running time                  | TBC            | about 8 hours to 5 days       |

Newer preprints claim far fewer physical qubits with other kinds of error correction: under 100,000 (Pinnacle, 2026) and about 23,000 cat qubits (Alice & Bob, 28 October 2026). Neither is peer-reviewed.
_Reply:_ **approve**, and **footnote** or **no footnote** for the two preprints.

**A5. Approve the memory-chart lines (module 7).**

- "Largest supercomputer" becomes **"El Capitan, a leading supercomputer: about 6 PB"**. El Capitan is no longer first: the June 2026 leader publishes no memory figure.
- "Atoms in the Earth" becomes **about 10⁵⁰**, once A3's Fermilab check is done.

_Reply:_ **approve** or **change**.

**A6. Add the regulators' dates to module 7?** _Optional._
Both are now final and board-relevant:

- NIST IR 8547 deprecates RSA and elliptic curves after 2030 and disallows them after 2035.
- The UK NCSC sets milestones for 2028, 2031 and 2035.

At the moment the explorer deliberately gives no dates.
_Reply:_ **add** or **leave out**.

### Publishing (unblocks the real port)

**A7. Repository link for the Labs entry.**
Labs entries link a public GitHub repository, and this one is private with no licence.
_Reply:_ one of:

- **make public**, with a licence (Apache-2.0 matches craft-a-bot);
- **stay private**, and the entry gets a different link or none (the site's type then needs a small change).

**A8. Governance-note links.**
The site has no glossary, risk or control entries about quantum or post-quantum cryptography. The draft entry ([labs-entry-draft.md](labs-entry-draft.md)) has four notes without links, which the site allows.
_Reply:_ **no links** or **add site entries first**.

**A9. Node version on Render.**
In the Render dashboard, check which Node version the site's service uses and tell the developer. The explorer is tested on Node 26.13.

**A10. How reviewers will see the explorer.**
_Reply:_ one of:

- **screen share** from your machine;
- **local**: a reviewer runs it, which needs Node and the repository;
- **draft port**: a direct-link-only Labs page on axiom-verity.com. This is the easiest for reviewers, and it is a site merge.

### For later, no answer needed now

- **SvelteKit 3:** move the explorer and the site together, not the explorer first ([hardening-report.md](hardening-report.md)).
- **The site's existing checks:** 156 formatting issues and 587 lint errors are on the site's `main` today.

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

B1, B3 and B4 can run at the same time. B2 needs A3 to A5 first, so that reviewers see cited figures.
