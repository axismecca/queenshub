/** One prerendered page per community district. */

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import CopyLink from "@/components/CopyLink";
import DistrictDetail from "@/components/DistrictDetail";
import DistrictNavMap from "@/components/DistrictNavMap";
import JsonLd from "@/components/JsonLd";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import TitleBlock from "@/components/guide/TitleBlock";
import { SEAT_GROUPS, districtPath } from "@/lib/queens";
import { districtSchema } from "@/lib/schema";
import {
  civicsForBoard,
  getDistrict,
  getQueens,
  landmarksInDistrict,
} from "@/lib/server-data";

export function generateStaticParams() {
  return getQueens().districts.map((d) => ({ code: d.code }));
}

/** "Shanel Thomas-Henry and Ty Hankerson" */
function nameList(names: string[]) {
  if (names.length <= 1) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

/** Pick the first tail that keeps the description within 160 characters. */
const DESCRIPTION_TAILS = [
  "plus every council member, assembly member, state senator and representative covering at least half a percent of it.",
  "plus every elected official whose district covers at least half a percent of it.",
  "plus the elected officials whose districts cover it.",
];

function fitDescription(head: string) {
  const tail =
    DESCRIPTION_TAILS.find((t) => head.length + t.length <= 160) ??
    DESCRIPTION_TAILS[DESCRIPTION_TAILS.length - 1];
  return head + tail;
}

export async function generateMetadata(
  props: PageProps<"/district/[code]">,
): Promise<Metadata> {
  const { code } = await props.params;
  const district = getDistrict(code);
  if (!district) return { title: "District not found — QUEENSHUB" };

  const council = nameList(
    district.council.flatMap((s) => (s.official?.name ? [s.official.name] : [])),
  );
  const title = `Community District ${district.number}: ${district.name} — QUEENSHUB`;
  const path = districtPath(district.code);

  const description = fitDescription(
    `Who represents ${district.name}, Queens: Community Board ${district.number}, `,
  );
  const social = council
    ? `Community Board ${district.number}, Council Members ${council}, and the state and federal seats covering ${district.name}.`
    : `Your community board and the elected officials for ${district.name}, Queens.`;

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description: social,
      type: "article",
      url: path,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: social,
    },
  };
}

export default async function DistrictPage(props: PageProps<"/district/[code]">) {
  const { code } = await props.params;
  const district = getDistrict(code);
  if (!district) notFound();

  const { asOf, electionCaveat, sourceNote } = getQueens();
  const landmarks = landmarksInDistrict(district.number);
  const civics = civicsForBoard(district.number);

  const seatCount = SEAT_GROUPS.reduce((n, g) => n + district[g.key].length, 0);

  return (
    <main id="main" tabIndex={-1} className="flex-1">
      <JsonLd
        data={districtSchema({
          code: district.code,
          number: district.number,
          name: district.name,
          neighborhoods: district.board?.neighborhoods ?? [],
        })}
      />
      <SiteHeader />

      {/* District sheet */}
      <section className="border-b-2 border-ink bg-paper-deep">
        <div className="mx-auto max-w-7xl px-5 pt-6 pb-12 md:pb-14">
          <TitleBlock
            no={`District ${district.code} · ${String(district.number).padStart(2, "0")} of 14`}
            title={`Community District ${district.number}`}
            stamp={`Checked ${asOf}`}
          />

          <p className="runhead-label mt-10 flex items-center gap-2.5 md:mt-12">
            <span aria-hidden="true" className="tiermark bg-atomic" />
            <Link
              href="/#find"
              className="tap-box underline decoration-ink/30 decoration-2 underline-offset-4 hover:decoration-ink"
            >
              Queens
            </Link>
            <span aria-hidden="true">·</span>
            Community District {district.number}
          </p>

          <h1 className="display misprint head-1 mt-5">{district.name}</h1>

          {district.board && (
            <p className="lead mt-6 italic text-ink-soft">
              {district.board.neighborhoods.join(" · ")}
            </p>
          )}

          <dl className="figures mt-10 text-ink">
            {[
              ["Community Board", String(district.number)],
              ["Elected seats covering it", String(seatCount)],
              ["Land area", `${(district.areaKm2 * 0.386102).toFixed(1)} sq mi`],
              ["Landmarks", String(landmarks.length)],
            ].map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Body */}
      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-14 lg:grid-cols-[320px_minmax(0,1fr)] md:py-20">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <DistrictNavMap code={district.code} />
          <p className="note mt-3">
            You are in {district.number}. Tap any other district to move there.
          </p>
          <div className="mt-4">
            <CopyLink />
          </div>
          <Link href="/#find" className="btn btn--sm mt-3 w-full justify-center">
            Look up an address
          </Link>
        </aside>

        <div>
          <div className="runhead">
            <p className="runhead-label">Everything on this ground</p>
            <p className="runhead-aside">board, seats, landmarks, groups</p>
          </div>
          <DistrictDetail
            district={district}
            landmarks={landmarks}
            civics={civics}
            electionCaveat={electionCaveat}
            asOf={asOf}
            variant="page"
          />
          <p className="note mt-4">{sourceNote}</p>
        </div>
      </section>

      <SiteFooter
        sheet={`District ${district.code}`}
        title={district.name}
      />
    </main>
  );
}
