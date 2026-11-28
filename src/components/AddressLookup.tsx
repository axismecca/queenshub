"use client";

/**
 * Address to community district, and to the council, assembly, senate and
 * congressional district it sits in. Only the address leaves the device, sent
 * to NYC Planning Labs' GeoSearch; every district is computed in the browser.
 * The GeoSearch host must stay in the CSP connect-src or the lookup fails.
 *
 * Not the US Census geocoder: it sends no CORS headers and misses Queens'
 * hyphenated house numbers. No autocomplete, so keystrokes are never sent.
 */

import { useRef, useState } from "react";
import {
  areaContaining,
  districtsNear,
  locateDistrict,
  locateSeats,
  nearestDistrict,
  sameAddress,
  typedAddress,
  ZIP_ONLY,
  type AreaCollection,
  type CDCollection,
  type SeatCollection,
} from "@/lib/geo";
import { JIA_FILE } from "@/data/gov-map";
import type { AddressSeats } from "@/lib/queens";

const GEOSEARCH = "https://geosearch.planninglabs.nyc/v2/search";

type GeoSearchFeature = {
  geometry: { coordinates: [number, number] };
  properties: {
    label?: string;
    borough?: string;
    name?: string;
    housenumber?: string;
    street?: string;
  };
};

type Result =
  | { kind: "idle" }
  | { kind: "searching" }
  | {
      kind: "found";
      label: string;
      code: string;
      approximate: boolean;
      marked: boolean;
      /** What the reader typed, when the match is a different house number or street. */
      missed: string | null;
      /** Other community districts close enough that the simplified outline could be wrong. */
      near: string[];
    }
  /** In Queens, but in a park or airport that belongs to no district. */
  | {
      kind: "unboarded";
      label: string;
      area: string;
      code: string;
      marked: boolean;
      missed: string | null;
    }
  /** The geocoder matched a street, not a building on it. */
  | { kind: "street"; street: string }
  /** Only a ZIP code was typed. Nothing is sent. */
  | { kind: "zip" }
  | { kind: "elsewhere"; label: string; borough: string }
  | { kind: "none" }
  | { kind: "error" };

/** "41-17 ", "3720 ", "190C ": a house number at the start of what was typed. */
const HOUSE_NUMBER = /^\s*\d+(?:-\d+)?[a-z]?\s+\S/i;

/** Parks and airports, fetched once (same origin) when a point is outside every district. */
let areasRequest: Promise<AreaCollection | null> | null = null;
function loadAreas() {
  areasRequest ??= fetch(JIA_FILE)
    .then((r) => (r.ok ? (r.json() as Promise<AreaCollection>) : null))
    .catch(() => null);
  return areasRequest;
}

/**
 * Legislative district shapes, fetched once (same origin) on the first search.
 * A failed load is dropped so the next search tries again.
 */
const SEATS_FILE = "/data/queens-seats.json";
let seatsRequest: Promise<SeatCollection | null> | null = null;
function loadSeats() {
  seatsRequest ??= fetch(SEATS_FILE)
    .then((r) => (r.ok ? (r.json() as Promise<SeatCollection>) : null))
    .catch(() => null)
    .then((seats) => {
      if (!seats) seatsRequest = null;
      return seats;
    });
  return seatsRequest;
}

/** The community district answer never waits longer than this for the seat shapes. */
const SEATS_WAIT_MS = 4000;
function soon<T>(work: Promise<T>): Promise<T | null> {
  return Promise.race([
    work,
    new Promise<null>((resolve) => setTimeout(() => resolve(null), SEATS_WAIT_MS)),
  ]);
}

const boroughName = (b: string) => (/^(the )?bronx$/i.test(b) ? "the Bronx" : b);

/** "QN07" -> 7 */
const cdNumber = (code: string) => Number(code.slice(2));

/** [7, 8] -> "7 and 8"; [7, 8, 11] -> "7, 8 and 11" */
const listed = (ns: number[]) =>
  ns.length < 2 ? String(ns[0] ?? "") : `${ns.slice(0, -1).join(", ")} and ${ns[ns.length - 1]}`;

/** Said before the answer when the match is not the building typed. */
function Missed({ typed, label, marked }: { typed: string; label: string; marked: boolean }) {
  return (
    <>
      We couldn&apos;t find {typed}. The closest match is{" "}
      <strong>{label}</strong>
      {marked
        ? "; these are its representatives, marked in the list."
        : ", and the answer is for that address."}{" "}
      Check the house number and street if that is not your building.
    </>
  );
}

export default function AddressLookup({
  geo,
  onResolve,
}: {
  geo: CDCollection | null;
  /** `here` is absent when the seat shapes did not load. */
  onResolve: (code: string, here?: AddressSeats) => void;
}) {
  const [address, setAddress] = useState("");
  const [result, setResult] = useState<Result>({ kind: "idle" });
  const inFlight = useRef<AbortController | null>(null);

  async function search(e: React.FormEvent) {
    e.preventDefault();
    const query = address.trim();
    if (!query || !geo) return;

    // A ZIP code covers several districts. Say so here, before anything is sent.
    if (ZIP_ONLY.test(query)) {
      inFlight.current?.abort();
      return setResult({ kind: "zip" });
    }

    inFlight.current?.abort();
    const controller = new AbortController();
    inFlight.current = controller;
    setResult({ kind: "searching" });

    // Starts now so it is usually ready by the time the geocoder answers.
    const seatsPending = loadSeats();

    try {
      const url = `${GEOSEARCH}?text=${encodeURIComponent(query)}&size=5`;
      const response = await fetch(url, { signal: controller.signal });
      if (!response.ok) throw new Error(String(response.status));

      const body: { features?: GeoSearchFeature[] } = await response.json();
      const matches = body.features ?? [];
      if (!matches.length) return setResult({ kind: "none" });

      // Prefer a Queens match: many Queens street names repeat in other boroughs.
      // Among Queens matches, prefer the one with the house number and street typed.
      const inQueens = matches.filter((f) => f.properties.borough === "Queens");
      const queens = inQueens.find((f) => sameAddress(query, f.properties)) ?? inQueens[0];
      const best = queens ?? matches[0];
      const label = best.properties.label ?? best.properties.name ?? query;
      const missed =
        queens && sameAddress(query, queens.properties) === false
          ? (typedAddress(query)?.text ?? query)
          : null;

      // With no house number the geocoder picks an arbitrary building on the
      // street, and a street can cross districts, so do not name one.
      if (!HOUSE_NUMBER.test(query) && /^\d/.test(label)) {
        const street = label.split(",")[0].replace(/^\S+\s+/, "");
        return setResult({ kind: "street", street });
      }

      if (!queens) {
        return setResult({
          kind: "elsewhere",
          label,
          borough: boroughName(best.properties.borough ?? "another borough"),
        });
      }

      const [lng, lat] = best.geometry.coordinates;
      const located = locateDistrict(lng, lat, geo);

      const seats = await soon(seatsPending);
      if (controller.signal.aborted) return;
      const here = seats ? { label, seats: locateSeats(lng, lat, seats) } : undefined;
      const marked = !!here && Object.values(here.seats).some((list) => list.length > 0);

      // Parks and airports belong to no district; check them before falling back.
      if (located.kind !== "inside") {
        const areas = await loadAreas();
        if (controller.signal.aborted) return;
        const area = areas ? areaContaining(lng, lat, areas) : null;
        const nearest = area ? nearestDistrict(lng, lat, geo) : null;
        if (area && nearest) {
          setResult({ kind: "unboarded", label, area, code: nearest.code, marked, missed });
          onResolve(nearest.code, here);
          return;
        }
      }

      if (located.kind === "outside") return setResult({ kind: "none" });

      setResult({
        kind: "found",
        label,
        code: located.code,
        approximate: located.kind === "nearest",
        marked,
        missed,
        near: located.kind === "inside" ? districtsNear(lng, lat, geo, located.code) : [],
      });
      onResolve(located.code, here);
    } catch (err) {
      if ((err as Error)?.name === "AbortError") return;
      setResult({ kind: "error" });
    }
  }

  return (
    <div className="frame">
      <div className="frame-tab">
        <span className="frame-fig">Address</span>
        <span>Or start with your address</span>
      </div>
      <div className="frame-body">
      <form onSubmit={search}>
        <label htmlFor="address" className="block text-[1rem] leading-relaxed">
          Type a Queens address. We&apos;ll highlight your district and mark
          who represents that exact address.
        </label>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row">
          <input
            id="address"
            name="address"
            type="text"
            autoComplete="off"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="37-20 Junction Blvd"
            className="min-h-[44px] min-w-0 flex-1 border-2 border-ink bg-paper px-3.5 py-2.5 font-sans text-[1rem] outline-none placeholder:text-ink-soft/55 focus-visible:outline-none focus-visible:ring-0"
          />
          <button
            type="submit"
            disabled={!address.trim() || !geo || result.kind === "searching"}
            className="btn btn--atomic shrink-0 justify-center disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-atomic disabled:hover:text-ink"
          >
            {result.kind === "searching" ? "Looking…" : "Find it"}
          </button>
        </div>
      </form>

      <p className="note mt-4 border-l-[3px] border-ink pl-3">
        This is the only thing you type here that leaves your device. The
        address goes to the City Planning Department&apos;s free
        address lookup to be turned into a map coordinate. Which district it
        falls in is worked out here in your browser — nobody is told the
        answer, nothing is saved, and there is no autocomplete sending what
        you type as you type it. Tapping the map instead sends nothing at all.
      </p>

      <div aria-live="polite" className="empty:hidden">
        {result.kind === "found" && (
          <div className="mt-4 border-l-[3px] border-atomic pl-3">
            <p className="text-[0.92rem] leading-relaxed">
              {result.missed ? (
                <Missed typed={result.missed} label={result.label} marked={result.marked} />
              ) : (
                <>
                  Matched <strong>{result.label}</strong>.
                  {result.marked &&
                    " The council member, assembly member, state senator and representative for this exact address are marked in the list."}
                </>
              )}
            </p>
            {result.near.length > 0 && (
              <p className="mt-1 font-mono text-[0.68rem] leading-relaxed text-ink-soft">
                This address is close to the line between Community Districts{" "}
                {listed([cdNumber(result.code), ...result.near.map(cdNumber)])}.
                The map&apos;s outline is simplified, so it could belong to the
                other one. Either board office can tell you which.
              </p>
            )}
            {result.approximate && (
              <p className="mt-1 font-mono text-[0.68rem] leading-relaxed text-ink-soft">
                That point sits just off the drawn boundary — the map outline
                is simplified for the web. Treat the district as the closest
                one, and check with the board if it matters.
              </p>
            )}
          </div>
        )}
        {result.kind === "unboarded" && (
          <div className="mt-4 border-l-[3px] border-atomic pl-3">
            <p className="text-[0.92rem] leading-relaxed">
              {result.missed ? (
                <Missed typed={result.missed} label={result.label} marked={false} />
              ) : (
                <>
                  Matched <strong>{result.label}</strong>.
                </>
              )}{" "}
              That is inside{" "}
              {result.area}, which belongs to no community district. The
              nearest one is highlighted.
              {result.marked &&
                (result.missed
                  ? " The elected officials for the matched address are marked in the list."
                  : " The elected officials for this exact address are marked in the list.")}
            </p>
          </div>
        )}
        {result.kind === "street" && (
          <p className="mt-4 border-l-[3px] border-tomato-deep pl-3 text-[0.92rem] leading-relaxed">
            That matched a street ({result.street}), not a building on it. A
            street can cross several districts, so add the house number, like
            41-17 Main St, or tap your district on the map.
          </p>
        )}
        {result.kind === "zip" && (
          <p className="mt-4 border-l-[3px] border-tomato-deep pl-3 text-[0.92rem] leading-relaxed">
            That looks like a ZIP code. One ZIP code can cover several
            districts, so type a house number and street, like 41-17 Main St,
            or tap your district on the map. Nothing was sent.
          </p>
        )}
        {result.kind === "elsewhere" && (
          <p className="mt-4 border-l-[3px] border-tomato-deep pl-3 text-[0.92rem] leading-relaxed">
            {result.label} is in {result.borough}. This site only covers
            Queens — your borough has its own community boards.
          </p>
        )}
        {result.kind === "none" && (
          <p className="mt-4 border-l-[3px] border-tomato-deep pl-3 text-[0.92rem] leading-relaxed">
            No Queens address matched that. Try adding the neighborhood or ZIP
            — or just tap your district on the map.
          </p>
        )}
        {result.kind === "error" && (
          <p className="mt-4 border-l-[3px] border-tomato-deep pl-3 text-[0.92rem] leading-relaxed">
            The address lookup didn&apos;t answer. The map still works — tap
            your district.
          </p>
        )}
      </div>
      </div>
    </div>
  );
}
