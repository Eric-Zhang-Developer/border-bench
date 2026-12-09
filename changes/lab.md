## What shipped
A lab at `/lab`: one card per side experiment, newest first, with a filter per tag. Each card opens that note's own page at `/lab/<number>`: the maps, the answer, a table of the numbers, the prompt lines that changed, the small print and links to the saved answers. Five notes to start: a 1,000-point limit on Indonesia, who drew today's Poland for 1938, how far two tries differ, the best a 400-point Indonesia can be, and 2,500 points with three decimals on Croatia (one new model call, $0.80: 90.1% became 91.9%). Every page now opens with the same bar: Drawings, Head to head, Lab, GitHub. No benchmark score changed.

## Where it lives
`lab/notes.toml` (the notes, as text with slots); `lab/build.py` (fills the slots from saved answers with the scorer, writes `lab/lab.json`); `lab/prompts/c-2500-3dp.txt` (note 005's prompt); `pipeline/test_lab.py`; `site/app/lab/` (the cards and the note page); `site/app/nav.tsx` (the bar); `site/lib/lab.ts`; `runs/pilot/pilot-c-2500-3dp/` (note 005's saved answer); `sheets/pilot/points-2500-croatia.png`; `site/screenshots/lab-*.png`; `specs/decisions/lab-notes.md`.

## How to check it
verify: `python3 pipeline/verify.py` pass at 6b8b12d
A new note: add a `[[note]]` to `lab/notes.toml`, run `uv run python -m lab.build`, commit both files. In a browser: `npm --prefix site run dev`, then `/lab`.

## Gaps
Checked in Chrome only, by script and by screenshot: no Safari, no Firefox, no screen reader, no person yet. Five notes exist, so "dozens" is untested with real notes: the layout is a wrapping grid and the entrance delay is capped, but no paging or search. The lab page is 760 KB of HTML because every card carries its maps as paths; at dozens of notes the cards should get lighter thumbnails. On a phone the four-column table of note 003 is tight. Notes 001, 004 and 005 rest on one try each, which each note says. The feature is in no milestone: `specs/milestones.toml` only changes through a `plan:` pull request. Not deployed: that is the maintainer's.
