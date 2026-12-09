import type { Note } from "@/lib/lab";
import { REPO } from "../nav";
import { Frame, Paths } from "../strips";

/** "9 Dec 2026" from "2026-12-09". */
export const day = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(iso));

/** Each note's true border (and modern foil) once; every map on the page points at these. */
export const Truths = ({ notes }: { notes: Note[] }) => (
  <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
    <defs>
      {notes.map((n) => (
        <g key={n.no}>
          <g id={`lab-${n.no}`}><Paths d={n.plate.truth} /></g>
          {n.plate.foil && <g id={`lab-${n.no}f`}><Paths d={n.plate.foil} /></g>}
        </g>
      ))}
    </defs>
  </svg>
);

/** One of a note's maps, drawn by the strip's own frame so the colours mean the same thing everywhere. */
export const NoteMap = ({ note, i, uid }: { note: Note; i: number; uid: string }) => (
  <Frame plate={note.plate} shape={note.plate.shapes[i]} truth={`lab-${note.no}`} uid={`${uid}-${note.no}-${i}`} foil={note.panels[i].foil} />
);

export const LabFooter = () => (
  <footer className="lab-foot">
    <span>
      Every note is drawn from saved answers in <a href={REPO}>the repository</a>, scored the same way as the rest of
      the site.
    </span>
    <span>Code under MIT · each true border keeps its source’s licence</span>
  </footer>
);
