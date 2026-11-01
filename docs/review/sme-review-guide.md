# Subject-matter review guide

**For:** the two reviewers in phase 7 (one cryptographer, one quantum computing practitioner).
**Plan:** [IMPLEMENTATION_PLAN.md](../IMPLEMENTATION_PLAN.md), phase 7 tasks 1 (review window 1) and 7 (window 2, sign-off).
**Time needed:** about two hours for window 1, under an hour for window 2.

## What you are reviewing

Quantum Threat Explorer is a short, interactive course for senior leaders in retail banking: CEOs, CROs, CISOs and board members. It has eight modules (about 35 minutes in all). It explains, in plain English, why a large quantum computer would break RSA and elliptic-curve cryptography, why it only weakens AES, and what a bank should do. Two simulations run in the browser: Shor's algorithm factoring N = 15 on 8 simulated qubits, and Grover's algorithm searching a 4- to 12-bit toy key.

Every module has a plain-English layer and an optional **maths layer** (the "Show the maths" panel). Please review both.

We are asking you to check that nothing is **wrong** and nothing is **misleading by simplification**. The audience is not technical, so simplifications are deliberate. A simplification is fine if a specialist would accept it as a fair summary; it is a finding if it would lead a board member to a wrong decision.

## How to see it

One of these, as the sponsor arranges:

- **On the sponsor's machine,** run locally or by screen share.
- **On a draft page** on axiom-verity.com, reachable by direct link only (if the sponsor chooses an early draft port).

The executive path is modules 0, 5 and 7. Please review all eight.

## Findings

Record each finding in the table at the end, or send the same columns by email. Severity:

- **Error:** factually or mathematically wrong. Must be fixed before launch.
- **Misleading:** true but likely to be misread by the audience. Should be fixed before launch.
- **Suggestion:** wording, emphasis, or a better example. Fixed if time allows.

## What to check, module by module

The numbers in the simulations are pinned by automated tests against the project specification, so you do not need to re-derive them. The prose and maths layers are where errors could hide.

| Module | Title                                      | Please look especially at                                                                                                                                                                                                                                                                                                                                                                         |
| ------ | ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0      | Why you are here                           | The description of harvest-now-decrypt-later and Mosca's inequality. The explorer deliberately never gives a date for a capable quantum computer: is that the right call?                                                                                                                                                                                                                         |
| 1      | Locks made of numbers                      | "Each extra digit makes the search about three times longer" (trial division, √10). The list of where RSA and elliptic curves live in a bank (TLS, EMV cards, code signing, HSM key wrapping, staff identity). The maths layer: Euler's theorem and the CRT remark.                                                                                                                               |
| 2      | Your own tiny RSA key                      | N = 15, e = 3, d = 3. "Real keys" paragraph: e = 65537, OAEP and PSS, about 2,000 steps with repeated squaring.                                                                                                                                                                                                                                                                                   |
| 3      | Meet the qubit                             | The Bloch-sphere and Born-rule statements, the interference demo (H, P(φ), H), and the claim that interference, not "trying every answer at once", is the source of the speed-up.                                                                                                                                                                                                                 |
| 4      | Building circuits                          | Gates as unitaries, measurement as the only irreversible step, and the bit-ordering convention (qubit k counts 2^k).                                                                                                                                                                                                                                                                              |
| 5      | Breaking the key: Shor's algorithm         | The eight-step walk-through for a = 7. The 75% success rate when multiples of a candidate period are tested (50% with direct convergents only). The Legendre condition in the maths layer. The note that modular exponentiation is applied as a permutation in the simulation and is the most expensive part on real hardware.                                                                    |
| 6      | Shrinking the haystack: Grover's algorithm | **The AES wording.** The lesson says AES-128 "drops to the strength of a 64-bit key, so 256-bit keys are the prudent choice for long-lived data". Several authorities treat AES-128 as still acceptable because Grover parallelises poorly and needs very long serial runs. Is the current wording fair, or should it be softened? Also the sin²((2k+1)θ) formula and the parallelisation remark. |
| 7      | The scale wall and what to do              | The memory figures (16 bytes per amplitude; RSA-2048 at about 6,144 qubits in this simulator's 3n layout, a byte count with 1,851 digits). The published resource estimates for RSA-2048, once cited. The three board actions (inventory, crypto-agility, migration to ML-KEM and ML-DSA, long-lived data first). The remark on hybrid deployments.                                               |

The glossary (the dotted-underlined terms) is also in scope.

## Sources

Every factual claim carries a source marker. A marker that reads **[source to be verified]** has a source chosen but not yet confirmed by the sponsor. If you know a better source for any claim, please say so.

## Findings table

| #   | Reviewer | Module | Where (heading or panel) | Severity | Finding | Suggested fix |
| --- | -------- | ------ | ------------------------ | -------- | ------- | ------------- |
| 1   |          |        |                          |          |         |               |

## Sign-off (window 2)

After the fixes from window 1, please confirm one of:

- **Signed off:** no errors or misleading statements remain.
- **Signed off with notes:** only suggestions remain.
- **Not signed off:** with the findings that block it.

Sign-offs are recorded in [release-notes/1.0.0.md](../release-notes/1.0.0.md).
