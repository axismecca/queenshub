/** Who controls what, in a short version and a longer one. */

import type { Tier } from "./government";

/* The one-minute version */

export type Power = "very-high" | "high" | "medium-high" | "medium" | "low-medium" | "low";

export const POWER_LABELS: Record<Power, string> = {
  "very-high": "Very high",
  high: "High",
  "medium-high": "Medium-high",
  medium: "Medium",
  "low-medium": "Low-medium",
  low: "Low, formally",
};

/** How much each body actually decides about daily life in Queens. */
export const POWER_RANKING: {
  body: string;
  /** The bar is drawn in this tier's color. */
  tier: Tier;
  power: Power;
  /** Bar width, 0 to 100. The ranking is ordinal. */
  weight: number;
  over: string;
  elected: string;
}[] = [
  {
    body: "Mayor & city agencies",
    tier: "city",
    power: "very-high",
    weight: 100,
    over: "Police, sanitation, streets, buildings, schools, parks",
    elected: "Mayor elected citywide",
  },
  {
    body: "State Legislature",
    tier: "state",
    power: "very-high",
    weight: 96,
    over: "Rent law, tenant law, MTA funding, criminal law, school aid",
    elected: "Yes, by district",
  },
  {
    body: "Governor",
    tier: "state",
    power: "high",
    weight: 80,
    over: "The MTA; signs or vetoes the bills the Legislature passes",
    elected: "Yes, statewide",
  },
  {
    body: "City Council",
    tier: "city",
    power: "medium-high",
    weight: 66,
    over: "Local law, the city budget, the vote that usually decides a rezoning",
    elected: "Yes, by district",
  },
  {
    body: "U.S. Representative",
    tier: "federal",
    power: "medium",
    weight: 48,
    over: "Federal money and federal casework. Cannot fix a pothole",
    elected: "Yes, by district",
  },
  {
    body: "Borough President",
    tier: "city",
    power: "low-medium",
    weight: 32,
    over: "Appointments, a small capital budget, an advisory voice",
    elected: "Yes, boroughwide",
  },
  {
    body: "Community Board",
    tier: "hyperlocal",
    power: "low",
    weight: 16,
    over: "Advisory only — but a real early warning and escalation channel",
    elected: "No — appointed",
  },
];

export const RULE_OF_THUMB: { when: string; who: string; tier: Tier }[] = [
  {
    when: "It is physically on the street",
    who: "A city agency. Potholes, trash, streetlights, trees, hydrants, parking — start at 311 and get a service request number.",
    tier: "city",
  },
  {
    when: "It is money you pay to live somewhere",
    who: "Mostly state law. Rent increases, evictions, tenant rights — your Assembly Member and State Senator.",
    tier: "state",
  },
  {
    when: "It is a train or a bus",
    who: "The MTA, which answers to the Governor, with your State Senator applying pressure.",
    tier: "state",
  },
  {
    when: "It is immigration, a passport, Social Security or the VA",
    who: "Your U.S. Representative. Their caseworkers do exactly this, for free.",
    tier: "federal",
  },
];

/* Bodies people forget */

export const FORGOTTEN_BODIES: { name: string; what: string; note?: string }[] = [
  {
    name: "Queens District Attorney",
    what: "Separately elected and independent of the Mayor. Decides what gets prosecuted in Queens.",
    note: "Melinda Katz holds the office; her current term ends December 31, 2027.",
  },
  {
    name: "Community Education Councils",
    what: "One per community school district, and Queens has 24 through 30. Public school parents elect ten of the twelve voting members, and the Borough President appoints two. They vote on school zoning line changes.",
    note: "One of the very few genuinely binding powers held by a local parent body.",
  },
  {
    name: "Rent Guidelines Board",
    what: "Mayoral appointees who vote each June on how much rent-stabilized rents may rise.",
  },
  {
    name: "State Liquor Authority",
    what: "The state agency that actually grants liquor licenses. It takes community board opinion as advice and is free to ignore it.",
  },
  {
    name: "Port Authority of NY & NJ",
    what: "Runs LaGuardia and JFK, and the crossings between New York and New Jersey. Governed jointly by two governors.",
    note: "Accountable to no Queens official at all.",
  },
  {
    name: "Public Advocate & Comptroller",
    what: "Elected citywide. The Comptroller audits agencies and manages the pension funds; the Public Advocate is an ombudsman with a worst-landlord list and standing to sue.",
  },
  {
    name: "Your two U.S. Senators",
    what: "Statewide federal casework, exactly like a House office — a second door for the same immigration or benefits problem.",
  },
];
