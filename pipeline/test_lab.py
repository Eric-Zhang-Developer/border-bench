"""The lab's numbers come from the scorer: lab/lab.json must be what lab/build.py gives today."""

import json

from lab.build import LAB, build, pieces


def test_lab_json_is_what_the_notes_and_saved_answers_give():
    assert (LAB / "lab.json").read_text() == build(), "lab/lab.json is stale: run `uv run python -m lab.build`"


def test_a_note_holds_no_empty_slot_and_every_map_has_a_drawing():
    for note in json.loads((LAB / "lab.json").read_text())["notes"]:
        table = note["table"]
        text = [note["verdict"], note["lead"], note["answer"], *sum(note["small_print"] + table["rows"], []), *table["head"]]
        assert not any("{" in t for t in text), note["no"]
        assert 2 <= len(note["panels"]) <= 4 and all(p["outline"] for p in note["panels"]), note["no"]


def test_pieces_reads_as_words_in_a_caption_and_as_a_number_in_a_table():
    assert (f"{pieces(1)}", f"{pieces(28)}", f"{pieces(30):d}", int(pieces(3))) == ("1 piece", "28 pieces", "30", 3)
