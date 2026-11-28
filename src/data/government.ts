/** The layers of government over every Queens address, as roles. Officeholders are in `public/data/`. */

export type Tier = "hyperlocal" | "city" | "state" | "federal";

export type GovLevel = {
  id: string;
  tier: Tier;
  name: string;
  shortName: string;
  scale: string;
  /** Decorative only: rules, bars, drop shadows. */
  accent: string;
  /** Fill for anything carrying text. */
  chipBg: string;
  /** Text color that clears 4.5:1 on chipBg. */
  chipText: string;
  howChosen: string;
  term: string;
  controls: string[];
  /** What people wrongly assume this level decides. */
  doesNotControl: string[];
  callAbout: string[];
};

export const TIER_LABELS: Record<Tier, string> = {
  hyperlocal: "Your Block",
  city: "The City",
  state: "Albany",
  federal: "Washington",
};

/**
 * One color per tier, everywhere. `bg`/`text` are the contrast-checked pair for
 * anything with text; `mark` is for squares, rules and map fills with no text.
 */
export const TIER_STYLES: Record<Tier, { bg: string; text: string; mark: string }> = {
  hyperlocal: { bg: "var(--color-atomic)", text: "var(--color-ink)", mark: "var(--color-atomic)" },
  city: { bg: "var(--color-rocket-deep)", text: "var(--color-paper)", mark: "var(--color-rocket)" },
  state: { bg: "var(--color-jet-deep)", text: "var(--color-paper)", mark: "var(--color-jet)" },
  federal: { bg: "var(--color-unisphere)", text: "var(--color-paper)", mark: "var(--color-unisphere)" },
};

export const GOV_LEVELS: GovLevel[] = [
  {
    id: "community-board",
    tier: "hyperlocal",
    name: "Community Board",
    shortName: "Community Board",
    scale: "14 boards cover Queens (QN1–QN14)",
    accent: "var(--color-atomic)",
    chipBg: "var(--color-atomic)",
    chipText: "var(--color-ink)",
    howChosen:
      "Unpaid volunteers appointed by the Borough President, at least half on the nomination of local Council members.",
    term: "Two-year appointments",
    controls: [
      "Advisory votes on zoning changes, variances and city facilities in the district",
      "Recommendations on liquor licenses and sidewalk cafés",
      "Annual district budget priorities sent to the city",
      "A district manager whose job is chasing city agencies on your behalf",
    ],
    doesNotControl: [
      "Passing any law — every board vote is advisory and can be overruled",
      "Agency budgets, hiring, or police operations",
    ],
    callAbout: [
      "A development going up on your block",
      "A bar or club with late-night noise",
      "Broken sidewalks, dead street trees, missing signage",
      "Block party and street festival permits",
    ],
  },
  {
    id: "council-member",
    tier: "city",
    name: "New York City Council Member",
    shortName: "Council Member",
    scale: "51 seats citywide; Queens is split across roughly 15 districts",
    accent: "var(--color-rocket)",
    chipBg: "var(--color-rocket-deep)",
    chipText: "var(--color-paper)",
    howChosen: "Elected by district",
    term: "Four years. Twice every twenty years, around redistricting, a term is two years instead",
    controls: [
      "Writing and passing city law",
      "Approving the entire city budget",
      "The vote on most rezonings in their district, which usually decides them. On most projects the Mayor can veto it and the Council can override. On affordable housing, under Charter changes voters approved in 2025, a board of the Mayor, the Council Speaker and the Borough President can overturn a Council no",
      "Oversight hearings that force city agencies to answer publicly",
      "Discretionary money for local nonprofits and school programs",
    ],
    doesNotControl: [
      "Rent regulation, which is state law, in Albany. The Council does pass some tenant protections, like the 2024 law that stopped landlords' brokers from charging renters their fee",
      "Subway and bus service — the MTA answers to the Governor",
      "Day-to-day agency operations, though they can apply real pressure",
    ],
    callAbout: [
      "City services that have failed repeatedly after 311 calls",
      "Illegal construction or a landlord ignoring violations",
      "Sanitation, street repaving, traffic safety redesigns",
      "Funding for a local organization or school program",
    ],
  },
  {
    id: "borough-president",
    tier: "city",
    name: "Queens Borough President",
    shortName: "Borough President",
    scale: "One, for nearly 2.4 million residents",
    accent: "var(--color-rocket)",
    chipBg: "var(--color-rocket-deep)",
    chipText: "var(--color-paper)",
    howChosen: "Elected boroughwide",
    term: "Four years",
    controls: [
      "Appointing every community board member in Queens",
      "A capital budget for borough schools, parks, and libraries",
      "A formal recommendation on each land use application, after the community board's",
      "The loudest single microphone the borough has",
    ],
    doesNotControl: [
      "Passing laws or vetoing them",
      "Running city agencies",
    ],
    callAbout: [
      "Capital needs — a park, library branch, or school building",
      "Getting appointed to your community board",
      "Boroughwide issues that cross council districts",
    ],
  },
  {
    id: "mayor-agencies",
    tier: "city",
    name: "The Mayor & City Agencies",
    shortName: "Mayor & Agencies",
    scale: "Roughly 300,000 city employees",
    accent: "var(--color-rocket)",
    chipBg: "var(--color-rocket-deep)",
    chipText: "var(--color-paper)",
    howChosen: "Mayor elected citywide; agency heads appointed by the Mayor",
    term: "Four years, two-term limit",
    controls: [
      "Everything that actually happens day to day — Sanitation, Transportation, Police, Parks, Housing, Schools",
      "Proposing the budget the Council then negotiates",
      "Enforcement: inspections, summonses, shutdowns",
    ],
    doesNotControl: [
      "State law, the MTA, or the courts",
    ],
    callAbout: [
      "Start with 311 — it creates a tracked service request with a number",
      "Missed trash pickup, potholes, heat and hot water complaints",
      "If 311 fails twice, escalate to your Council Member with the ticket numbers",
    ],
  },
  {
    id: "assembly",
    tier: "state",
    name: "New York State Assembly Member",
    shortName: "Assembly Member",
    scale: "150 seats statewide",
    accent: "var(--color-jet)",
    chipBg: "var(--color-jet-deep)",
    chipText: "var(--color-paper)",
    howChosen: "Elected by district",
    term: "Two years",
    controls: [
      "State law, including nearly all tenant and rent protections",
      "State school funding formulas",
      "Criminal law, court structure, and sentencing",
      "State health programs and benefits",
    ],
    doesNotControl: [
      "Local zoning, city sanitation, or NYPD operations",
    ],
    callAbout: [
      "An illegal rent increase or an eviction threat",
      "Problems with state benefits — unemployment, Medicaid, HEAP",
      "School funding and state education policy",
    ],
  },
  {
    id: "state-senate",
    tier: "state",
    name: "New York State Senator",
    shortName: "State Senator",
    scale: "63 seats statewide",
    accent: "var(--color-jet)",
    chipBg: "var(--color-jet-deep)",
    chipText: "var(--color-paper)",
    howChosen: "Elected by district",
    term: "Two years",
    controls: [
      "The other half of state law — nothing passes without both chambers",
      "Confirming the Governor's appointments",
      "MTA funding and oversight, alongside the Governor",
    ],
    doesNotControl: [
      "City-level services and local land use",
    ],
    callAbout: [
      "Rent regulation, housing law, tenant protections",
      "Subway and bus service, fares, and accessibility projects",
      "State agency problems that need a legislative push",
    ],
  },
  {
    id: "governor",
    tier: "state",
    name: "The Governor",
    shortName: "Governor",
    scale: "One, for 20 million New Yorkers",
    accent: "var(--color-jet)",
    chipBg: "var(--color-jet-deep)",
    chipText: "var(--color-paper)",
    howChosen: "Elected statewide",
    term: "Four years",
    controls: [
      "Effective control of the MTA — subways, buses, Long Island Rail Road",
      "The state budget",
      "Signing or vetoing the bills the Legislature passes",
      "State police, DMV, and state agencies",
    ],
    doesNotControl: [
      "City law and city agencies",
    ],
    callAbout: [
      "Major transit decisions and service cuts",
      "Statewide policy campaigns",
    ],
  },
  {
    id: "us-house",
    tier: "federal",
    name: "United States Representative",
    shortName: "U.S. Representative",
    scale: "435 seats nationally; several districts cover Queens",
    accent: "var(--color-unisphere)",
    chipBg: "var(--color-unisphere)",
    chipText: "var(--color-paper)",
    howChosen: "Elected by district",
    term: "Two years",
    controls: [
      "Federal law and the federal budget",
      "Casework — their staff can directly intervene with federal agencies",
      "Oversight of immigration, Social Security, and veterans' services",
    ],
    doesNotControl: [
      "Anything city or state — most local problems are not federal",
    ],
    callAbout: [
      "An immigration case that has stalled. A House office can ask the federal agency about it directly",
      "Social Security, Medicare, or VA benefits problems",
      "Passport emergencies",
      "IRS disputes that have gone nowhere",
    ],
  },
];
