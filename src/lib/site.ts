// Every canonical URL on the site derives from this constant.
export const SITE_ORIGIN = "https://queenshub.pages.dev";

export const SITE_NAME = "QUEENSHUB";

/** "/district/QN07" -> "https://queenshub.pages.dev/district/QN07" */
export const absoluteUrl = (path: string) =>
  new URL(path, SITE_ORIGIN).toString();
