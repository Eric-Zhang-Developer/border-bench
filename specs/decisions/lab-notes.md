# Lab: four small choices

Context: the spec says what a note holds and where it shows. These were open.

1. **A page per note, not a pop-up.** Maintainer, 2026-12-09: "maybe cards that expand into a fuller page like
   view?" A pop-up was the other reading. A page has its own address, so a note can be posted and the back button
   works. Undo: render the note's parts inside a dialog on `/lab`.
2. **`lab/lab.json` is committed.** The site build has no Python, so it cannot score. The file is built by
   `lab/build.py` and a test fails if it is stale. Undo: build it in CI before the site build.
3. **Note 005's saved answer lives in `runs/pilot/`** beside the 1,000-point experiment, so the runner counts its
   cost against the cap. Its changed prompt lives in `lab/prompts/`: one try does not argue for a new prompt id,
   and `prompts/` is for prompts the benchmark uses.
4. **The head to head keeps the pair from its address in the dev server too.** Opening `/duel?target=...` under
   `next dev` fell back to the default pair, because the page wrote its address before it had read it. The built
   site was not affected. Fixed here because note 002 links there.
