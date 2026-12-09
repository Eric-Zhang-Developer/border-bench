import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { loadLab } from "@/lib/lab";
import Nav, { REPO } from "../../nav";
import { Legend } from "../../strips";
import { day, LabFooter, NoteMap, Truths } from "../parts";

// A static site: every note is a file made at build time, and nothing else under /lab/ exists.
export const dynamicParams = false;
export const generateStaticParams = () => loadLab().map((n) => ({ no: n.no }));

export async function generateMetadata({ params }: PageProps<"/lab/[no]">): Promise<Metadata> {
  const { no } = await params;
  const note = loadLab().find((n) => n.no === no);
  return note ? { title: `Lab note ${note.no} · BorderBench`, description: note.question } : {};
}

export default async function NotePage({ params }: PageProps<"/lab/[no]">) {
  const { no } = await params;
  const notes = loadLab(); // newest first
  const at = notes.findIndex((n) => n.no === no);
  const note = notes[at];
  if (!note) notFound();
  const newer = notes[at - 1], older = notes[at + 1];
  const foil = note.panels.some((p) => p.foil);

  return (
    <div className="mx-auto w-full max-w-[105rem] flex-1 px-4 sm:px-8 lg:px-12">
      <Nav current="lab" />
      <main>
        <Truths notes={[note]} />
        <p className="label note-crumb">
          <Link href="/lab">
            <span aria-hidden="true">← </span>The lab
          </Link>
          <span>
            {day(note.date)} · {note.tags.join(" · ")} · {note.polity}
          </span>
        </p>

        <header className="note-head">
          <p>
            <span className="label block">Lab note</span>
            <span className="note-no">{note.no}</span>
          </p>
          <h1>{note.question}</h1>
        </header>

        <div className="note-maps" data-count={note.panels.length}>
          {note.panels.map((p, i) => (
            <figure key={i}>
              <NoteMap note={note} i={i} uid="note" />
              <figcaption>
                <span className="label block">{p.label}</span>
                <span className="note-score">
                  {p.score.toFixed(1)}
                  <small>%</small>
                </span>
                <span className="fine block">{p.fine}</span>
              </figcaption>
            </figure>
          ))}
          <div className="note-answer">
            <h2 className="label">Answer</h2>
            <p>
              <em>{note.lead}</em> {note.answer}
            </p>
            {note.duel && (
              // A plain link: the head to head reads its pair from the address once, on a full page load.
              <a className="label note-duel" href={`/duel?target=${note.target}&left=${note.duel.left}&right=${note.duel.right}`}>
                Watch these two draw it <span aria-hidden="true">→</span>
              </a>
            )}
          </div>
        </div>
        <p className="label mt-6 flex flex-wrap gap-x-6 gap-y-2">
          <Legend foil={foil} />
        </p>

        <div className="note-more">
          <section className="note-numbers">
            <h2 className="label">The numbers</h2>
            <div className="overflow-x-auto">
              <table className="fine">
                <thead>
                  <tr>
                    <td />
                    {note.table.head.map((h, i) => (
                      <th key={i} scope="col" className="label">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {note.table.rows.map(([name, ...cells]) => (
                    <tr key={name}>
                      <th scope="row">{name}</th>
                      {cells.map((c, i) => <td key={i}>{c}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <div className="note-side">
            {note.diff.length > 0 && (
              <section>
                <h2 className="label">What changed in the prompt</h2>
                <ul className="fine note-diff">
                  {note.diff.map(([sign, line], i) => (
                    <li key={i} data-sign={sign}>
                      <span aria-hidden="true">{sign === "-" ? "−" : "+"}</span>
                      <span>
                        <span className="sr-only">{sign === "-" ? "Removed: " : "Added: "}</span>
                        {line}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="fine mt-2.5">Nothing else changed: same model, same words for the country, no tools.</p>
              </section>
            )}
            <section>
              <h2 className="label">The small print</h2>
              <dl className="fine note-print">
                {note.small_print.map(([k, v]) => (
                  <div key={k}>
                    <dt className="label">{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
                {note.files.length > 0 && (
                  <div>
                    <dt className="label">Saved answers</dt>
                    <dd>
                      {note.files.map((f, i) => (
                        <a key={f} className="block" href={`${REPO}/blob/main/${f}`}>
                          {note.files.length > 1 ? `drawing ${i + 1}` : "the drawing"}
                        </a>
                      ))}
                    </dd>
                  </div>
                )}
              </dl>
            </section>
          </div>
        </div>

        <nav className="note-next" aria-label="Other notes">
          {older ? (
            <Link href={`/lab/${older.no}`}>
              <span className="label block"><span aria-hidden="true">← </span>Older · No. {older.no}</span>
              <span>{older.question}</span>
            </Link>
          ) : <span />}
          {newer && (
            <Link href={`/lab/${newer.no}`} className="text-right">
              <span className="label block">Newer · No. {newer.no}<span aria-hidden="true"> →</span></span>
              <span>{newer.question}</span>
            </Link>
          )}
        </nav>
      </main>
      <LabFooter />
    </div>
  );
}
