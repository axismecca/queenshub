import type { MetadataRoute } from "next";
import { districtPath } from "@/lib/queens";
import { getQueens } from "@/lib/server-data";
import { absoluteUrl } from "@/lib/site";

/** `lastModified` is the date the data was verified, not the build time. */

/* Required for this route under `output: "export"`. */
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const { asOf, districts } = getQueens();
  const lastModified = new Date(asOf);

  return [
    {
      url: absoluteUrl("/"),
      lastModified,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: absoluteUrl("/who-runs-queens"),
      lastModified,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: absoluteUrl("/who-to-call"),
      lastModified,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: absoluteUrl("/worlds-fair"),
      lastModified,
      changeFrequency: "yearly",
      priority: 0.6,
    },
    {
      url: absoluteUrl("/privacy"),
      lastModified,
      changeFrequency: "yearly",
      priority: 0.2,
    },
    ...districts.map((d) => ({
      url: absoluteUrl(districtPath(d.code)),
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
