import Link from "next/link";

/** Nav links show from `lg` up; below that they wrap, so the home page links to them instead. */

const NAV = [
  { href: "/who-runs-queens", label: "Who Runs Queens" },
  { href: "/who-to-call", label: "Who To Call" },
  { href: "/worlds-fair", label: "World's Fair" },
];

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b-2 border-ink bg-paper/95 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-2.5">
        <Link href="/" className="tap-box display text-[1.6rem] tracking-tight">
          QUEENS<span className="mark-plate">HUB</span>
        </Link>
        <div className="hidden items-center gap-8 lg:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="tap-box label text-[0.8rem] underline decoration-transparent decoration-2 underline-offset-[6px] transition-colors hover:decoration-ink"
            >
              {item.label}
            </Link>
          ))}
        </div>
        <Link href="/#find" className="btn btn--atomic btn--sm">
          Find my district
        </Link>
      </nav>
    </header>
  );
}
