import type { Metadata } from "next";
import { loadLab } from "@/lib/lab";
import Nav from "../nav";
import { Legend } from "../strips";
import Cards from "./cards";
import { LabFooter, Truths } from "./parts";

export const metadata: Metadata = {
  title: "The lab · BorderBench",
  description: "One-off experiments with AI models drawing countries from memory. Nothing here changes a score.",
};

export default function LabPage() {
  const notes = loadLab();
  return (
    <div className="mx-auto w-full max-w-[105rem] flex-1 px-4 sm:px-8 lg:px-12">
      <Nav current="lab" />
      <header className="lab-head">
        <h1>
          Experiments, <em>not scores.</em>
        </h1>
        <div>
          <p>One-off questions we asked along the way, each with the picture that answers it.</p>
          <p className="mt-3.5">Nothing on this page changes a benchmark score. One try unless a note says otherwise.</p>
        </div>
      </header>
      <main>
        <Truths notes={notes} />
        {notes.length ? (
          <>
            <Cards notes={notes} />
            <p className="label mt-6 flex flex-wrap gap-x-6 gap-y-2">
              <Legend foil={notes.some((n) => n.panels.some((p) => p.foil))} />
            </p>
          </>
        ) : (
          <p className="border-t border-ink py-16 text-2xl italic text-muted">No lab notes yet.</p>
        )}
      </main>
      <LabFooter />
    </div>
  );
}
