import Link from "next/link";

export const REPO = "https://github.com/Eric-Zhang-Developer/border-bench";

const PAGES = [
  ["drawings", "Drawings", "/"],
  ["duel", "Head to head", "/duel"],
  ["lab", "Lab", "/lab"],
] as const;

/** The one bar every page opens with. `current` marks the page you are on. */
export default function Nav({ current }: { current: (typeof PAGES)[number][0] }) {
  return (
    <nav className="nav" aria-label="Site">
      <Link href="/" className="nav-mark">
        BorderBench
      </Link>
      <div className="nav-links">
        {PAGES.map(([id, name, href]) => (
          <Link key={id} href={href} aria-current={id === current ? "page" : undefined}>
            {name}
          </Link>
        ))}
        <a href={REPO}>
          GitHub <span aria-hidden="true">↗</span>
        </a>
      </div>
    </nav>
  );
}
