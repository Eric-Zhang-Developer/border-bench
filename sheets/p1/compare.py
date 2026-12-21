"""A few models side by side on every target: one row per model, one column per country, the drawing the page shows.

  PYTHONPATH=. uv run python sheets/p1/compare.py OUT.png MODEL_ID MODEL_ID ...

Tiles and scores are the strip's (sheets/p1/strips.py, pipeline/score.py); this file only arranges them.
"""

import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

from pipeline.score import ROOT, load_runs, load_target, median, projection, score_sample, to_metres
from pipeline.sheet import GAP, INK, MARGIN, MISSED, MUTED, PAPER, TILE, font, tile

ROW, TOP = TILE + 76, 90


def compare(models: list[str]) -> Image.Image:
    by_pair = load_runs(ROOT / "runs" / "p1", "p1")
    targets = [load_target(f) for f in sorted((ROOT / "targets").iterdir()) if (f / "target.toml").exists()]
    page = Image.new("RGB", (2 * MARGIN + len(targets) * (TILE + GAP) - GAP, TOP + len(models) * ROW + MARGIN), PAPER)
    pen = ImageDraw.Draw(page)
    for x, target in enumerate(targets):
        left = MARGIN + x * (TILE + GAP)
        pen.text((left, MARGIN), target["name"].split(" (")[0].replace(" as of 1 January", ","), font=font(18), fill=INK)
        proj = projection(target["truth"])
        metres = lambda shape: [[to_metres(proj, ring) for ring in polygon] for polygon in shape]  # noqa: E731
        truth_m = metres(target["truth"])
        points = np.concatenate([r for polygon in truth_m for r in polygon])
        centre = (points.min(axis=0) + points.max(axis=0)) / 2
        half = np.abs(points - centre).max() * 1.08
        for y, model in enumerate(models):
            runs = by_pair[(model, target["id"])]
            samples = [score_sample(run.get("raw"), target) for run in runs]
            shown, top = samples[median(samples)], TOP + y * ROW
            page.paste(tile(truth_m, metres(shown["shape"]) if shown["shape"] else None, centre, half), (left, top))
            pen.text((left, top + TILE + 6), f"{shown['score']:.1f}%", font=font(24), fill=INK)
            pen.text((left + 95, top + TILE + 14), runs[0]["model_display_name"], font=font(14), fill=INK)
            over = shown["flags"]["over_400_points"]
            pen.text((left, top + TILE + 40), f"{shown['points']} points" + (", over the 400 asked for" if over else ""),
                     font=font(13), fill=MISSED if over else MUTED)
    return page


if __name__ == "__main__":
    compare(sys.argv[2:]).save(Path(sys.argv[1]))
