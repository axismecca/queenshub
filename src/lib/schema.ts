// JSON-LD builders.

import { SITE_NAME, SITE_ORIGIN, absoluteUrl } from "./site";

const PUBLISHER = {
  "@type": "Organization",
  name: "axismecca",
  url: "https://axismecca.com",
  email: "queens@axismecca.com",
  description:
    "Queens-based creative agency. Builds brand campaigns, identity systems, websites and events across the NYC metro.",
};

/** Sitewide identity, emitted once from the root layout. */
export const websiteSchema = () => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_ORIGIN}/#website`,
  name: SITE_NAME,
  alternateName: "QUEENSHUB — Who Runs Queens",
  url: SITE_ORIGIN,
  description:
    "A free, plain-English guide to who governs any address in Queens, New York, and how to reach them.",
  inLanguage: "en-US",
  isAccessibleForFree: true,
  publisher: PUBLISHER,
  about: {
    "@type": "AdministrativeArea",
    name: "Queens",
    alternateName: "Queens County, New York",
    containedInPlace: { "@type": "City", name: "New York City" },
  },
});

export const faqSchema = (entries: { problem: string; who: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  // Must name the page the FAQ is on. `/government` redirects, and Google drops an FAQ whose @id redirects.
  "@id": `${absoluteUrl("/who-to-call")}#faq`,
  mainEntity: entries.map((e) => ({
    "@type": "Question",
    name: e.problem,
    acceptedAnswer: { "@type": "Answer", text: e.who },
  })),
});

export const districtSchema = (district: {
  code: string;
  number: number;
  name: string;
  neighborhoods: string[];
}) => ({
  "@context": "https://schema.org",
  "@type": "WebPage",
  "@id": `${absoluteUrl(`/district/${district.code}`)}#webpage`,
  name: `Community District ${district.number}: ${district.name}`,
  url: absoluteUrl(`/district/${district.code}`),
  isPartOf: { "@id": `${SITE_ORIGIN}/#website` },
  publisher: PUBLISHER,
  about: {
    "@type": "AdministrativeArea",
    name: `Queens Community District ${district.number}`,
    alternateName: district.name,
    containedInPlace: {
      "@type": "AdministrativeArea",
      name: "Queens",
      containedInPlace: { "@type": "City", name: "New York City" },
    },
    ...(district.neighborhoods.length
      ? { containsPlace: district.neighborhoods.map((n) => ({ "@type": "Place", name: n })) }
      : {}),
  },
});
