import Link from "next/link";
import { districtPath } from "@/lib/queens";
import { getQueens } from "@/lib/server-data";

/** Folio, district links and colophon. The links put every district page one hop from any page. */
export default function SiteFooter({
  sheet,
  title,
}: {
  /** Right-hand side of the folio, such as "Sheet 02". */
  sheet?: string;
  title?: string;
}) {
  const { districts } = getQueens();

  return (
    <>
      <div className="border-t-2 border-ink bg-paper">
        <div className="folio mx-auto max-w-7xl px-5 py-3 text-ink">
          <span>Queenshub · A guide to the Borough of Queens</span>
          {sheet && (
            <span>
              {sheet}
              {title ? ` · ${title}` : ""}
            </span>
          )}
        </div>
      </div>

      <footer className="bg-ink text-paper">
        <div className="mx-auto max-w-7xl px-5 py-14">
          <p className="display text-3xl">
            QUEENS<span className="mark-plate mark-plate--on-ink">HUB</span>
          </p>
          <p className="mt-5 max-w-xl text-[1rem] leading-relaxed text-paper/80">
            Free, and free of accounts, trackers and ads. Nothing you type here
            is sent anywhere, apart from an address you choose to look up. Built
            for the nearly 2.4 million people who live in one of the most
            linguistically diverse places on earth.
          </p>

          <nav aria-label="Community districts" className="mt-12">
            <div className="runhead text-paper">
              <p className="runhead-label">All 14 community districts</p>
              <p className="runhead-aside">one page each</p>
            </div>
            <ul className="mt-4 grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
              {districts.map((d) => (
                <li key={d.code}>
                  <Link
                    href={districtPath(d.code)}
                    className="tap-box gap-2.5 text-[0.95rem] leading-relaxed text-paper/85 underline decoration-transparent underline-offset-4 hover:decoration-paper"
                  >
                    <span className="bg-paper px-1.5 py-0.5 font-mono text-[0.68rem] font-bold text-ink">
                      {String(d.number).padStart(2, "0")}
                    </span>
                    {d.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Colophon */}
          <div className="mt-12 grid gap-6 border-t-2 border-paper pt-5 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
            <p className="text-[0.92rem] leading-relaxed text-paper/80">
              Compiled in Queens from NYC Open Data and official sources.
              Information, not legal advice. Officials change, so verify before
              you rely on it. No analytics and no trackers.{" "}
              <Link
                href="/privacy"
                className="underline decoration-paper/60 underline-offset-4 hover:decoration-paper"
              >
                What the site sends, and to whom
              </Link>
              .
            </p>
            <p className="font-mono text-[0.66rem] uppercase leading-[1.9] tracking-[0.14em] text-paper/70">
              Set in Jost, Source Serif and Space Mono
              <br />
              Paper #f4ead6 · Ink #16202f
              <br />
              axismecca : utilities · Flushing Meadows
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
