/** The five ways Queens is divided, as map layers. Rosters come from `public/data/offices.json`. */

import type { Tier } from "./government";

export type LayerKey = "board" | "council" | "assembly" | "senate" | "congress";

export type MapLayer = {
  key: LayerKey;
  /** Tab label. Short enough for five tabs on a phone. */
  label: string;
  /** What one district on this layer is called, singular. */
  unit: string;
  /** How many cover Queens. Checked against the loaded geometry at runtime. */
  count: number;
  file: string;
  /** Property on each feature carrying the district id. */
  idField: "district_code" | "district";
  tier: Tier;
  /** Matching entry in GOV_LEVELS, for what the office can and cannot do. */
  levelId: string;
  /** Fill for a selected district. Carries the district number as text. */
  chipBg: string;
  chipText: string;
  /** Decorative only: rules and the tab underline. */
  accent: string;
  /** How the seat is filled. */
  chosen: string;
  term: string;
  power: string;
};

/** Ordered hyperlocal, city, state, federal, not by district count. */
export const MAP_LAYERS: MapLayer[] = [
  {
    key: "board",
    label: "Community Boards",
    unit: "Community District",
    count: 14,
    file: "/data/queens-cd.geojson",
    idField: "district_code",
    tier: "hyperlocal",
    levelId: "community-board",
    chipBg: "var(--color-atomic)",
    chipText: "var(--color-ink)",
    accent: "var(--color-atomic)",
    chosen: "Appointed, not elected",
    term: "Two-year appointments",
    power:
      "Advisory on everything and binding on nothing — but the first public hearing on any rezoning is theirs, and a district manager who knows which borough commissioner to call is worth more than the formal powers.",
  },
  {
    key: "council",
    label: "City Council",
    unit: "Council District",
    count: 15,
    file: "/data/queens-council.geojson",
    idField: "district",
    tier: "city",
    levelId: "council-member",
    chipBg: "var(--color-rocket-deep)",
    chipText: "var(--color-paper)",
    accent: "var(--color-rocket)",
    chosen: "Elected by district",
    term: "Four years, two-term limit",
    power:
      "Usually the deciding vote on land use. By a custom called member deference the Council usually votes the way the local member votes, which gives one member a large say over a rezoning in their own district. On most projects the Mayor can veto the Council's decision and the Council can override. On affordable housing, under Charter changes voters approved in 2025, a board of the Mayor, the Council Speaker and the Borough President can overturn a Council no.",
  },
  {
    key: "assembly",
    label: "State Assembly",
    unit: "Assembly District",
    count: 18,
    file: "/data/queens-assembly.geojson",
    idField: "district",
    tier: "state",
    levelId: "assembly",
    chipBg: "var(--color-jet-deep)",
    chipText: "var(--color-paper)",
    accent: "var(--color-jet)",
    chosen: "Elected by district",
    term: "Two years",
    power:
      "Rent and tenant law. Almost every protection a New York tenant has is state law, which is why the city cannot fix it and Albany can.",
  },
  {
    key: "senate",
    label: "State Senate",
    unit: "Senate District",
    count: 10,
    file: "/data/queens-senate.geojson",
    idField: "district",
    tier: "state",
    levelId: "state-senate",
    chipBg: "var(--color-jet-deep)",
    chipText: "var(--color-paper)",
    accent: "var(--color-jet)",
    chosen: "Elected by district",
    term: "Two years",
    power:
      "The other half of state law, and the pressure point on the MTA. Nothing becomes law in Albany without both chambers.",
  },
  {
    key: "congress",
    label: "U.S. House",
    unit: "Congressional District",
    count: 5,
    file: "/data/queens-congress.geojson",
    idField: "district",
    tier: "federal",
    levelId: "us-house",
    chipBg: "var(--color-unisphere)",
    chipText: "var(--color-paper)",
    accent: "var(--color-unisphere)",
    chosen: "Elected by district",
    term: "Two years",
    power:
      "Casework. A House office can intervene directly with a federal agency, and a stalled immigration case is a good reason to call one. It can do nothing about a pothole.",
  },
];

export const layer = (key: LayerKey) =>
  MAP_LAYERS.find((l) => l.key === key) ?? MAP_LAYERS[0];

/** Joint Interest Areas: the parts of Queens in no community district, drawn as the holes in the board layer. */
export const JIA_FILE = "/data/queens-jia.geojson";
