"use client";

/** Community board seats, then the civic organizations in `civics.json` grouped by type. */

import { useMemo, useState } from "react";
import { useBundle } from "@/lib/use-queens-data";
import { civicTypeLabel, type CivicBundle, type Civic } from "@/lib/queens";

const GROUPS: { key: string; types: string[]; label: string; blurb: string }[] = [
  {
    key: "bid",
    types: ["bid"],
    label: "Business improvement districts",
    blurb:
      "Each one speaks for a commercial strip — sanitation, streetscape, events, and a real voice at the community board. If you run a shop, this is your organization whether you have met them or not.",
  },
  {
    key: "civic",
    types: ["civic-association", "neighborhood-association"],
    label: "Civic & neighborhood associations",
    blurb:
      "The oldest form of organized Queens. They show up to land use hearings, they know the district manager by name, and they are almost always looking for members.",
  },
  {
    key: "community",
    types: ["community-org", "advocacy"],
    label: "Community & advocacy organizations",
    blurb:
      "Tenant organizing, immigrant services, worker centers, mutual aid. Several serve particular immigrant communities, such as Nepali-speaking and Korean American New Yorkers.",
  },
  {
    key: "cultural",
    types: ["cultural", "umbrella"],
    label: "Cultural institutions",
    blurb:
      "Museums, theaters, gardens and the umbrella groups that coordinate them. Many offer tours, classes and public programs.",
  },
];

function OrgCard({ org }: { org: Civic }) {
  return (
    <li className="frame frame--paper flex h-full flex-col p-4">
      <p className="eyebrow text-[0.6rem] text-ink/70">
        {civicTypeLabel(org.type)}
        {org.confidence === "low" && " · listed by the board, unconfirmed"}
      </p>
      <h4 className="mt-2 font-sans text-[1.02rem] font-semibold leading-snug">
        {org.website ? (
          <a
            href={org.website}
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-ink/30 decoration-2 underline-offset-[3px] hover:decoration-ink"
          >
            {org.name} ↗
          </a>
        ) : (
          org.name
        )}
      </h4>
      {org.neighborhoods.length > 0 && (
        <p className="mt-1.5 font-mono text-[0.66rem] leading-snug text-ink-soft">
          {org.neighborhoods.slice(0, 4).join(" · ")}
        </p>
      )}
      <p className="mt-2.5 text-[0.92rem] leading-snug text-ink-soft">
        {org.description}
      </p>
    </li>
  );
}

export default function GetInvolved() {
  const { data, failed } = useBundle<CivicBundle>("/data/civics.json");
  const [openGroup, setOpenGroup] = useState<string | null>(null);

  /* `byBoard` is keyed by district; flatten it to regroup by type. */
  const all = useMemo(() => {
    if (!data) return [] as Civic[];
    return Object.values(data.byBoard)
      .flat()
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [data]);

  const grouped = useMemo(
    () =>
      GROUPS.map((g) => ({
        ...g,
        orgs: all.filter((o) => g.types.includes(o.type)),
      })).filter((g) => g.orgs.length > 0),
    [all],
  );

  return (
    <div>
      {/* Community board seat */}
      <div className="border-2 border-ink bg-atomic text-ink">
        <div className="frame-tab">
          <span className="frame-fig">Your block</span>
          <span>The one you can actually join</span>
        </div>
        <div className="frame-body">
        <h3 className="display head-3">
          Your community board
          <br />
          has open seats.
        </h3>
        <p className="mt-4 max-w-2xl text-[1.05rem] leading-relaxed">
          Up to 50 unpaid members per board, two-year terms, and applications go
          through the Borough President&apos;s office. They open each January
          and close in mid-February, for terms that start in April. At least
          half the seats are filled on the nomination of local Council members.
          You have to be at least 16 and a New York City resident, and you have
          to live, work or have a real stake in the district. It is one of the
          few seats in Queens government an ordinary resident can simply apply
          for.
        </p>
        <p className="mt-4 max-w-2xl text-[0.98rem] leading-relaxed">
          Boards meet in public every month from September to June, whether or
          not you apply, and the district manager is the single most useful
          phone number in local government. Both are on your district&apos;s page.
        </p>
        <a
          href="https://www.queensbp.nyc.gov/community-boards/"
          target="_blank"
          rel="noopener noreferrer"
          className="btn mt-6"
        >
          Borough President&apos;s application ↗
        </a>
        </div>
      </div>

      {/* Organizations */}
      {failed ? (
        <p className="note mt-8">
          The organization list didn&apos;t load. Every district page carries the
          groups for that district.
        </p>
      ) : (
        <div className="mt-8 space-y-4">
          {grouped.map((g) => {
            const open = openGroup === g.key;
            return (
              <div key={g.key} className="border-[1.5px] border-ink bg-paper">
                <h3>
                  <button
                    type="button"
                    onClick={() => setOpenGroup(open ? null : g.key)}
                    aria-expanded={open}
                    className="flex w-full items-baseline justify-between gap-4 px-5 py-4 text-left hover:bg-paper-deep"
                  >
                    <span>
                      <span className="display block text-xl leading-[0.95]">
                        {g.label}
                      </span>
                      <span className="mt-2 block max-w-2xl text-[0.96rem] leading-snug text-ink-soft">
                        {g.blurb}
                      </span>
                    </span>
                    <span className="flex shrink-0 items-baseline gap-2.5">
                      <span className="display text-2xl leading-none">
                        {g.orgs.length}
                      </span>
                      <span
                        aria-hidden="true"
                        className="font-mono text-sm text-ink/70"
                      >
                        {open ? "−" : "+"}
                      </span>
                    </span>
                  </button>
                </h3>

                {open && (
                  <ul className="grid gap-3 border-t-[1.5px] border-ink bg-paper-deep p-4 sm:grid-cols-2 lg:grid-cols-3">
                    {g.orgs.map((org) => (
                      <OrgCard key={org.name} org={org} />
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      )}

      {data && (
        <p className="note mt-6">
          {data.note}
        </p>
      )}
    </div>
  );
}
