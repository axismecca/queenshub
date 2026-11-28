/**
 * Lists every request the site makes. A new request to another host must be
 * added here and to `connect-src` in public/_headers.
 */

import type { Metadata } from "next";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import TitleBlock from "@/components/guide/TitleBlock";

const CHECKED = "2026-11-26";

export const metadata: Metadata = {
  title: "Privacy · QUEENSHUB",
  description:
    "No accounts, no cookies, no analytics, no trackers. What QUEENSHUB sends, to whom, and why.",
  alternates: { canonical: "/privacy" },
};

const ENTRIES: { lead: string; body: React.ReactNode }[] = [
  {
    lead: "The address lookup.",
    body: (
      <>
        If you type an address and press Find it, your browser sends that
        address to GeoSearch, the free address service of the NYC Department
        of City Planning (geosearch.planninglabs.nyc). It sends back a point on
        the map. Your browser works out which district that point is in, so
        GeoSearch is never told the answer. Nothing is sent while you type,
        because there is no autocomplete. Tapping the map instead sends nothing
        at all.
      </>
    ),
  },
  {
    lead: "The events list.",
    body: (
      <>
        When the home page opens, your browser asks NYC Open Data
        (data.cityofnewyork.us) for the current Parks programs and permitted
        events, so the list is up to date. The request carries no cookie and
        nothing from this site that identifies you. NYC Open Data learns that a
        page on queenshub.pages.dev asked, plus what every browser sends with
        every request: its name and version, and your language setting. With
        JavaScript off, the list comes from a copy kept on this site and no
        request is made.
      </>
    ),
  },
  {
    lead: "Your IP address.",
    body: (
      <>
        Any request on the internet carries the address of the network it came
        from. GeoSearch and NYC Open Data receive it with the two requests
        above, and Cloudflare, which serves this site, receives it with every
        page, as any web host does. Cloudflare also asks browsers that support
        it to report page loads that fail, to Cloudflare&apos;s own address
        (a.nel.cloudflare.com). We run no analytics on top of that and do not
        look up or keep anything about individual visitors.
      </>
    ),
  },
  {
    lead: "Nothing on your device.",
    body: (
      <>
        No cookies, and nothing written to your browser&apos;s storage. Even the
        drawing you pick on the World&apos;s Fair page is forgotten when you
        leave.
      </>
    ),
  },
  {
    lead: "Links to other sites.",
    body: (
      <>
        Community boards, elected officials, civic groups and city agencies are
        linked to their own websites, which have their own privacy practices.
      </>
    ),
  },
  {
    lead: "Questions.",
    body: (
      <>
        Write to{" "}
        <a
          href="mailto:queens@axismecca.com"
          className="underline underline-offset-4"
        >
          queens@axismecca.com
        </a>
        . QUEENSHUB is built in Queens by axismecca, as part of axismecca :
        utilities, its line of free tools.
      </>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <main id="main" tabIndex={-1} className="flex-1">
      <SiteHeader />

      <section className="border-b-2 border-ink bg-paper-deep">
        <div className="mx-auto max-w-7xl px-5 pt-6 pb-12 md:pb-16">
          <TitleBlock no="Note" title="Privacy" stamp={`Checked ${CHECKED}`} />
          <h1 className="display misprint head-1 mt-10 md:mt-12">
            Nothing
            <br />
            saved.
          </h1>
          <p className="lead mt-6 text-ink-soft">
            QUEENSHUB has no accounts, no cookies, no analytics and no trackers,
            and it keeps nothing you type. Two features have to ask a public
            service for information. This page says exactly what they send.
          </p>
        </div>
      </section>

      <section className="border-b-2 border-ink">
        <div className="mx-auto max-w-7xl px-5 py-14 md:py-20">
          <div className="runhead">
            <p className="runhead-label">What leaves your browser</p>
            <p className="runhead-aside">and what does not</p>
          </div>
          <dl className="mt-6 max-w-3xl">
            {ENTRIES.map((e) => (
              <div
                key={e.lead}
                className="border-b border-ink/30 py-4 text-[1.02rem] leading-relaxed"
              >
                <dt className="brief-lead inline">{e.lead} </dt>
                <dd className="inline">{e.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <SiteFooter sheet="Note" title="Privacy" />
    </main>
  );
}
