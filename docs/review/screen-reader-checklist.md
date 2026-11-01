# Screen-reader checklist

**Plan:** [IMPLEMENTATION_PLAN.md](../IMPLEMENTATION_PLAN.md), phase 7 task 3, the manual part. The automated part (axe on every page and state, a full keyboard pass, phone layouts) passes; see [hardening-report.md](../hardening-report.md).
**Time needed:** about 90 minutes for one screen reader.

Use one pairing, ideally both:

- **NVDA** (free, Windows) with Chrome or Firefox.
- **VoiceOver** (built in, macOS) with Safari.

Turn on "reduce motion" in the operating system for one pass and leave it off for the other, if there is time.

For every page, check the general items, then the page's own items. Note anything that is announced wrongly, twice, not at all, or in a confusing order.

## Every page

- [ ] The page title is announced on arrival and names the module.
- [ ] Heading navigation (H in NVDA, VO+Cmd+H) gives a sensible outline: one level-1 heading, then sections.
- [ ] Landmarks: the site's navigation, the main content and the footer are distinct.
- [ ] Each glossary term (dotted underline) can be opened from the keyboard, and its definition is read.
- [ ] "Show the maths" announces as a collapsed button; when opened, the maths is read as maths (MathML), not as a string of symbols.
- [ ] Each self-check question is read as a group with its options; after answering, the explanation is announced without moving focus.
- [ ] The previous and next module links say where they go.

## Page by page

| Page                     | Check                                                                                                                                                             |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Landing                  | The module list reads as a list, with each module's title, time and summary.                                                                                      |
| 0 Why you are here       | The timeline sliders announce their name and value in years; the result ("exposed" or "safe") is announced when it changes.                                       |
| 1 Locks made of numbers  | The prime machine: choosing primes and running the split announces the product and the number of steps tried.                                                     |
| 2 Your own tiny RSA key  | The key builder and the Euclid ladder steps are read in order; the Encrypt / Decrypt switch announces which is selected; the dial's description lists the path.   |
| 3 Meet the qubit         | The Bloch sphere controls announce the state; measuring announces the result; the interference slider announces the phase and both probabilities.                 |
| 4 Building circuits      | A gate can be placed on a wire with the keyboard alone, removed, and the task's success is announced.                                                             |
| 5 Breaking the key       | Each "Next" stage announces what happened; measuring announces the outcome; the histogram has a readable summary; the factor and private-key reveal is announced. |
| 6 Shrinking the haystack | The iteration slider announces the count and the right key's probability; "Measure, then check the key" announces the result.                                     |
| 7 The scale wall         | The memory chart and the estimates have text equivalents (a table or a description); the final quiz is read question by question and its score is announced.      |

## Results

| #   | Screen reader and browser | Page | What happened | What was expected |
| --- | ------------------------- | ---- | ------------- | ----------------- |
| 1   |                           |      |               |                   |

Send the table to the developer. Anything that blocks a task is fixed before launch; the rest is triaged.
