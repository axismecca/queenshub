import type { Metadata } from "next";
import Link from "next/link";
import GovernmentMap from "@/components/govmap/GovernmentMap";
import JsonLd from "@/components/JsonLd";
import Reveal from "@/components/Reveal";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import Frame from "@/components/guide/Frame";
import SectionHead from "@/components/guide/SectionHead";
import TitleBlock from "@/components/guide/TitleBlock";
import { TIER_LABELS, TIER_STYLES } from "@/data/government";
import { getQueens } from "@/lib/server-data";
import { FORGOTTEN_BODIES, POWER_LABELS, POWER_RANKING } from "@/data/government-guide";
import { CALL_COUNT } from "@/data/call-index";

export const metadata: Metadata = {
  title: "Who Runs Queens — Every Layer, Mapped — QUEENSHUB",
  description:
    "One borough, divided five ways: 14 community districts, 15 council districts, 18 assembly, 10 senate, 5 congressional. Tap yours to get who holds it.",
  keywords: [
    "who runs Queens",
    "Queens city council district map",
    "Queens assembly district",
    "who is my state senator Queens",
    "Queens community board map",
  ],
  alternates: { canonical: "/who-runs-queens" },
  openGraph: {
    title: "Who Runs Queens",
    description:
      "One borough, cut five different ways. Tap your district to get whoever holds it.",
    type: "article",
    url: "/who-runs-queens",
  },
};

export default function WhoRunsQueensPage() {
  const { asOf } = getQueens();

  return (
    <main id="main" tabIndex={-1} className="flex-1">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: "Who Runs Queens",
          description:
            "The five district systems that divide Queens, and who holds each seat.",
        }}
      />
      <SiteHeader />

      {/* Sheet 02 */}
      <section className="border-b-2 border-ink bg-paper-deep">
        <div className="mx-auto max-w-7xl px-5 pt-6 pb-12 md:pb-16">
          <TitleBlock
            no="Sheet 02 of 04"
            title="Who runs Queens"
            stamp={`Checked ${asOf}`}
          />
          <h1
            className="display misprint head-1 mt-10 md:mt-12"
            style={{ ["--misprint-b" as string]: "var(--color-jet)" }}
          >
            Who runs
            <br />
            Queens
          </h1>
          <p className="lead mt-6 text-ink-soft">
            The same 109 square miles, cut five different ways. Your
            address sits inside one district on every layer, and each of those
            districts has a different person in it who can do a different thing
            for you. Switch the layer: the lines move, the ground does not.
          </p>
        </div>
      </section>

      {/* Map */}
      <section className="mx-auto max-w-7xl px-5 py-12 md:py-16">
        <GovernmentMap />
      </section>

      {/* Ranked by power */}
      <section className="border-y-2 border-ink bg-paper-deep">
        <div className="mx-auto max-w-7xl px-5 py-14 md:py-20">
          <Reveal>
            <SectionHead
              label="The one-minute version"
              aside="ranked, not measured"
              title={
                <>
                  The layer that feels
                  <br />
                  closest has the least power.
                </>
              }
              lead="This is the ranking the map cannot draw, because it is not geographic. The community board meets on your block and decides nothing; Albany is upstate and sets your rent."
            />
          </Reveal>

          <ol className="mt-10 border-t-2 border-ink">
            {POWER_RANKING.map((row, i) => (
              <Reveal
                key={row.body}
                delay={i * 50}
                as="li"
                className="grid gap-x-8 gap-y-2 border-b-[1.5px] border-ink py-5 md:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]"
              >
                <div>
                  <p className="font-mono text-[0.68rem] font-bold text-ink-soft">
                    {String(i + 1).padStart(2, "0")}
                  </p>
                  <h3 className="display mt-1 text-[1.35rem] leading-[0.95]">
                    {row.body}
                  </h3>
                  <p className="mt-1.5 font-mono text-[0.68rem] text-ink-soft">
                    {row.elected}
                  </p>
                </div>
                <div>
                  {/* Ordinal ranking, so the bar has no axis or scale. */}
                  <div className="flex items-center gap-3">
                    <div
                      className="h-3 border border-ink"
                      style={{
                        width: `${row.weight}%`,
                        background: TIER_STYLES[row.tier].mark,
                      }}
                      role="presentation"
                    />
                  </div>
                  <p className="label mt-2.5 text-[0.74rem]">
                    {POWER_LABELS[row.power]}
                    <span className="sr-only"> · {TIER_LABELS[row.tier]}</span>
                  </p>
                  <p className="mt-1.5 max-w-2xl text-[1rem] leading-relaxed text-ink-soft">
                    {row.over}
                  </p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Bodies with no district */}
      <section className="mx-auto max-w-7xl px-5 py-14 md:py-20">
        <Reveal>
          <SectionHead
            label="Not on any layer"
            aside="citywide, appointed, or two-state"
            title={
              <>
                Bodies with no
                <br />
                district to draw.
              </>
            }
            lead="Some of what governs Queens has no boundary on the map at all: it is elected citywide, appointed, or run jointly by two states. Several of these decide more about daily life than anything with a district number."
          />
        </Reveal>

        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {FORGOTTEN_BODIES.map((body, i) => (
            <Reveal key={body.name} delay={i * 50}>
              <Frame className="h-full" fig={`Fig. ${i + 1}`} tab="No district">
                <h3 className="display text-[1.3rem] leading-[0.95]">{body.name}</h3>
                <p className="mt-4 text-[1rem] leading-relaxed text-ink-soft">
                  {body.what}
                </p>
                {body.note && (
                  <p className="note mt-3 border-l-[3px] border-ink pl-3">
                    {body.note}
                  </p>
                )}
              </Frame>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-14">
          <div className="border-2 border-ink bg-ink p-7 text-paper md:p-9">
            <div className="runhead text-paper">
              <p className="runhead-label">Next</p>
              <p className="runhead-aside">sheet 03</p>
            </div>
            <h3 className="display head-3 mt-5">
              Knowing the layer
              <br />
              is half of it.
            </h3>
            <p className="mt-4 max-w-xl text-[1.02rem] leading-relaxed text-paper/80">
              The other half is knowing which one owns the specific thing that
              went wrong. {CALL_COUNT} real problems, each mapped to the office
              that actually handles it — checked against the city&apos;s own 311
              routing table, not against what the agencies say they do.
            </p>
            <Link href="/who-to-call" className="btn btn--ink btn--on-ink mt-6">
              Who do I call? →
            </Link>
          </div>
        </Reveal>
      </section>

      <SiteFooter sheet="Sheet 02" title="Who runs Queens" />
    </main>
  );
}
