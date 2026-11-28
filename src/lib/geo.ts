/** Winding fixes for d3-geo and point-in-district lookup on the community district boundaries. */

import type { Feature, FeatureCollection, Geometry, Position } from "geojson";
import type { SeatKey } from "./queens";

export type CDProps = {
  district_code: string;
  cd_number: number;
  cd_name: string;
};

export type CDCollection = FeatureCollection<Geometry, CDProps>;
export type CDFeature = Feature<Geometry, CDProps>;

/* Winding */

function ringIsCounterClockwise(ring: Position[]) {
  let sum = 0;
  for (let i = 0; i < ring.length - 1; i++) {
    sum += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1];
  }
  return sum > 0;
}

/**
 * d3-geo wants exterior rings wound clockwise, the opposite of RFC 7946; wrong
 * winding renders each district as "the whole globe except this shape".
 */
export function normalizeWindingForD3<
  T extends FeatureCollection<Geometry, P>,
  P = unknown,
>(collection: T): T {
  for (const feature of collection.features) {
    const { geometry } = feature;
    if (geometry.type !== "Polygon" && geometry.type !== "MultiPolygon") continue;

    const polygons =
      geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;

    for (const polygon of polygons) {
      // Flip the whole polygon together so holes keep their opposite sense.
      if (polygon.length && ringIsCounterClockwise(polygon[0])) {
        for (const ring of polygon) ring.reverse();
      }
    }
  }
  return collection;
}

/* Point location */

function pointInRing(x: number, y: number, ring: Position[]) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) {
      inside = !inside;
    }
  }
  return inside;
}

/** Planar ray casting: inside the exterior ring and outside every hole. Winding does not matter. */
function pointInFeature(x: number, y: number, feature: Feature<Geometry>) {
  const g = feature.geometry;
  if (g.type !== "Polygon" && g.type !== "MultiPolygon") return false;
  const polygons = g.type === "Polygon" ? [g.coordinates] : g.coordinates;

  for (const polygon of polygons) {
    if (!pointInRing(x, y, polygon[0])) continue;
    let inHole = false;
    for (let h = 1; h < polygon.length; h++) {
      if (pointInRing(x, y, polygon[h])) {
        inHole = true;
        break;
      }
    }
    if (!inHole) return true;
  }
  return false;
}

function distanceToFeatureKm(x: number, y: number, feature: Feature<Geometry>) {
  const g = feature.geometry;
  if (g.type !== "Polygon" && g.type !== "MultiPolygon") return Infinity;
  const polygons = g.type === "Polygon" ? [g.coordinates] : g.coordinates;

  // Local flat-earth scaling: a degree of longitude shrinks with latitude.
  const kx = 111.32 * Math.cos((y * Math.PI) / 180);
  const ky = 110.57;
  let best = Infinity;

  for (const polygon of polygons) {
    for (const ring of polygon) {
      for (let i = 0; i < ring.length - 1; i++) {
        const ax = (ring[i][0] - x) * kx;
        const ay = (ring[i][1] - y) * ky;
        const bx = (ring[i + 1][0] - x) * kx;
        const by = (ring[i + 1][1] - y) * ky;
        const dx = bx - ax;
        const dy = by - ay;
        const lenSq = dx * dx + dy * dy;
        const t =
          lenSq === 0 ? 0 : Math.max(0, Math.min(1, -(ax * dx + ay * dy) / lenSq));
        const px = ax + t * dx;
        const py = ay + t * dy;
        const d = Math.sqrt(px * px + py * py);
        if (d < best) best = d;
      }
    }
  }
  return best;
}

export type Located =
  | { kind: "inside"; code: string }
  /** Just off the drawn edge: coastline, or a park no community district covers. */
  | { kind: "nearest"; code: string; km: number }
  | { kind: "outside" };

// The geometry is simplified, so waterfront addresses can fall just outside every polygon.
const SNAP_LIMIT_KM = 1;

export function nearestDistrict(
  lng: number,
  lat: number,
  collection: CDCollection,
): { code: string; km: number } | null {
  let nearest: CDFeature | null = null;
  let nearestKm = Infinity;
  for (const f of collection.features) {
    const km = distanceToFeatureKm(lng, lat, f);
    if (km < nearestKm) {
      nearestKm = km;
      nearest = f;
    }
  }
  return nearest
    ? { code: nearest.properties.district_code, km: Math.round(nearestKm * 10) / 10 }
    : null;
}

export function locateDistrict(
  lng: number,
  lat: number,
  collection: CDCollection,
): Located {
  for (const f of collection.features) {
    if (pointInFeature(lng, lat, f)) {
      return { kind: "inside", code: f.properties.district_code };
    }
  }

  const nearest = nearestDistrict(lng, lat, collection);
  if (nearest && nearest.km <= SNAP_LIMIT_KM) {
    return { kind: "nearest", ...nearest };
  }
  return { kind: "outside" };
}

/**
 * How close to another community district a point must be before the lookup
 * says the board could be the other one. The community district file is the
 * map's, simplified to 6%. Against DCP's full-resolution districts on a 10 m
 * land grid, 643 of 2.44 million points fall in the wrong district, and every
 * one of them lies within 56 m of the district it really belongs to. 60 m
 * flags about 3.6% of land.
 */
const CD_NEAR_LINE_KM = 0.06;

/** Other community districts within `CD_NEAR_LINE_KM` of a point, nearest first. */
export function districtsNear(
  lng: number,
  lat: number,
  collection: CDCollection,
  code: string,
): string[] {
  return collection.features
    .filter((f) => f.properties.district_code !== code)
    .map((f) => ({ code: f.properties.district_code, km: distanceToFeatureKm(lng, lat, f) }))
    .filter((d) => d.km <= CD_NEAR_LINE_KM)
    .sort((a, b) => a.km - b.km)
    .map((d) => d.code);
}

/* Legislative districts for a point */

/**
 * `queens-seats.json`: every district's land as City Planning drew it, with
 * the surrounding water given to the nearest district so no coastline ships.
 * The map layers are too coarse for this: they sit up to 70 m off the line.
 */
export type SeatCollection = FeatureCollection<
  Geometry,
  { layer: SeatKey; district: number }
>;

export type SeatsHere = Record<SeatKey, number[]>;

// The file's lines are within about a meter of the real ones. Inside 5 m of a
// second district the lookup names both and says so.
const NEAR_LINE_KM = 0.005;

/**
 * District numbers per layer: one when the answer is clear, two or more when
 * the point is on a line, none when it is off the file.
 */
export function locateSeats(lng: number, lat: number, seats: SeatCollection): SeatsHere {
  const here: SeatsHere = { council: [], assembly: [], senate: [], congress: [] };
  for (const f of seats.features) {
    if (
      pointInFeature(lng, lat, f) ||
      distanceToFeatureKm(lng, lat, f) <= NEAR_LINE_KM
    ) {
      here[f.properties.layer]?.push(f.properties.district);
    }
  }
  return here;
}

/* Ground no community district covers */

/** DCP's Joint Interest Areas: the two airports and the big parks. */
export type AreaCollection = FeatureCollection<Geometry, { cd_name: string }>;

// LaGuardia, JFK, Flushing Meadows Corona Park, Forest Park and east Jamaica Bay are in no community district.
export function areaContaining(
  lng: number,
  lat: number,
  areas: AreaCollection,
): string | null {
  for (const f of areas.features) {
    if (pointInFeature(lng, lat, f)) {
      // Strip DCP's "(JIA 81 Approximation)" suffix.
      return f.properties.cd_name.replace(/\s*\((?:JIA|CD)[^)]*\)\s*$/, "");
    }
  }
  return null;
}

/* Typed address vs the address the geocoder matched */

/**
 * GeoSearch labels nearly every result `match_type: "fallback"`, exact or not,
 * so the only way to tell a reader "that is not the building you typed" is to
 * compare the house number and street ourselves.
 */
const STREET_TYPES: Record<string, string> = {
  ST: "STREET", STR: "STREET", STREET: "STREET",
  AVE: "AVENUE", AV: "AVENUE", AVENUE: "AVENUE",
  BLVD: "BOULEVARD", BL: "BOULEVARD", BOUL: "BOULEVARD", BOULEVARD: "BOULEVARD",
  RD: "ROAD", ROAD: "ROAD",
  DR: "DRIVE", DRIVE: "DRIVE",
  LN: "LANE", LA: "LANE", LANE: "LANE",
  PL: "PLACE", PLACE: "PLACE",
  CT: "COURT", COURT: "COURT",
  TER: "TERRACE", TERR: "TERRACE", TERRACE: "TERRACE",
  PKWY: "PARKWAY", PKY: "PARKWAY", PARKWAY: "PARKWAY",
  TPKE: "TURNPIKE", TPK: "TURNPIKE", TURNPIKE: "TURNPIKE",
  HWY: "HIGHWAY", HIGHWAY: "HIGHWAY",
  EXPY: "EXPRESSWAY", EXPWY: "EXPRESSWAY", EXPRESSWAY: "EXPRESSWAY",
  CRES: "CRESCENT", CRESCENT: "CRESCENT",
  SQ: "SQUARE", SQUARE: "SQUARE",
  PLZ: "PLAZA", PLAZA: "PLAZA",
  CIR: "CIRCLE", CIRCLE: "CIRCLE",
  WAY: "WAY", WALK: "WALK", LOOP: "LOOP", ROW: "ROW",
};
const OTHER_WORDS: Record<string, string> = {
  N: "NORTH", S: "SOUTH", E: "EAST", W: "WEST",
  QNS: "QUEENS", MT: "MOUNT", FT: "FORT",
};
const TYPE_WORDS = new Set(Object.values(STREET_TYPES));

/** "W 9th Rd" -> ["WEST", "9", "ROAD"]. A leading "St" is Saint, not Street. */
function streetTokens(street: string): string[] {
  return street
    .toUpperCase()
    .replace(/['.]/g, "")
    .split(/[^A-Z0-9]+/)
    .filter(Boolean)
    .map((t, i) => {
      const ordinal = t.match(/^(\d+)(?:ST|ND|RD|TH)$/);
      if (ordinal) return ordinal[1];
      if (i === 0 && t === "ST") return "SAINT";
      return STREET_TYPES[t] ?? OTHER_WORDS[t] ?? t;
    });
}

/** "41-17" and "4117" are the same Queens house number; "190C" keeps its letter. */
function houseNumber(text: string) {
  const m = text.trim().toUpperCase().match(/^(\d+)(?:-(\d+))?\s?([A-Z])?\b/);
  return m ? { digits: `${m[1]}${m[2] ?? ""}`, letter: m[3] ?? "" } : null;
}

/** The reader's own text up to the first comma, with the house number split off. */
export function typedAddress(query: string) {
  const first = query.split(",")[0].trim();
  const m = first.match(/^(\d+(?:-\d+)?[a-z]?)\s+(.+)$/i);
  return m ? { text: first, number: m[1], street: m[2] } : null;
}

/** True when `query` names this house number and street; null when it has no house number to compare. */
export function sameAddress(
  query: string,
  matched: { housenumber?: string | null; street?: string | null },
): boolean | null {
  const typed = typedAddress(query);
  if (!typed) return null;
  const a = houseNumber(typed.number);
  const b = matched.housenumber ? houseNumber(matched.housenumber) : null;
  if (!a || !b || a.digits !== b.digits) return false;
  // "211-01" finds "211-01S", a suffix on the same lot; "190C" must find "190C".
  if (a.letter && a.letter !== b.letter) return false;

  const t = streetTokens(typed.street);
  const m = streetTokens(matched.street ?? "");
  if (!m.length) return false;
  // What the reader typed may run on past the street: a unit, a neighborhood, a ZIP.
  const startsWith = (xs: string[], ys: string[]) => ys.every((y, i) => xs[i] === y);
  if (startsWith(t, m)) return true;
  // "37-20 Junction" with no street type: compare the names alone.
  if (!t.some((w) => TYPE_WORDS.has(w))) {
    return startsWith(t, m.filter((w) => !TYPE_WORDS.has(w)));
  }
  return false;
}

/** Five digits alone, or ZIP+4: a ZIP code, not an address. */
export const ZIP_ONLY = /^\s*\d{5}(?:-\d{4})?\s*$/;
