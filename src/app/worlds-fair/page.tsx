import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import PlateStack from "@/components/plate/PlateStack";
import SheetSwitch from "@/components/plate/SheetSwitch";
import Reveal from "@/components/Reveal";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import Frame from "@/components/guide/Frame";
import SectionHead from "@/components/guide/SectionHead";
import TitleBlock from "@/components/guide/TitleBlock";

export const metadata: Metadata = {
  title: "The Flushing Meadows World's Fairs, 1939 & 1964 — QUEENSHUB",
  description:
    "Two world's fairs on the same Queens ground. The Trylon and Perisphere, and the Unisphere that replaced them over the Perisphere's own ring of piles, drawn as measured elevations from published dimensions.",
  keywords: [
    "1939 World's Fair Trylon Perisphere",
    "1964 World's Fair Unisphere",
    "Flushing Meadows Corona Park history",
    "Theme Center dimensions",
    "New York State Pavilion",
  ],
  alternates: { canonical: "/worlds-fair" },
  openGraph: {
    title: "Two Fairs, One Patch of Queens",
    description:
      "The Unisphere's foundation takes in the Perisphere's ring of piles. Both drawn as measured elevations.",
    type: "article",
    url: "/worlds-fair",
  },
};

const TIMELINE = [
  {
    year: "1910",
    what: "Around now the Corona Ash Dumps begin filling a tidal marsh on the Flushing River. This is the \"valley of ashes\" Fitzgerald drives past in The Great Gatsby.",
  },
  {
    year: "1935",
    what: "Robert Moses steers the planned fair to the ash dump. The fair would pay to clear it, and the city would get the cleared ground back as a park.",
  },
  {
    year: "1939",
    what: "The fair opens on April 30. At its center the Trylon, 610 ft, and the Perisphere, 180 ft across, on a ring of piles driven into the fill.",
  },
  {
    year: "1940",
    what: "The fair closes on October 27. The Theme Center is torn down and scrapped for war material. The steel goes into the war it was built to look past.",
  },
  {
    year: "1964",
    what: "The world comes back. The Unisphere rises on the Perisphere's site, on a foundation that takes in the old ring of piles plus 600 new ones. It is 140 ft tall, 120 ft across, 350 tons of stainless steel.",
  },
  {
    year: "Now",
    what: "The 1939 street grid is still legible in the park's paths, the Unisphere still stands, and the New York State Pavilion beside it is an active preservation fight.",
  },
];

export default function WorldsFairPage() {
  return (
    <main id="main" tabIndex={-1} className="flex-1">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: "The Flushing Meadows World's Fairs, 1939 and 1964",
          description:
            "Measured elevations of the 1939 Theme Center and the 1964 Unisphere, dimensioned from published figures.",
          about: {
            "@type": "Place",
            name: "Flushing Meadows Corona Park",
            address: {
              "@type": "PostalAddress",
              addressLocality: "Queens",
              addressRegion: "NY",
            },
          },
        }}
      />
      <SiteHeader />

      {/* Sheet 04 */}
      <section className="border-b-2 border-ink bg-paper-deep">
        <div className="mx-auto max-w-7xl px-5 pt-6 pb-12 md:pb-16">
          <TitleBlock
            no="Sheet 04 of 04"
            title="The World's Fairs"
            stamp="From published figures"
          />
          <p className="runhead-label mt-10 flex items-center gap-2.5 md:mt-12">
            <span aria-hidden="true" className="tiermark bg-lilac" />
            Flushing Meadows · 1939 &amp; 1964
          </p>
          <h1 className="display misprint head-1 mt-5">
            The same
            <br />
            piles.
          </h1>
          <p className="lead mt-6 text-ink-soft">
            Twice in twenty-five years the world came to a former ash dump in
            Queens. What almost nobody knows is that it came to the exact same
            spot: the Unisphere&apos;s foundation takes in the ring of piles driven
            for the Perisphere in 1939, still in the ground, plus 600 new ones.
            Two theme symbols, one ring of piles.
          </p>
        </div>
      </section>

      {/* Drawing set. Full width lets the plate's title block open to four columns. */}
      <section className="border-b-2 border-ink">
        <div className="mx-auto max-w-7xl px-5 py-14 md:py-20">
          <Reveal>
            <SectionHead
              mark="var(--color-lilac)"
              label="Two sheets, one drawing set"
              aside="heights are true"
              title={
                <>
                  Measured, not
                  <br />
                  illustrated.
                </>
              }
              lead="Orthographic elevations, which is the one view where the heights on your screen are true to each other, and that is what earns the dimension lines. The heights, diameters and ramp length are published figures."
            />
          </Reveal>

          <Reveal className="mt-8">
            <SheetSwitch />
          </Reveal>

          <Reveal className="mt-8">
            <PlateStack />
          </Reveal>

          <p className="note mt-6">
            Sheet order is not chronological. Sheet 1 is 1964 because the
            Unisphere is the one still standing and the one you have probably
            seen; 1939 is the sheet behind it. On a phone the dimensions are
            listed beside the drawing instead of on it.
          </p>
        </div>
      </section>

      {/* Timeline */}
      <section className="mx-auto max-w-7xl px-5 py-14 md:py-20">
        <Reveal>
          <SectionHead
            mark="var(--color-lilac)"
            label="The ground"
            aside="1910 to now"
            title={
              <>
                Ash dump to
                <br />
                world&apos;s fair, twice.
              </>
            }
          />
        </Reveal>

        <ol className="mt-10 border-t-2 border-ink">
          {TIMELINE.map((item, i) => (
            <Reveal
              key={item.year}
              delay={i * 50}
              as="li"
              className="flex flex-col gap-2 border-b-[1.5px] border-ink py-5 sm:flex-row sm:gap-8"
            >
              <p className="display shrink-0 text-[1.9rem] leading-none text-lilac-deep sm:w-28">
                {item.year}
              </p>
              <p className="max-w-3xl text-[1.05rem] leading-relaxed">{item.what}</p>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* Still there */}
      <section className="mx-auto max-w-7xl px-5 py-14 md:py-20">
        <Reveal>
          <SectionHead
            mark="var(--color-lilac)"
            label="Go and look"
            aside="Flushing Meadows Corona Park"
            title={
              <>
                Most of it is
                <br />
                still there.
              </>
            }
            lead="Flushing Meadows Corona Park sits in no community district at all. It is a joint interest area, which is why a complaint about it goes to Parks rather than to Board 7. The park is bordered by community districts 3, 4, 6, 7 and 8."
          />
        </Reveal>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {[
            {
              h: "The Unisphere",
              p: "Still standing on the Perisphere's site, and billed as the world's largest model globe.",
            },
            {
              h: "The New York State Pavilion",
              p: "Philip Johnson's \"Tent of Tomorrow\" and its three observation towers, from 1964. Derelict for decades and the subject of a live preservation campaign.",
            },
            {
              h: "The 1939 street grid",
              p: "The fair's radiating avenues are still legible in the park's path layout. Walk out from the Unisphere and you are walking a 1939 plan.",
            },
          ].map((item, i) => (
            <Reveal key={item.h} delay={i * 60}>
              <Frame className="h-full" fig={`Fig. ${i + 1}`} tab="Still standing">
                <h3 className="display text-[1.3rem] leading-[0.95]">{item.h}</h3>
                <p className="mt-3.5 text-[1rem] leading-relaxed text-ink-soft">
                  {item.p}
                </p>
              </Frame>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-14">
          <div className="border-2 border-ink bg-atomic p-7 text-ink md:p-9">
            <div className="runhead">
              <p className="runhead-label">Back to the present</p>
              <p className="runhead-aside">sheet 01</p>
            </div>
            <h3 className="display head-3 mt-5">
              The park has five
              <br />
              community districts around it.
            </h3>
            <p className="mt-4 max-w-xl text-[1.02rem] leading-relaxed">
              If you live in one of them, the board that meets about this park is
              on the map — along with everyone else who represents your address.
            </p>
            <Link
              href="/#find"
              className="btn mt-6"
            >
              Find my district →
            </Link>
          </div>
        </Reveal>

        <p className="note mt-14">
          The heights, diameters and ramp length are published figures, not survey
          data, and the drawings say so on their own face. The Landmarks
          Preservation Commission&apos;s 1995 report on the Unisphere records that
          its foundation takes in the Perisphere&apos;s ring of piles, left in the
          ground after the 1939 fair, reinforced with 600 new 100-foot piles.
        </p>
      </section>

      <SiteFooter sheet="Sheet 04" title="The World's Fairs" />
    </main>
  );
}
