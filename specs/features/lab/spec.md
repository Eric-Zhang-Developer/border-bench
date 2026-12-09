---
name: A lab page where each one-off experiment is a numbered note with its picture and its answer
depends_on: [head-to-head]
owns: [site/, lab/, runs/pilot/, sheets/pilot/, pipeline/test_lab.py]
assignee: ""
---

# The lab

Maintainer, 2026-12-09: "create a lab section or page section which has findings from a bunch of different states
and experiments, maybe an experiments page. How would we make this ordered and pretty?" Then: "Let's make the lab
page. Build that out and make it pretty. And we can dump some of our experiments there. Oh well, I guess we need a
navbar then as well". On the first design, one long page: "what if we have dozens of notes though thats a problem?
like maybe cards that expand into a fuller page like view?" Shown cards and a page per note: "Build it".

The main page is the benchmark: frozen prompt, six countries, one number per drawing. The lab is everything we tried
on the side. Nothing in the lab changes a benchmark score.

## Requirements

**A note**
- One experiment is one note. A note has a number (`001`, `002`, ...), a date, one or more tags, a question, two to
  four maps, a verdict of a few words, a one-paragraph answer, and small print.
- Every map is a drawing laid over the true border with the strip's own frame and colours, and its overlap number
  under it. A map is either a saved answer in `runs/` or the true border thinned to a point limit.
- **No number in a note is typed by hand.** The text of a note lives in `lab/notes.toml` with slots; `lab/build.py`
  fills the slots from the saved answers and `pipeline/score.py`, and writes `lab/lab.json`. No new scoring code.
  A test fails when `lab/lab.json` is not what the notes and the saved answers give.

**The lab, `/lab`**
- One card per note, newest first: the maps small, the number, the date, the question, the verdict and the two
  overlap numbers. The whole card is one link to the note's page.
- One filter button per tag, plus "All", each with its count. The page says how many notes are showing.
- It must still work with dozens of notes: cards flow three across on a desktop and one across on a phone.

**One note, `/lab/<number>`**
- Its own page and its own address, so a note can be linked and posted.
- The question, the maps large with their numbers, the answer, a table of the numbers behind the maps (overlap,
  points, pieces, time, thinking, cost; and for a limits experiment the best a drawing can score under each limit),
  the prompt lines that changed when the note compares two prompts, the small print, links to the saved answers,
  and links to the older and the newer note.
- A note whose two drawings are both on the main page links to the head to head for that pair.

**The bar**
- One navigation bar on every page: BorderBench, then Drawings, Head to head, Lab, GitHub. The page you are on is
  marked. It replaces the two different headers the main page and the head to head had.

**The first notes**
- 001 a 1,000-point limit on Indonesia · 002 who drew today's Poland when asked for 1938 · 003 how far two tries of
  the same model differ · 004 how good a 400-point drawing of Indonesia can be · 005 2,500 points and three
  decimals on Croatia. 005's model call (one call, $0.80) is part of this feature; the rest use answers already in
  the repository.

**Everywhere**
- Phone width, light and dark, keyboard. Static export: every note is a file made at build time.
- With the sample fixture the lab is empty and says so: there are no real true borders to draw on.

## Not in this feature
- No new benchmark prompt. The changed prompt for note 005 lives in `lab/prompts/`, not `prompts/`.
- No search, no paging. Tags and newest-first carry dozens of notes; add paging when there are hundreds.
- No models from other providers.

## Validation
```bash
uv run python -m lab.build --check          # lab.json is what the notes and saved answers give
uv run pytest pipeline/test_lab.py
python3 pipeline/verify.py                  # results rebuilt, site built
ls site/out/lab.html site/out/lab/005.html  # the lab and a note are in the static export
```
Then in a browser, at 1440 and 390 wide, light and dark: `/lab` shows five cards; the "limits" filter leaves three;
a card opens its note; the note's numbers match `lab/lab.json`; the bar marks the right page on `/`, `/duel`, `/lab`.
