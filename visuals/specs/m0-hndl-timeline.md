# m0-hndl-timeline: notes

**Status:** draft for review, 31 October 2026
**Mockup:** `specs/m0-hndl-timeline.png` (2× of a 1216 px sheet).
- Frame A: at risk, with keyboard focus on the lifetime band.
- Frame B: no overlap.

Both frames are at the manifest size of 1120 × 420.

This refines `reference/m0-hndl-timeline.png`. It keeps the title, the verdict sentence, the Migration and "Must stay secret" bars, the uncertain quantum zone, the three sliders and "Show the numbers".

## Numbers

None. Section 6 gives no lifetimes or dates, and the manifest forbids a year for quantum arrival. The live component writes the visitor's chosen durations in mono beside each slider; those are visitor inputs, not canonical figures. The axis has only "Today" and "years ahead →".

## What changed, and why

| Current | Refined | Why |
| --- | --- | --- |
| The arrival zone has a gradient and a "year 10" label | Gold tint with diagonal hairline hatching, a dashed gold-ink left edge, and "Capable quantum computer: uncertain · a range, not a date" | No gradients on interface; never a date |
| Overlap labelled with a figure | The overlap segment of the secret band is gold-bronze, the one accent, labelled "readable while still sensitive" | The risk is the thing to look at |
| Lifetime set only by a slider | The lifetime band has a drag handle at its end (10 × 36, navy outline, grip lines); the slider stays as the accessible twin | "Data lifetime band (draggable)" |
| Numbered year ticks | Unlabelled axis apart from "Today"; durations read beside the sliders | No invented dates |

## States

| State | Treatment |
| --- | --- |
| Band handle hover / drag | Cursor `ew-resize`; the band follows live |
| Band handle focus | 2 px gold-bronze ring (Frame A). ← and → change the lifetime one year at a time; it mirrors the first slider |
| Sliders | Navy handle and fill, as m3-interference. The focus ring is gold |
| At risk / safe | The verdict sentence and the gold overlap appear only when the secret band enters the uncertain zone (Frames A and B) |
| Disabled / empty / error | Not applicable |

## Motion

- Band lengths follow input live.
- The verdict changes with a 300 ms fade.
- **With reduced motion,** changes are instant.

## Phone, 375 px

- The timeline runs full width (311 px), with the row labels above their bars instead of to the left.
- The sliders stack below, each with its label on its own line.
- The uncertain zone's label wraps to two lines.
