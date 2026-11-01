# Usability walkthrough script

**For:** the moderator of the three phase 7 walkthroughs.
**Plan:** [IMPLEMENTATION_PLAN.md](../IMPLEMENTATION_PLAN.md), phase 7 task 2. **Success criterion:** [DESIGN.md](../DESIGN.md) section 8, item 6: each participant can state LO1, LO4, LO7 and LO9 in their own words afterwards.
**Time needed:** 45 minutes per participant.

## Participants

Three people from the target audience: senior leaders in retail banking with no technical background in cryptography, such as a CRO, COO, a non-executive director or a business-line head. A CISO is acceptable for one of the three, but not for all of them.

Record only a role category (for example "risk executive"), never a name, in the results. The explorer itself collects nothing.

## Set-up (5 minutes)

- A mid-range laptop with a current Chrome or Edge, at normal zoom, with the explorer open on its landing page.
- Screen recording only with the participant's spoken consent. Notes are enough.
- Say: "We are testing the explorer, not you. Please think aloud: say what you expect, what surprises you, and where you would give up. There are no wrong answers."

## Part 1: the executive path (25 minutes)

Ask the participant to go through modules **0, 5 and 7** at their own pace, as they would if a colleague had sent them the link. Do not help unless they are stuck for more than a minute; note every time you do.

Note, for each module:

- time taken;
- where they hesitated, re-read, or clicked something that did nothing;
- anything they said was confusing, too technical, or patronising;
- whether they opened the "Show the maths" panel (not expected);
- any freeze or slowness.

If time allows, ask them to try module 6 (Grover) for five minutes.

## Part 2: recall (10 minutes)

With the explorer closed, ask these questions. Write down the answer in their words. Do not prompt beyond the follow-up shown.

| Outcome | Question                                                   | Follow-up, only if the answer is vague     | A pass sounds like                                                                                                                                                  |
| ------- | ---------------------------------------------------------- | ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| LO1     | "In a sentence, what does RSA rely on to stay secure?"     | "And where does your organisation use it?" | Multiplying primes is easy; splitting the product back is hard. Names at least one use: websites/TLS, cards, signatures, HSMs.                                      |
| LO4     | "Where does a quantum computer's advantage come from?"     | "Is it trying every answer at once?"       | Interference: wrong answers cancel out and the right one is reinforced. Not "it tries everything in parallel".                                                      |
| LO7     | "Does a quantum computer break AES the way it breaks RSA?" | "What would you do about AES?"             | No; it only weakens it (on paper, halves the key length), so AES stays usable and 256-bit keys suit long-lived data. The urgent problem is public-key cryptography. |
| LO9     | "What three things should the board ask for?"              | "Which data comes first?"                  | Cryptographic inventory; crypto-agility; migration to the NIST post-quantum standards, starting with long-lived data.                                               |

Score each answer **pass**, **partial** or **miss**. The criterion is met if all three participants pass all four outcomes. A partial on one outcome by one participant is a fix to triage, not a failure.

## Part 3: debrief (5 minutes)

- "What would you tell a colleague this was for?"
- "Was anything missing that you expected to see?"
- "Would you send it to your board? Why, or why not?"

## Results

Fill in one row per participant and send the table and notes to the developer. Fixes are triaged within the week.

| Participant | Role category | Executive path time | LO1 | LO4 | LO7 | LO9 | Main issues seen |
| ----------- | ------------- | ------------------- | --- | --- | --- | --- | ---------------- |
| P1          |               |                     |     |     |     |     |                  |
| P2          |               |                     |     |     |     |     |                  |
| P3          |               |                     |     |     |     |     |                  |
