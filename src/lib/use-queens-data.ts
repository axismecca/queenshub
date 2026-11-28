"use client";

/** Client-side loading for the data files, cached at module scope. */

import { useEffect, useState } from "react";
import { normalizeWindingForD3, type CDCollection } from "./geo";

const cache = new Map<string, unknown>();
const inFlight = new Map<string, Promise<unknown>>();

function load<T>(url: string, transform?: (raw: T) => T): Promise<T> {
  const cached = cache.get(url);
  if (cached) return Promise.resolve(cached as T);

  let promise = inFlight.get(url) as Promise<T> | undefined;
  if (!promise) {
    promise = fetch(url)
      .then((r) => {
        if (!r.ok) throw new Error(`${url} responded ${r.status}`);
        return r.json() as Promise<T>;
      })
      .then((raw) => {
        const value = transform ? transform(raw) : raw;
        cache.set(url, value);
        return value;
      })
      .catch((err) => {
        // Drop the failed promise so a later mount can retry.
        inFlight.delete(url);
        throw err;
      });
    inFlight.set(url, promise);
  }
  return promise;
}

/**
 * @param enabled defer the request until something needs it.
 * `url` may change; the returned data always belongs to the current url, never the previous one.
 */
export function useBundle<T>(
  url: string,
  enabled = true,
  transform?: (raw: T) => T,
): { data: T | null; failed: boolean } {
  const [entry, setEntry] = useState<{ url: string; data: T }>(() => {
    const cached = cache.get(url) as T | undefined;
    return cached === undefined ? { url: "", data: null as T } : { url, data: cached };
  });
  // Per url, so a failure does not stick after switching to a url that loads.
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled) return;
    // Cache hits are read during render below.
    if (cache.has(url)) return;

    let cancelled = false;
    load<T>(url, transform)
      .then((value) => !cancelled && setEntry({ url, data: value }))
      .catch(() => !cancelled && setFailedUrl(url));
    return () => {
      cancelled = true;
    };
    // `transform` is a stable module-level function at every call site.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url, enabled]);

  // Resolve during render so a cache hit never flashes empty.
  const data =
    entry.url === url ? entry.data : ((cache.get(url) as T | undefined) ?? null);

  return { data, failed: failedUrl === url };
}

/** The 14 community district boundaries, wound the way d3-geo needs. */
export function useQueensGeo() {
  const { data, failed } = useBundle<CDCollection>(
    "/data/queens-cd.geojson",
    true,
    normalizeWindingForD3,
  );
  return { geo: data, failed };
}
