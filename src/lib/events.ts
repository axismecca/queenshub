// Event normalizers shared by the static snapshot and the live fetch, so both lists match.

/** The list covers this many days, today included. The home page label says "The next two weeks". */
export const WINDOW_DAYS = 14;

/**
 * The calendar day in Queens, as "2026-08-14". Both feeds carry local New York
 * times with no zone, so "today" has to be New York's day too, not UTC's
 * (after 7pm UTC is already tomorrow).
 */
export const queensDay = (at: Date) =>
  at.toLocaleDateString("en-CA", { timeZone: "America/New_York" });

/** "2026-11-26" plus 14 -> "2026-12-10". Pure date arithmetic, no time zone. */
export function addDays(day: string, n: number) {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** The first day after the window that starts on `today`. */
export const windowEnd = (today: string) => addDays(today, WINDOW_DAYS);

/**
 * Both feeds send `Access-Control-Allow-Origin: *`, so a browser can ask. The
 * permit request is bounded to the window: unbounded it ran to December 2027.
 * The Parks feed only ever holds about two weeks, so it is filtered after.
 */
export function eventFeeds(today: string) {
  return [
    "https://data.cityofnewyork.us/resource/w3wp-dpdi.json?$limit=5000",
    "https://data.cityofnewyork.us/resource/tvpp-9vvx.json" +
      `?$where=event_borough='Queens' AND start_date_time >= '${today}T00:00:00'` +
      ` AND start_date_time < '${windowEnd(today)}T00:00:00'` +
      "&$order=start_date_time&$limit=3000",
  ] as const;
}

/** One date a program or permit runs on. */
export type Occurrence = {
  /** "2026-08-14" */
  date: string;
  /** "07:00", local. Null for permits: the city's permit time is usually setup. */
  time: string | null;
  /** Parks links are per date. */
  url: string | null;
};

export type QueensEvent = {
  title: string;
  /** The park or street. */
  park: string | null;
  location: string | null;
  category: string | null;
  /** Every date inside the window, earliest first, no repeats. */
  occurrences: Occurrence[];
  /** Community district, when the permit named a real one (1–14). */
  cd?: number | null;
  agency?: string | null;
  streetClosure?: string | null;
  source: "parks" | "permits";
};

export type EventBundle = {
  asOf: string;
  sourceNote: string;
  /** The feeds' own Last-Modified header, as ISO, when they sent one. */
  parksUpdated?: string | null;
  permitsUpdated?: string | null;
  /** The last date the Parks feed holds for Queens. */
  parksThrough?: string | null;
  parks: QueensEvent[];
  permits: QueensEvent[];
};

/** A Last-Modified header as ISO, or null. The header is CORS-safelisted, so a browser can read it. */
export function lastModified(header: string | null | undefined) {
  if (!header) return null;
  const t = Date.parse(header);
  return Number.isNaN(t) ? null : new Date(t).toISOString();
}

/** Adds one occurrence to a group, keeping dates sorted and distinct. */
function addOccurrence(group: QueensEvent, occ: Occurrence) {
  if (group.occurrences.some((o) => o.date === occ.date)) return;
  group.occurrences.push(occ);
  group.occurrences.sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * The events still ahead on `today`, each with only its remaining dates in the
 * window, nearest first. Run at build time and again in the reader's browser,
 * so a snapshot taken days ago never shows a past date as upcoming and a
 * recurring program is dated by its next session, not its first.
 */
export function upcoming(events: QueensEvent[], today: string): QueensEvent[] {
  const end = windowEnd(today);
  return events
    .map((e) => ({
      ...e,
      occurrences: e.occurrences.filter((o) => o.date >= today && o.date < end),
    }))
    .filter((e) => e.occurrences.length > 0)
    .sort(
      (a, b) =>
        a.occurrences[0].date.localeCompare(b.occurrences[0].date) ||
        a.title.localeCompare(b.title),
    );
}

/* Parks: NYC Open Data w3wp-dpdi, "Upcoming 14 Days", when NYC Parks updates it */

/** The last Queens date the Parks feed holds. */
export function parksThrough(rows: Record<string, unknown>[]) {
  let last: string | null = null;
  for (const r of rows) {
    if (!String(r.parkids ?? "").trim().startsWith("Q")) continue;
    const date = String(r.startdate ?? r.starttime ?? "").slice(0, 10);
    if (date && (!last || date > last)) last = date;
  }
  return last;
}

/** The feed has one row per occurrence; this groups them into one entry per program. */
export function normalizeParks(rows: Record<string, unknown>[], today: string): QueensEvent[] {
  const groups = new Map<string, QueensEvent>();

  for (const r of rows) {
    const parkids = String(r.parkids ?? "").trim();
    // The dataset has no borough field; every Queens park id starts with `Q`.
    if (!parkids.startsWith("Q")) continue;

    const title = String(r.title ?? "").trim();
    // Cancellation is marked in the title ("CANCELED: Cardio Sculpt"), not a status field.
    if (!title || /^cancel(l)?ed\b/i.test(title)) continue;

    const park = String(r.parknames ?? "").trim();
    // The feed may carry the date as `startdate` or only as `starttime` (ISO timestamp).
    const date = String(r.startdate ?? r.starttime ?? "").slice(0, 10);
    if (!park || !date) continue;

    const link = r.link as { url?: string } | undefined;
    const occ: Occurrence = {
      date,
      time: r.starttime ? String(r.starttime).slice(11, 16) || null : null,
      // The feed sends plain-HTTP nycgovparks.org links; upgrade that host only.
      url:
        link?.url?.replace(/^http:\/\/(www\.)?nycgovparks\.org\//, "https://www.nycgovparks.org/") ??
        null,
    };

    const key = `${title}|${park}`;
    const existing = groups.get(key);
    if (existing) {
      addOccurrence(existing, occ);
      continue;
    }

    groups.set(key, {
      title,
      park,
      location: String(r.location ?? "").trim() || null,
      // First of up to five pipe-separated tags.
      category: String(r.categories ?? "").split("|")[0].trim() || null,
      occurrences: [occ],
      source: "parks",
    });
  }

  return upcoming([...groups.values()], today);
}

/* Permits: NYC Open Data tvpp-9vvx */

/** League field bookings. Excluded by type, since their names look like real events. */
const FIELD_PERMITS = new Set(["Sport - Youth", "Sport - Adult"]);

const JUNK_NAMES = new Set([
  "miscellaneous",
  "n/a",
  "na",
  "tbd",
  "test",
  "other",
  "event",
  "special event",
  "barbecue",
  "bbq",
  "picnic",
  "party",
  "celebration",
  "birthday",
  "birthday party",
  "family reunion",
  "reunion",
  "gathering",
  "cookout",
  "baby shower",
  "wedding",
]);

const NOT_AN_EVENT = /\b(construction|closure|maintenance|repaving|demolition)\b/i;

export function normalizePermits(rows: Record<string, unknown>[], today: string): QueensEvent[] {
  const groups = new Map<string, QueensEvent>();

  for (const r of rows) {
    if (FIELD_PERMITS.has(String(r.event_type ?? "").trim())) continue;

    const title = String(r.event_name ?? "").trim();
    if (!title || JUNK_NAMES.has(title.toLowerCase()) || NOT_AN_EVENT.test(title)) {
      continue;
    }

    const date = String(r.start_date_time ?? "").slice(0, 10);
    if (!date) continue;

    // `community_board` arrives as "7," or a list, and may be a park code ("82,"); keep 1 to 14 only.
    const digits = String(r.community_board ?? "").split(",")[0].replace(/\D/g, "");
    const board = digits ? Number(digits) : null;
    const cd = board !== null && board >= 1 && board <= 14 ? board : null;

    // The dataset documents `start_date_time` as "for most events ... the setup
    // time", so no time is shown for a permit, only its date.
    const occ: Occurrence = { date, time: null, url: null };

    const location = String(r.event_location ?? "").trim();
    const key = `${title.toLowerCase()}|${location}`;
    const existing = groups.get(key);
    if (existing) {
      addOccurrence(existing, occ);
      continue;
    }

    groups.set(key, {
      title,
      // "Forest Park: Forest Park Drive (Race)": the place is before the colon.
      park: location.split(":")[0].trim() || null,
      location: location || null,
      category: String(r.event_type ?? "").trim() || null,
      cd,
      agency: String(r.event_agency ?? "").trim() || null,
      streetClosure:
        r.street_closure_type && r.street_closure_type !== "N/A"
          ? String(r.street_closure_type)
          : null,
      occurrences: [occ],
      source: "permits",
    });
  }

  return upcoming([...groups.values()], today);
}
