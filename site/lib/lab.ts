// The lab's notes: lab/lab.json (written by lab/build.py) joined to the true borders in the results file.
import fs from "node:fs";
import path from "node:path";
import { plateOf, type Plate } from "./geo";
import { loadResults, type MultiPolygon } from "./results";

export type LabPanel = { label: string; fine: string; score: number; foil: boolean; outline: MultiPolygon | null };
export type LabNote = {
  no: string;
  date: string;
  tags: string[];
  target: string;
  question: string;
  verdict: string;
  /** The first words of the answer, set in italics: the verdict, sometimes with a full stop. */
  lead: string;
  answer: string;
  /** A pair to open in the head to head, when both drawings are ones the main page shows. */
  duel: { left: string; right: string } | null;
  panels: LabPanel[];
  small_print: [string, string][];
  table: { head: string[]; rows: string[][] };
  /** The prompt lines that differ between the note's two drawings: ["-", old line] or ["+", new line]. */
  diff: ["-" | "+", string][];
  files: string[];
};
/** A note ready to draw: its maps share one frame, and it knows the country it is about. */
export type Note = LabNote & { polity: string; plate: Plate };

/**
 * Every note, newest first. A note about a target the results file does not hold is an error with real results.
 * With the sample fixture there are no real true borders to draw on, so the lab is empty.
 */
export function loadLab(): Note[] {
  const file = path.join(process.cwd(), "..", "lab", "lab.json");
  const { data, sample } = loadResults();
  if (sample || !fs.existsSync(file)) return [];
  const notes: LabNote[] = JSON.parse(fs.readFileSync(file, "utf8")).notes;
  return notes
    .map((note) => {
      const target = data.targets.find((t) => t.id === note.target);
      if (!target) throw new Error(`lab note ${note.no} is about ${note.target}, which the results file does not hold`);
      return {
        ...note,
        polity: target.name.split(" as of ")[0].replace(/^the /, ""),
        plate: plateOf(target.truth, target.foil, note.panels.map((p) => p.outline)),
      };
    })
    .sort((a, b) => b.no.localeCompare(a.no));
}
