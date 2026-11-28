"use client";

/**
 * Upcoming Queens events. The snapshot is rendered into the page, filtered to
 * the build day, so it reads without JavaScript. With it, both NYC Open Data
 * feeds are fetched and replace the snapshot, and the list is filtered again
 * to the reader's own day.
 */

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { districtPath } from "@/lib/queens";
import {
  eventFeeds,
  lastModified,
  normalizeParks,
  normalizePermits,
  parksThrough,
  queensDay,
  upcoming,
  windowEnd,
  type EventBundle,
  type QueensEvent,
} from "@/lib/events";

/** "2026-08-14" -> "Fri, Aug 14" */
function human(date: string) {
  const d = new Date(`${date}T12:00:00`);
  return d.toLocaleDateString("en-US", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

/** "2026-11-13" -> "November 13" */
function long(date: string) {
  return new Date(`${date}T12:00:00`).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
  });
}

/** "07:00" -> "7am", "14:30" -> "2:30pm" */
function clock(time: string | null) {
  if (!time) return null;
  const [h, m] = time.split(":").map(Number);
  if (Number.isNaN(h)) return null;
  const suffix = h < 12 ? "am" : "pm";
  const hour = h % 12 === 0 ? 12 : h % 12;
  return m ? `${hour}:${String(m).padStart(2, "0")}${suffix}` : `${hour}${suffix}`;
}

type Freshness = "snapshot" | "live" | "offline";

const never = () => () => {};

/** The day of a feed's Last-Modified header in New York, or null. */
const updatedDay = (iso: string | null | undefined) => (iso ? queensDay(new Date(iso)) : null);

export default function QueensEvents({
  snapshot,
  builtOn,
}: {
  snapshot: EventBundle;
  /** The New York day the page was prerendered, so the HTML never lists a day before it. */
  builtOn: string;
}) {
  const [live, setLive] = useState<EventBundle | null>(null);
  const [freshness, setFreshness] = useState<Freshness>("snapshot");
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const day = queensDay(new Date());
        const [parksFeed, permitsFeed] = await Promise.all(
          eventFeeds(day).map((url) =>
            fetch(url, {
              /* The site promises readers no cookies or identifiers are sent. */
              credentials: "omit",
              headers: { accept: "application/json" },
            }).then(async (r) => {
              if (!r.ok) throw new Error(String(r.status));
              /* Last-Modified is CORS-safelisted, so the browser may read it. */
              return { rows: await r.json(), updated: lastModified(r.headers.get("last-modified")) };
            }),
          ),
        );
        if (cancelled) return;
        setLive({
          asOf: new Date().toISOString(),
          sourceNote: "",
          parksUpdated: parksFeed.updated,
          permitsUpdated: permitsFeed.updated,
          parksThrough: parksThrough(parksFeed.rows),
          parks: normalizeParks(parksFeed.rows, day),
          permits: normalizePermits(permitsFeed.rows, day),
        });
        setFreshness("live");
      } catch {
        /* Keep the snapshot; the provenance line says it is not live. */
        if (!cancelled) setFreshness("offline");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const bundle = live ?? snapshot;

  /* The prerendered page counts from the day it was built; the browser from the reader's today. */
  const today = useSyncExternalStore(never, () => queensDay(new Date()), () => builtOn);
  const events: QueensEvent[] = upcoming([...bundle.permits, ...bundle.parks], today);

  const parksDay = updatedDay(bundle.parksUpdated);
  const permitsDay = updatedDay(bundle.permitsUpdated);
  /* The Parks feed stops where NYC Parks last filled it, which can be short of the two weeks. */
  const parksShort =
    !!bundle.parksThrough && bundle.parksThrough < windowEnd(today) && bundle.parksThrough >= today
      ? bundle.parksThrough
      : null;

  const shown = showAll ? events : events.slice(0, 12);

  if (!events.length) {
    return (
      <div className="frame frame-body">
        <p className="display text-xl">Nothing listed right now.</p>
        <p className="mt-3 text-[1rem] leading-relaxed text-ink-soft">
          The city&apos;s parks list covers about two weeks from whenever NYC
          Parks last updated it, and its permit list only holds what has been
          applied for, so a quiet two weeks looks like this. NYC Parks and
          Queens Public Library both publish their own calendars further out.
        </p>
      </div>
    );
  }

  return (
    <div>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((e) => {
          const next = e.occurrences[0];
          return (
          <li
            key={`${e.source}-${e.title}-${next.date}-${e.park ?? ""}`}
            className="frame frame--paper flex h-full flex-col p-4"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <p className="eyebrow">{human(next.date)}</p>
              {clock(next.time) && (
                <p className="font-mono text-[0.68rem] text-ink-soft">
                  {clock(next.time)}
                </p>
              )}
            </div>

            <h3 className="mt-2 font-sans text-[1.06rem] font-semibold leading-snug">
              {next.url ? (
                <a
                  href={next.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-ink/30 decoration-2 underline-offset-[3px] hover:decoration-ink"
                >
                  {e.title} ↗
                </a>
              ) : (
                e.title
              )}
            </h3>

            {e.park && (
              <p className="mt-1.5 text-[0.94rem] italic leading-snug text-ink-soft">
                {e.park}
              </p>
            )}

            <div className="mt-auto flex flex-wrap items-center gap-2 pt-3">
              {e.category && (
                <span className="border border-ink/30 px-1.5 py-0.5 font-mono text-[0.62rem] tracking-wide text-ink/70">
                  {e.category}
                </span>
              )}
              {e.occurrences.length > 1 && (
                <span className="font-mono text-[0.62rem] text-ink-soft">
                  +{e.occurrences.length - 1} more {e.occurrences.length === 2 ? "date" : "dates"}
                </span>
              )}
              {e.cd != null && (
                <Link
                  href={districtPath(`QN${String(e.cd).padStart(2, "0")}`)}
                  className="tap tap--wide bg-atomic px-1.5 py-0.5 font-mono text-[0.62rem] font-bold text-ink hover:bg-ink hover:text-paper"
                >
                  CD {e.cd}
                </Link>
              )}
            </div>
          </li>
          );
        })}
      </ul>

      {events.length > shown.length && (
        <button
          type="button"
          onClick={() => setShowAll(true)}
          className="btn mt-5"
        >
          Show all {events.length}
        </button>
      )}

      {/* Provenance */}
      <p className="note mt-6 border-l-[3px] border-ink pl-3">
        {freshness === "live" ? (
          <>
            <strong className="text-ink">Fetched just now</strong> from NYC
            Open Data, straight from your browser to the city&apos;s open-data
            host. No cookie, no identifier, nothing about you.
          </>
        ) : freshness === "offline" ? (
          <>
            <strong className="text-ink">Snapshot.</strong> The city&apos;s
            feeds didn&apos;t answer, so this is the list as it stood on{" "}
            {human(queensDay(new Date(bundle.asOf)))}, with anything already
            past taken out.
          </>
        ) : (
          <>
            <strong className="text-ink">Snapshot</strong> from{" "}
            {human(queensDay(new Date(bundle.asOf)))}. Anything dated before
            today has already happened.
          </>
        )}{" "}
        {parksDay && (
          <>
            NYC Parks last updated its list on {long(parksDay)}
            {parksShort ? <>, so it only runs to {long(parksShort)}</> : null}.{" "}
          </>
        )}
        {permitsDay && <>The city&apos;s permit list was last updated on {long(permitsDay)}. </>}
        The permit list is every event application the city has approved, so it
        also holds bookings by schools and groups that may not be open to all.
        Permits show a date but no time, because the city&apos;s permit time is
        usually when setup starts. League field bookings are left out, and so
        are private park permits filed as &ldquo;Picnic&rdquo; or
        &ldquo;Barbecue&rdquo;, since those are somebody&apos;s family, not an
        event.
      </p>
    </div>
  );
}
