import type { Metadata } from "next";
import Link from "next/link";
import BoroughExplorer from "@/components/BoroughExplorer";
import GetInvolved from "@/components/GetInvolved";
import QueensEvents from "@/components/QueensEvents";
import Reveal from "@/components/Reveal";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import Frame from "@/components/guide/Frame";
import SectionHead from "@/components/guide/SectionHead";
import TitleBlock from "@/components/guide/TitleBlock";
import { CALL_COUNT } from "@/data/call-index";
import { MAP_LAYERS } from "@/data/gov-map";
import { queensDay } from "@/lib/events";
import { civicCounts, getEvents, getQueens } from "@/lib/server-data";

const FIGURES: [string, string][] = [
  ["Community boards", "14"],
  ["Residents", "2.4M"],
  ["Legislative seats", "48"],
  ["Established", "1683"],
  ["Trackers on this site", "0"],
];

const CIVICS = civicCounts();

export const metadata: Metadata = {
  title: "Queens, New York City — QUEENSHUB",
  description:
    "Everything on the ground in Queens: your community board and your four elected representatives, what's on in the next two weeks, the groups organizing your neighborhood, and who to call when something breaks.",
  alternates: { canonical: "/" },
};

export default function Home() {
  const { asOf } = getQueens();

  return (
    <main id="main" tabIndex={-1} className="flex-1">
      <SiteHeader />

      {/* Sheet 01: the map */}
      <section id="find" className="border-b-2 border-ink bg-paper-deep">
        <div className="mx-auto max-w-7xl px-5 pt-6 pb-12 md:pb-16">
          <TitleBlock no="Sheet 01 of 04" title="Queens" stamp={`Checked ${asOf}`} />

          <h1 className="display misprint head-1 mt-10 md:mt-12">
            Start with
            <br />
            your block.
          </h1>
          <p className="lead mt-6 text-ink-soft">
            Tap your community district, or type an address. You&apos;ll get your
            board and its district manager, every elected official whose district
            covers that ground, the civic groups organizing there and the
            landmarks standing on it. No account, and nothing you type is stored.
          </p>

          <div className="mt-10">
            <BoroughExplorer />
          </div>
        </div>
      </section>

      {/* Figures */}
      <div className="mx-auto max-w-7xl px-5 pt-12">
        <dl className="figures text-ink">
          {FIGURES.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      {/* What's on */}
      <section id="whats-on" className="mx-auto max-w-7xl px-5 py-14 md:py-20">
        <Reveal>
          <SectionHead
            label="The next two weeks"
            aside="from the city's own feeds"
            title={
              <>
                What&apos;s on
                <br />
                in Queens.
              </>
            }
            lead="Straight from the city's own feeds: parks programs, plus the street fairs, block parties, markets and races the city has issued permits for. Refreshed in your browser when you open the page."
          />
        </Reveal>

        <Reveal className="mt-10">
          <QueensEvents snapshot={getEvents()} builtOn={queensDay(new Date())} />
        </Reveal>
      </section>

      {/* Get involved */}
      <section className="border-y-2 border-ink bg-paper-deep">
        <div className="mx-auto max-w-7xl px-5 py-14 md:py-20">
          <Reveal>
            <SectionHead
              label="Organized already"
              aside={`${CIVICS.all} organizations`}
              title={
                <>
                  Somebody near you
                  <br />
                  is already on it.
                </>
              }
              lead={`Civic associations, cultural institutions, advocacy groups, and the ${CIVICS.bids} business improvement districts that speak for a commercial strip. Plus one of the few seats in Queens government that anyone can apply for.`}
            />
          </Reveal>

          <Reveal className="mt-10">
            <GetInvolved />
          </Reveal>
        </div>
      </section>

      {/* Other sheets */}
      <section className="mx-auto max-w-7xl px-5 py-14 md:py-20">
        <Reveal>
          <SectionHead
            label="The rest of the guide"
            aside="sheets 02 and 03"
            title={
              <>
                Two harder
                <br />
                questions.
              </>
            }
          />
        </Reveal>

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <Reveal>
            <Frame
              href="/who-runs-queens"
              fig="Sheet 02"
              tab="One map, five layers"
              className="h-full"
            >
              <h3 className="display head-3">Who runs Queens</h3>
              <p className="mt-4 text-[1rem] leading-relaxed text-ink-soft">
                The same 109 square miles, cut five different ways. Switch
                the layer and the lines move while the ground stays put. That is
                what living under five sets of district lines actually means.
              </p>
              <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-3">
                {MAP_LAYERS.map((l) => (
                  <li key={l.key}>
                    <span className="display block text-3xl leading-none">
                      {l.count}
                    </span>
                    <span className="mt-1.5 flex items-center gap-1.5 font-mono text-[0.62rem] font-bold uppercase tracking-[0.12em] text-ink-soft">
                      <span
                        aria-hidden="true"
                        className="tiermark"
                        style={{ background: l.accent }}
                      />
                      {l.label}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="label mt-7 text-[0.82rem]">Open the map →</p>
            </Frame>
          </Reveal>

          <Reveal delay={80}>
            <Frame
              href="/who-to-call"
              fig="Sheet 03"
              tab={`${CALL_COUNT} problems, mapped`}
              className="h-full"
            >
              <h3 className="display head-3">Who do I call?</h3>
              <p className="mt-4 text-[1rem] leading-relaxed text-ink-soft">
                Calling the wrong office is one of the fastest ways to give up
                on a problem. Every city assignment that 311 handles
                was checked against how 311 actually routes it.
              </p>
              <ul className="mt-6 space-y-2.5">
                {[
                  "Noise is three agencies, not one",
                  "NYCHA repairs never go to 311",
                  "A cracked sidewalk is DOT — unless a tree root did it",
                ].map((line) => (
                  <li
                    key={line}
                    className="flex items-baseline gap-2.5 text-[0.98rem] leading-relaxed"
                  >
                    <span aria-hidden="true" className="tiermark bg-rocket" />
                    {line}
                  </li>
                ))}
              </ul>
              <p className="label mt-7 text-[0.82rem]">Find your problem →</p>
            </Frame>
          </Reveal>
        </div>
      </section>

      {/* World's Fair */}
      <section className="border-t-2 border-ink bg-ink text-paper">
        <div className="mx-auto max-w-7xl px-5 py-14 md:py-20">
          <Reveal>
            <SectionHead
              onInk
              mark="var(--color-lilac)"
              label="Two fairs stood on this ground"
              aside="sheet 04"
              title={
                <>
                  1939 · 1964
                  <br />
                  Flushing Meadows.
                </>
              }
              lead="Twice in twenty-five years, the world came to a former ash dump in Queens. The Unisphere is still standing; the Trylon and Perisphere were scrapped for war material after the fair closed in 1940. Both are drawn here as measured elevations, dimensioned from published figures."
            />
            <Link href="/worlds-fair" className="btn btn--on-ink btn--ink mt-8">
              See the drawings →
            </Link>
          </Reveal>
        </div>
      </section>

      <SiteFooter sheet="Sheet 01" title="Queens" />
    </main>
  );
}
