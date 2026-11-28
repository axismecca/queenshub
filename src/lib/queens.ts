// Types for the data files in `public/data/`. Nothing validates the data against them at runtime.

/* queens.json: districts and officeholders */

export type Person = {
  name: string | null;
  party: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  confidence: string;
  note: string | null;
};

export type Seat = {
  district: number;
  /** Percent of the community district this seat's district covers. */
  share: number;
  official: Person | null;
};

export type Board = {
  neighborhoods: string[];
  chairperson: string | null;
  districtManager: string | null;
  officeAddress: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  meetingInfo: string | null;
  confidence: string;
};

export type District = {
  /** "QN01" … "QN14" */
  code: string;
  number: number;
  name: string;
  areaKm2: number;
  board: Board | null;
  council: Seat[];
  assembly: Seat[];
  senate: Seat[];
  congress: Seat[];
};

export type Bundle = {
  asOf: string;
  sourceNote: string;
  electionCaveat: string;
  boroughPresident: Person | null;
  districts: District[];
};

export type SeatKey = "council" | "assembly" | "senate" | "congress";

/**
 * The districts one looked-up address falls in. Two numbers on a layer means
 * the address sits on the line between them.
 */
export type AddressSeats = {
  label: string;
  seats: Record<SeatKey, number[]>;
};

export const SEAT_GROUPS: {
  key: SeatKey;
  label: string;
  chipBg: string;
  chipText: string;
  what: string;
}[] = [
  {
    key: "council",
    label: "City Council",
    chipBg: "var(--color-rocket-deep)",
    chipText: "var(--color-paper)",
    what: "City law, the city budget, and the vote that usually decides a rezoning.",
  },
  {
    key: "assembly",
    label: "State Assembly",
    chipBg: "var(--color-jet-deep)",
    chipText: "var(--color-paper)",
    what: "Rent and tenant law, school funding, state benefits.",
  },
  {
    key: "senate",
    label: "State Senate",
    chipBg: "var(--color-jet-deep)",
    chipText: "var(--color-paper)",
    what: "The other half of state law. MTA funding and oversight.",
  },
  {
    key: "congress",
    label: "U.S. House",
    chipBg: "var(--color-unisphere)",
    chipText: "var(--color-paper)",
    what: "Federal law, and caseworkers for immigration and benefits.",
  },
];

/* offices.json: the same roster keyed by seat district instead of community district */

export type Coverage = {
  cd: number;
  /** Percent of that community district, not of this seat. */
  share: number;
};

export type Office = {
  name: string | null;
  party?: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  neighborhoods: string | null;
  covers: Coverage[];
  confidence: string;
  note: string | null;
  // Community boards only: a board has a chair and a district manager, not one officeholder.
  chairperson?: string | null;
  districtManager?: string | null;
  officeAddress?: string | null;
  meetingInfo?: string | null;
};

export type OfficeBundle = {
  asOf: string;
  sourceNote: string;
  electionCaveat: string;
  /** Keyed by layer, then by district number as a string. */
  offices: Record<string, Record<string, Office>>;
};

/* landmarks.json */

export type Landmark = {
  id: string;
  name: string;
  neighborhood: string;
  lat: number;
  lng: number;
  category: string;
  description: string;
  whyItMatters: string;
  address: string | null;
  website: string | null;
  /** Community district number, 1–14. */
  cd: number | null;
  /** The park or airport it actually stands in, if any. */
  area: string | null;
  /** True when it sits in a Joint Interest Area, not the district itself. */
  adjacent: boolean;
  confidence: string;
  note: string | null;
};

export type LandmarkBundle = {
  asOf: string;
  note: string;
  landmarks: Landmark[];
};

// One style for all categories: the map's other colors mean levels of government.
// Each entry still pairs its own text and background (lilac-deep on paper, 5.24:1).
const HERITAGE_TAG = { color: "var(--color-paper)", text: "var(--color-lilac-deep)" };

export const LANDMARK_CATEGORIES: Record<
  string,
  { label: string; color: string; text: string }
> = {
  monument: { label: "Monument", ...HERITAGE_TAG },
  historic: { label: "Historic", ...HERITAGE_TAG },
  park: { label: "Park", ...HERITAGE_TAG },
  museum: { label: "Museum", ...HERITAGE_TAG },
  venue: { label: "Venue", ...HERITAGE_TAG },
  theater: { label: "Theater", ...HERITAGE_TAG },
  sports: { label: "Sports", ...HERITAGE_TAG },
  beach: { label: "Beach", ...HERITAGE_TAG },
  food: { label: "Food", ...HERITAGE_TAG },
  transit: { label: "Transit", ...HERITAGE_TAG },
  civic: { label: "Civic", ...HERITAGE_TAG },
  religious: { label: "Religious", ...HERITAGE_TAG },
};

export const landmarkCategory = (id: string) =>
  LANDMARK_CATEGORIES[id] ?? { label: id, ...HERITAGE_TAG };

/* civics.json */

export type Civic = {
  name: string;
  type: string;
  /** Community board number, or null for boroughwide organizations. */
  board: number | null;
  neighborhoods: string[];
  description: string;
  website: string | null;
  email: string | null;
  phone: string | null;
  confidence: string;
};

export type CivicBundle = {
  asOf: string;
  note: string;
  /** Keyed by board number as a string, plus "borough". */
  byBoard: Record<string, Civic[]>;
};

const CIVIC_TYPE_LABELS: Record<string, string> = {
  "civic-association": "Civic association",
  "neighborhood-association": "Neighborhood association",
  "community-org": "Community organization",
  advocacy: "Advocacy",
  bid: "Business improvement district",
  cultural: "Cultural",
  umbrella: "Umbrella group",
};

export const civicTypeLabel = (id: string) => CIVIC_TYPE_LABELS[id] ?? id;

/* Helpers */

export const districtPath = (code: string) => `/district/${code}`;

/** "718-555-1212" -> "tel:7185551212". A field that lists two numbers dials the first. */
export const telHref = (phone: string) => {
  const first = phone.match(/\+?\d[\d\s().-]{8,}\d/)?.[0] ?? phone;
  return `tel:${first.replace(/[^0-9+]/g, "")}`;
};
