# LogStream 50K
[Open the live viewer](https://dhruvmx.github.io/logstream-50k/) · Script Wars 04

Pause, choose ERROR, type cache and step through matches. Press Shift+Enter at the first match to wrap to the last. Resume while inspecting an old entry. Jump to latest restores following. The small chart tracks incoming errors each second.

| Following | Paused search |
|---|---|
| ![Live tail](before.jpg) | ![Error search](after.jpg) |

## Why the DOM stays small

app.js builds a pool of exactly 60 .log-row divs once. render translates the row container to first × 26 px, with four earlier rows of overscan. The spacer is visible.length × 26 px. The viewport is capped at 1280 CSS pixels, so even at low zoom it needs at most 50 rows plus nine extra. The explicit min(60, ...) also guards the slice. Only the required pool members are attached. Messages use text nodes and mark elements. The stream retains up to 150,000 records before trimming 10,000 at once. Total logs remains cumulative.

## How scroll intent and search work

position records the actual clamped scrollTop in expectedTop after writing it. An upward wheel event drops pinned immediately. A scroll to a different offset updates pinned based on distance from the end. Jump explicitly unpins. request batches redraws into animation frames. add tests the level before recording visible.length in matches, so jump uses a filtered index × 26 minus a half viewport offset, never a source ID.

## Fixture and verification

The challenge text referred to a starter generator.js but no download appeared in the published brief. This entry uses an original local generator.js fixture with 50,000 initial entries and a 40 ms foreground timer. Browsers can throttle background tabs. The live browser test paused at 50,147 total, found 651 cache matches among 4,559 errors, wrapped first to last and resumed following. OpenAI Codex wrote and tested the app and prepared this guide. No runtime dependencies.
