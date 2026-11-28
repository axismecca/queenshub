import type { Metadata } from "next";
import Link from "next/link";
import CallIndex from "@/components/CallIndex";
import JsonLd from "@/components/JsonLd";
import Reveal from "@/components/Reveal";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import Frame from "@/components/guide/Frame";
import SectionHead from "@/components/guide/SectionHead";
import TitleBlock from "@/components/guide/TitleBlock";
import { TIER_LABELS, TIER_STYLES } from "@/data/government";
import { RULE_OF_THUMB } from "@/data/government-guide";
import { WHO_TO_CALL, CALL_COUNT } from "@/data/call-index";
import { faqSchema } from "@/lib/schema";

export const metadata: Metadata = {
  title: `Who Do I Call in Queens? ${CALL_COUNT} Problems, Mapped — QUEENSHUB`,
  description: `${CALL_COUNT} real problems and the office that actually handles each one, with city assignments checked against NYC's own 311 routing table. Free, no account, no tracking.`,
  keywords: [
    "who do I call NYC",
    "311 Queens",
    "report a problem Queens",
    "NYCHA repairs number",
    "rent overcharge NYC",
    "noise complaint Queens",
  ],
  alternates: { canonical: "/who-to-call" },
  openGraph: {
    title: `Who Do I Call? ${CALL_COUNT} Queens Problems, Mapped`,
    description:
      "Find your problem, get the office that can fix it.",
    type: "article",
    url: "/who-to-call",
  },
};

const WRONG = [
  {
    wrong: "Noise is one agency",
    right:
      "It is three. NYPD takes residential, street, commercial, vehicle, park and house-of-worship noise. DEP takes construction, machinery, alarms, barking dogs and ice cream trucks. EDC takes helicopters.",
  },
  {
    wrong: "Graffiti is sanitation",
    right:
      "It is both. DSNY removes it; NYPD treats it as a crime. Which one you want depends on whether you need it gone or need it investigated.",
  },
  {
    wrong: "NYCHA repairs go to 311",
    right:
      "They go to NYCHA's own Customer Contact Center, 718-707-7771, which answers emergencies 24 hours a day. Not HPD, not 311. (In a NYCHA building run by a private manager, go to the manager first.) This is the single most consequential mistake on this list.",
  },
  {
    wrong: "A cracked sidewalk is DOT",
    right:
      "Usually — unless a tree root cracked it, which makes it Parks. Look at what lifted the slab before you file.",
  },
  {
    wrong: "No heat is always HPD",
    right:
      "In a home, yes. In a commercial space it is DOHMH. The same cold building has two different owners depending on what it is used for.",
  },
  {
    wrong: "Abandoned and derelict are synonyms",
    right:
      "Not to the city. An abandoned vehicle is NYPD; a derelict one is DSNY. Street vending is DSNY at 311, food or not; DOHMH takes only food-safety complaints about a cart.",
  },
];

export default function WhoToCallPage() {
  return (
    <main id="main" tabIndex={-1} className="flex-1">
      <JsonLd data={faqSchema(WHO_TO_CALL)} />
      <SiteHeader />

      {/* Sheet 03 */}
      <section className="border-b-2 border-ink bg-paper-deep">
        <div className="mx-auto max-w-7xl px-5 pt-6 pb-12 md:pb-16">
          <TitleBlock
            no="Sheet 03 of 04"
            title="Who to call"
            stamp="Checked against 311"
          />
          <h1
            className="display misprint head-1 mt-10 md:mt-12"
            style={{ ["--misprint-b" as string]: "var(--color-jet)" }}
          >
            Who do
            <br />
            I call?
          </h1>
          <p className="lead mt-6 text-ink-soft">
            {CALL_COUNT} problems are listed here with the office that actually
            owns each one. Every city assignment that 311 handles was checked
            against the routing table 311 really uses, not against a description
            of what an agency is meant to do.
          </p>
        </div>
      </section>

      {/* Index */}
      <section id="index" className="mx-auto max-w-7xl px-5 py-12 md:py-16">
        <SectionHead
          label="The problems in brief"
          aside={`${CALL_COUNT} entries, 20 groups`}
          title="Find your problem."
          className="mb-8"
        />
        <CallIndex />
      </section>

      {/* Rules of thumb */}
      <section className="border-y-2 border-ink bg-paper-deep">
        <div className="mx-auto max-w-7xl px-5 py-14 md:py-20">
          <Reveal>
            <SectionHead
              label="If you remember one thing"
              aside="no searching needed"
              title={
                <>
                  Four rules that
                  <br />
                  settle most of it.
                </>
              }
              lead="Enough to get the right office on the first try, without searching for anything."
            />
          </Reveal>

          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {RULE_OF_THUMB.map((rule, i) => (
              <Reveal key={rule.when} delay={i * 70}>
                <Frame
                  paper
                  className="h-full"
                  fig={`Rule ${i + 1}`}
                  tab={
                    <span className="inline-flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="tiermark"
                        style={{ background: TIER_STYLES[rule.tier].mark }}
                      />
                      {TIER_LABELS[rule.tier]}
                    </span>
                  }
                >
                  <p className="display text-[1.4rem] leading-[0.95]">{rule.when}</p>
                  <p className="mt-4 text-[1rem] leading-relaxed text-ink-soft">
                    {rule.who}
                  </p>
                </Frame>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Common mistakes */}
      <section className="mx-auto max-w-7xl px-5 py-14 md:py-20">
        <Reveal>
          <SectionHead
            label="Checked, not assumed"
            aside="from 311's own records"
            title={
              <>
                The ones almost
                <br />
                everyone gets wrong.
              </>
            }
            lead="These come straight out of NYC Open Data's own 311 service request records, grouped by complaint type and the agency that actually received it. Not what the agencies say they handle — what 311 did with the ticket."
          />
        </Reveal>

        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {WRONG.map((item, i) => (
            <Reveal key={item.wrong} delay={i * 60}>
              <Frame className="h-full" fig={`Fig. ${i + 1}`} tab="Commonly assumed">
                <h3 className="display text-[1.3rem] leading-[0.95] line-through decoration-2">
                  {item.wrong}
                </h3>
                <p className="mt-4 border-t-[1.5px] border-ink pt-4 text-[1rem] leading-relaxed">
                  {item.right}
                </p>
              </Frame>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-14">
          <div className="border-2 border-ink bg-ink p-7 text-paper md:p-9">
            <div className="runhead text-paper">
              <p className="runhead-label">Next</p>
              <p className="runhead-aside">sheet 02</p>
            </div>
            <h3 className="display head-3 mt-5">
              Now find out whose
              <br />
              district you are in.
            </h3>
            <p className="mt-4 max-w-xl text-[1.02rem] leading-relaxed text-paper/80">
              Knowing that rent is a state matter only helps once you know which
              State Senator to call. One map, five layers, every seat over your
              own address.
            </p>
            <Link href="/who-runs-queens" className="btn btn--ink btn--on-ink mt-6">
              Who runs Queens →
            </Link>
          </div>
        </Reveal>

        <p className="note mt-14">
          City assignments checked against NYC Open Data&apos;s 311 Service
          Requests (dataset erm2-nwe9), grouped by complaint type and receiving
          agency. Non-311 jurisdictions verified individually against the
          agency&apos;s own published scope. No phone numbers except
          NYCHA&apos;s, on purpose: 311 is the number for effectively every city
          agency, and printing direct lines that get quietly reassigned is worse
          than printing none. Verified August 2026 and reviewed November 2026.
          Information, not legal advice.
        </p>
      </section>

      <SiteFooter sheet="Sheet 03" title="Who to call" />
    </main>
  );
}
