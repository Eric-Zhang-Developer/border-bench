"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import type { Note } from "@/lib/lab";
import { day, NoteMap } from "./parts";

const pct = (score: number) => score.toFixed(1);

/** The lab's index: one card per note, newest first, with one filter per tag. */
export default function Cards({ notes }: { notes: Note[] }) {
  const [tag, setTag] = useState<string | null>(null);
  const tags = [...new Set(notes.flatMap((n) => n.tags))].sort();
  const shown = notes.filter((n) => tag === null || n.tags.includes(tag));
  const chip = (name: string, value: string | null, count: number) => (
    <button key={name} type="button" className="chip" aria-pressed={tag === value} onClick={() => setTag(value)}>
      {name} <span>{count}</span>
    </button>
  );

  return (
    <>
      <div className="lab-bar">
        <div className="chips" role="group" aria-label="Filter the notes">
          {chip("All", null, notes.length)}
          {tags.map((t) => chip(t, t, notes.filter((n) => n.tags.includes(t)).length))}
        </div>
        <p className="label" aria-live="polite">
          Showing {shown.length} of {notes.length} · newest first
        </p>
      </div>
      <ol className="cards">
        {shown.map((n, i) => (
          <li key={n.no} style={{ "--i": i } as CSSProperties}>
            <Link className="card" href={`/lab/${n.no}`}>
              {/* The maps fill a 2:1 window: by width when the row of them is wider than that, else by height. */}
              <span className="thumbs" data-fit={(n.panels.length * n.plate.w) / n.plate.h > 1.9 ? "w" : "h"} aria-hidden="true">
                <span>
                  {n.panels.map((_, j) => <NoteMap key={j} note={n} i={j} uid="card" />)}
                </span>
              </span>
              <span className="card-body">
                <span className="label flex justify-between gap-3">
                  <span className="text-ink">No. {n.no}</span>
                  <span>{day(n.date)}</span>
                </span>
                <span className="card-q">{n.question}</span>
                <span className="card-foot">
                  <em>{n.verdict}</em>
                  <span className="fine">
                    {n.panels.slice(0, 2).map((p) => pct(p.score)).join(n.diff.length ? " → " : " · ")}
                    <span className="card-go" aria-hidden="true">→</span>
                  </span>
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </>
  );
}
