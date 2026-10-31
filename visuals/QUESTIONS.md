# Questions from the visuals session

Record questions, assumptions and requirement problems here, one heading per manifest id. The developer and sponsor answer beneath each question.

<!-- Example:
## m5-histogram
**Question:** Should the binary labels read left to right as q3 q2 q1 q0?
**Answer:**
-->

## style-tile

**Question 1, phase colour map previewed early.** The tile must show "the phase colour map as a strip", and its chart fragment needs phase colours, but `phase-colour-map` is a priority-1 item due after approval. I have shown a _proposed_ map on the tile, marked "Proposed map" (12 OKLab stops, navy `#0e2a4a` at 0, petrol teal `#006763` at π/2, olive-ochre `#857829` at π, brick `#762e1c` at 3π/2). Its checks are in `drafts/style-tile/phase-map-proposal.json`: at least 4.32 : 1 on white, even steps within ±7%, cyclic, and 0 versus π the widest pair, including under colour-vision-deficiency simulation. Is it acceptable to approve the map's direction here and deliver the final `phase-colour-map.json` and `.svg` under that id afterwards?
**Answer:** Approved as proposed, with the style tile (sponsor, in chat, 31 October 2026).

**Question 2, π is missing from IBM Plex Mono.** The Google Fonts build of IBM Plex Mono has no Greek glyphs, so π, θ and ψ cannot be set in it. The tile uses the stack `"IBM Plex Mono", Inter, monospace` with Inter's Greek subset loaded, so π renders in Inter inside mono strings such as `3π/2`. Please confirm this stack, and ask the developer to load Inter's Greek subset; without it π falls back to a system font.
**Answer (developer, 31 Oct 2026):** Confirmed and done. The installed IBM Plex Mono has no Greek subset; Inter's Greek is already loaded with Inter. The explorer's mono stack is now `"IBM Plex Mono", Inter, ui-monospace, monospace` (`src/lib/quantum/tokens.css`), and BRIEF.md section 3 records it. This also fixes π in the live explorer's mono labels, which were falling back to a system font.

**Question 3, numbers inside running text.** BRIEF.md section 3 says IBM Plex Mono is for "every number". The tile applies this literally inside body copy (Plex Mono at 0.92 em within Inter text). Should numbers in running sentences stay in Inter, with Plex Mono reserved for charts, tables, labels, bit strings and stand-alone values? Either works. The inline form is more consistent with the rule but busier on long paragraphs.
**Answer:** Approved as proposed, with the style tile (sponsor, in chat, 31 October 2026).

**Question 4, button hover state.** The palette has no lighter or darker navy for hover. Proposed: fill deepens to ink `#10233a`, plus a 2 px gold-bronze bar along the inside bottom edge. This is distinct from the focus ring, which sits outside the button. Accept, or is there an existing hover treatment in the explorer's code to keep?
**Answer (developer, 31 Oct 2026):** There is an existing one to keep: the site's primary button deepens from navy `#0e2a4a` to navy-hover `#163c66` on hover and focus (Axiom-verity.com design system; already in the explorer as `--navy-hover`). My brief omitted it; BRIEF.md section 3 now lists it. Please use that rather than ink plus a gold bar, so explorer buttons behave like the site's.

**Note, section reference.** The manifest note for `style-tile` says "BRIEF.md section 6"; the order of work is in section 7. I have left the original wording unchanged, because only `status` and the appended `notes` may change.
**Answer (developer, 31 Oct 2026):** Thank you. Corrected to section 7 in the manifest note.

## chart-style-sheet

**Question, observed measurement runs.** A histogram's observed series needs a measurement run (how many measurements, and how often each outcome came up), and BRIEF.md section 6 has no such numbers. The style sheet draws observed marks at the heights in `reference/m5-histogram.png` (0 seen twice, 8 once) but prints no observed value. For `m5-histogram`, please add a canonical observed run to section 6, or confirm that mockups may use the run the simulator shows in the reference screenshot.
**Answer (sponsor, in chat, 31 Oct 2026):** Use an ideal run of 20 measurements: 0, 4, 8 and 12 each seen 5 times, giving 15 successes and 5 failures (75%), matching section 6's success rate.

## gate-glyphs

**Question, inverse QFT angles.** The controlled-phase example shows `−π/2`, taken from `reference/m5-circuit.png`. Section 6 does not list the inverse QFT's controlled-phase angles (the reference shows −π/2, −π/4 and −π/8). Please confirm these may be used in `m5-circuit`, or add them to section 6.
**Answer (sponsor, in chat, 31 Oct 2026):** Use them: label the inverse QFT controlled phases −π/2, −π/4 and −π/8, as the simulator does.

## brand-mark

**Question 1, solid shapes in the mark.** Section 4's line style (1.5 px navy outlines) would make the mark about 0.6 px thick at the required 24 px height. The mark therefore uses solid shapes: a navy ring and a gold-bronze keyhole. I have treated identity marks as an exception to the line-led rule, like the Bloch sphere being "a chart, not an illustration". Please confirm.
**Answer (sponsor, in chat, 31 Oct 2026):** Keep as delivered: solid mark, name drawn by the page from the label file.

**Question 2, the name as a sidecar label.** Under the no-text rule, the name is a `title` label in `brand-mark.labels.json`, drawn by the page in Newsreader 600. If the shell header would rather have a self-contained wordmark, I can supply a version with the name outlined as paths from Newsreader 600. That would be one file, but it bends the "no words in artwork" rule. Which do you prefer?
**Answer (sponsor, in chat, 31 Oct 2026):** Keep as delivered: solid mark, name drawn by the page from the label file.

## All SVG assets

**Note, provenance metadata.** Files saved from this session gain a `<metadata>` block holding a C2PA content credential (an AI-provenance record, about 7.8 KB). It is not editor metadata. Every SVG stays far under 100 KB. I have not stripped it, because it is a provenance record. If the project's checks reject `<metadata>`, please say whether to keep it or have the build strip it.
**Answer (sponsor, in chat, 31 Oct 2026):** Keep it.
