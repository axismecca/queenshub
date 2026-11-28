/** Build-time reads of the data files in `public/data/`. Pages are prerendered, so this never runs on a request. */

import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { EventBundle } from "./events";
import type { Bundle, CivicBundle, LandmarkBundle } from "./queens";

const cache = new Map<string, unknown>();

function readBundle<T>(file: string): T {
  const hit = cache.get(file);
  if (hit) return hit as T;
  const parsed = JSON.parse(
    readFileSync(join(process.cwd(), "public", "data", file), "utf8"),
  ) as T;
  cache.set(file, parsed);
  return parsed;
}

export const getQueens = () => readBundle<Bundle>("queens.json");
export const getEvents = () => readBundle<EventBundle>("events.json");
const getLandmarks = () => readBundle<LandmarkBundle>("landmarks.json");
const getCivics = () => readBundle<CivicBundle>("civics.json");

export const getDistrict = (code: string) =>
  getQueens().districts.find((d) => d.code === code) ?? null;

/** Landmarks attached to a community district, in-district before adjacent. */
export const landmarksInDistrict = (cdNumber: number) =>
  getLandmarks()
    .landmarks.filter((l) => l.cd === cdNumber)
    .sort((a, b) => Number(a.adjacent) - Number(b.adjacent));

/** Civic groups serving a board. Boroughwide groups are not included. */
export const civicsForBoard = (boardNumber: number) =>
  getCivics().byBoard[String(boardNumber)] ?? [];

/** How many organizations the civic file lists, and how many of them are BIDs. */
export const civicCounts = () => {
  const all = Object.values(getCivics().byBoard).flat();
  return { all: all.length, bids: all.filter((c) => c.type === "bid").length };
};
