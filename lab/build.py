"""Build lab/lab.json, the one file the site reads for the lab, from lab/notes.toml and the saved answers.

  uv run python -m lab.build            write lab/lab.json
  uv run python -m lab.build --check    fail if the committed lab/lab.json is not what this would write

No model is called. Every drawing is scored by pipeline/score.py, the same way as the main page, so a number on a
lab note is the scorer's number. The text in notes.toml holds no numbers of its own: each {slot} is filled here.
"""

import difflib
import json
import statistics
import sys
import tomllib

import shapely

from pipeline.score import ROOT, load_target, overlap, score_sample

sys.path.insert(0, str(ROOT / "sheets" / "pilot"))  # ponytail: one import path, a package if a third script needs it
from points_1000 import PIECES, best_possible, thinned  # noqa: E402

LAB = ROOT / "lab"
money = lambda usd: "under 1¢" if usd < 0.005 else f"${usd:.2f}"  # noqa: E731


class pieces(int):
    """A count of pieces that reads "1 piece" or "28 pieces" in a caption and stays a number in a table."""
    def __format__(self, spec: str) -> str:
        return int.__format__(self, spec) if spec else f"{int(self)} piece{'' if self == 1 else 's'}"


def from_run(spec: dict, target: dict, results: dict) -> dict:
    """One saved answer as a panel, scored against the note's target."""
    path, shown = spec["run"], None
    if path.endswith("/median"):  # the try the main page shows for this model and target
        model = path.split("/")[-3]
        shown = next(m for m in results[target["id"]]["models"] if m["id"].startswith(model))
        path = f"{path.removesuffix('median')}{shown['median_sample'] + 1}.json"
    run = json.loads((ROOT / path).read_text())
    sample, usage = score_sample(run["raw"], target), run["usage"]
    thinking = (usage.get("output_tokens_details") or {}).get("thinking_tokens")
    return {
        "name": run["model_display_name"], "model": run["model"], "path": path, "prompt": run["prompt"],
        "shown": shown and shown["id"],  # the main page's id for this model, when this is the try it shows
        "score": sample["score"], "points": sample["points"], "pieces": pieces(len(sample["shape"] or [])),
        "shape": sample["shape"], "foil": sample["flags"]["drew_modern"], "cost": money(run["cost_usd"]),
        "seconds": round(run["duration_ms"] / 1000),
        "thinking": thinking, "visible": None if thinking is None else usage["output_tokens"] - thinking,
    }


def ceiling(spec: dict, target: dict) -> dict:
    """The true border thinned to the limit, keeping however many of its largest pieces scores best."""
    truth = target["truth"]
    parts = sorted((shapely.Polygon(p[0]) for p in truth), key=lambda g: -g.area)
    score, shape = max(((overlap(shape, truth), shape) for k in sorted({*PIECES, len(parts)}) if k <= len(parts)
                        for shape in [thinned(parts[:k], spec["ceiling"], spec["decimals"])]), key=lambda x: x[0])
    return {"name": "", "score": round(score, 1), "points": sum(len(p[0]) for p in shape), "pieces": pieces(len(shape)),
            "shape": shape, "foil": False}


def measure(kind: str, panels: list[dict], specs: list[dict], target: dict, results: dict) -> dict:
    """The facts a note's text may quote, as text. One branch per kind of experiment."""
    one = lambda x: f"{x:.1f}"  # noqa: E731
    if kind == "limits":
        best = lambda limit, decimals: one(best_possible(target["truth"], limit, decimals))  # noqa: E731
        return {"gain": one(panels[-1]["score"] - panels[0]["score"]),
                "best": [best(s["limit"], s["decimals"]) for s in specs],
                "best_used": [best(p["points"], s["decimals"]) for p, s in zip(panels, specs)]}
    if kind == "ceiling":
        return {"gap": one(panels[0]["score"] - panels[1]["score"]), "missing": round(100 - panels[1]["score"]),
                "at_1000": one(best_possible(target["truth"], 1000, 2))}
    if kind == "wrong_year":
        models = results[target["id"]]["models"]
        circle = next(b["score"] for b in results[target["id"]]["baselines"] if "circle" in b["id"])
        shown = lambda m: json.loads((ROOT / "runs" / "p1" / "p1" / m["id"] / target["id"] / "1.json").read_text())  # noqa: E731
        names = [shown(m)["model_display_name"].removeprefix("Claude ") for m in models if m["flags"]["drew_modern"]]
        return {"models": len(models), "count": len(names), "names": ", ".join(names), "circle": one(circle),
                "below_circle": sum(m["score"] < circle for m in models)}
    if kind == "swing":
        def swings(model):  # the gap between a model's best and worst try, on every target
            return [max(m["scores"]) - min(m["scores"]) for t in results.values() for m in t["models"]
                    if m["id"] == model and len(m["scores"]) > 1]
        a, b = swings(panels[0]["model"]), swings(panels[2]["model"])
        return {"gap_a": one(abs(panels[0]["score"] - panels[1]["score"])), "gap_b": one(abs(panels[2]["score"] - panels[3]["score"])),
                "median_a": one(statistics.median(a)), "worst_a": one(max(a)),
                "median_b": one(statistics.median(b)), "worst_b": one(max(b))}
    raise SystemExit(f"lab: unknown measure {kind!r}")


def table(note: dict, panels: list[dict], specs: list[dict], facts: dict, truth_pieces: int) -> dict:
    """The numbers behind the maps, one column per panel. A dash where a panel has no such number."""
    dash = "–"
    tokens = lambda n: dash if n is None else f"{n:,} tokens"  # noqa: E731
    rows = [["Overlap with the true border"] + [f"{p['score']:.1f}%" for p in panels],
            ["Points used"] + [f"{p['points']:,}" + (f" of {s['limit']:,}" if "limit" in s else "") for p, s in zip(panels, specs)],
            [f"Pieces drawn (the true border has {truth_pieces})"] + [str(int(p["pieces"])) for p in panels]]
    if note["measure"] == "limits":
        rows += [["Best possible under the limit"] + [f"{x}%" for x in facts["best"]],
                 ["Best possible with the points it used"] + [f"{x}%" for x in facts["best_used"]]]
    rows += [["Time"] + [f"{p['seconds']} s" if "seconds" in p else dash for p in panels],
             ["Hidden thinking"] + [tokens(p.get("thinking")) for p in panels],
             ["Visible answer"] + [tokens(p.get("visible")) for p in panels],
             ["Cost"] + [p.get("cost", dash) for p in panels]]
    return {"head": [p["label"] for p in panels], "rows": rows}


def prompt_diff(panels: list[dict]) -> list[list[str]]:
    """The prompt lines that differ between a note's two saved answers: [["-", old line], ["+", new line], ...]."""
    prompts = [p["prompt"] for p in panels if "prompt" in p]
    if len(prompts) != 2 or prompts[0] == prompts[1]:
        return []
    lines = difflib.unified_diff(prompts[0].splitlines(), prompts[1].splitlines(), lineterm="", n=0)
    return [[line[0], line[1:].lstrip("- ").strip()] for line in lines if line[:1] in "+-" and line[:3] not in ("+++", "---")]


def build() -> str:
    results = {t["id"]: t for t in json.loads((ROOT / "results" / "results.json").read_text())["targets"]}
    notes = []
    for note in tomllib.loads((LAB / "notes.toml").read_text())["note"]:
        target = load_target(ROOT / "targets" / note["target"])
        target["id"] = note["target"]
        specs = note["panels"]
        panels = [from_run(s, target, results) if "run" in s else ceiling(s, target) for s in specs]
        facts = measure(note["measure"], panels, specs, target, results)
        fill = lambda text: text.format(p=panels, f=facts, target=target["name"])  # noqa: E731
        for p, s in zip(panels, specs):
            p["label"] = s["label"].format(**p)
            p["fine"] = s.get("fine", "{points} points · {pieces} · {cost}").format(**p)
        notes.append({
            "no": note["no"], "date": note["date"], "tags": note["tags"], "target": note["target"],
            "question": note["question"], "verdict": fill(note["verdict"]),
            "lead": fill(note.get("lead", note["verdict"])), "answer": fill(note["answer"]),
            # Both drawings are ones the main page shows, so the head to head can replay them.
            "duel": {"left": panels[0]["shown"], "right": panels[1]["shown"]} if note.get("duel") else None,
            "panels": [{"label": p["label"], "fine": p["fine"], "score": p["score"], "foil": p["foil"],
                        "outline": {"type": "MultiPolygon", "coordinates": p["shape"]} if p["shape"] else None}
                       for p in panels],
            "small_print": [[k, fill(v)] for k, v in note["small_print"]],
            "table": table(note, panels, specs, facts, len(target["truth"])),
            "diff": prompt_diff(panels),
            "files": [p["path"] for p in panels if "path" in p],
        })
    numbers = [n["no"] for n in notes]
    assert numbers == sorted(set(numbers)), "lab: note numbers must be unique and in order, oldest first"
    lines = ",\n".join(json.dumps(n, ensure_ascii=False, separators=(",", ":")) for n in notes)
    return '{"schema":1,"notes":[\n' + lines + "\n]}\n"


def main() -> int:
    text, out = build(), LAB / "lab.json"
    if "--check" in sys.argv:
        same = out.exists() and out.read_text() == text
        print("lab: lab.json is current" if same else "lab: FAIL, lab.json is not what the notes and saved answers give; run python -m lab.build")
        return 0 if same else 1
    out.write_text(text)
    print(f"lab: wrote {out.relative_to(ROOT)}, {text.count(chr(10)) - 2} notes")
    return 0


if __name__ == "__main__":
    sys.exit(main())
