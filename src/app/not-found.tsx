/** Exported as 404.html, which Cloudflare Pages serves for any unknown path. */

import type { Metadata } from "next";
import Link from "next/link";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import TitleBlock from "@/components/guide/TitleBlock";

export const metadata: Metadata = {
  title: "Page not found · QUEENSHUB",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <main id="main" tabIndex={-1} className="flex-1">
      <SiteHeader />

      <section className="border-b-2 border-ink bg-paper-deep">
        <div className="mx-auto max-w-7xl px-5 pt-6 pb-14 md:pb-20">
          <TitleBlock no="No sheet" title="Page not found" stamp="Error 404" />
          <h1
            className="display misprint head-1 mt-10 md:mt-12"
            style={{ ["--misprint-b" as string]: "var(--color-jet)" }}
          >
            Not on
            <br />
            the map.
          </h1>
          <p className="mt-6 max-w-xl text-[1.08rem] leading-relaxed">
            There is no page at this address. The guide has four sheets and one
            page for each of the 14 community districts, and all of them start
            from here.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/#find" className="btn btn--atomic">
              Find my district
            </Link>
            <Link href="/who-runs-queens" className="btn">
              Who runs Queens
            </Link>
            <Link href="/who-to-call" className="btn">
              Who to call
            </Link>
            <Link href="/worlds-fair" className="btn">
              World&apos;s Fair
            </Link>
          </div>
        </div>
      </section>

      <SiteFooter sheet="No sheet" title="Page not found" />
    </main>
  );
}
