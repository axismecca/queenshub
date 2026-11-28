"use client";

/** Projection and path geometry for the government map. */

import { useMemo } from "react";
import { geoMercator, geoPath } from "d3-geo";
import type { Feature, FeatureCollection, Geometry } from "geojson";

export const VB_W = 580;
export const VB_H = 700;
const PAD = 16;

/**
 * Fixed borough extent. Fit the projection to this, never to a layer: the
 * community-district layer omits the joint interest areas, so its bounds differ
 * and per-layer fitting would shift the map between tabs.
 *
 * Two corner points, not a Polygon: d3-geo reads a counter-clockwise ring as
 * the whole globe minus the box. For Mercator the two corners fit identically.
 */
const QUEENS_EXTENT: Feature<Geometry> = {
  type: "Feature",
  properties: {},
  geometry: {
    type: "MultiPoint",
    coordinates: [
      [-73.963, 40.542],
      [-73.7, 40.801],
    ],
  },
};

const projection = geoMercator().fitExtent(
  [
    [PAD, PAD],
    [VB_W - PAD, VB_H - PAD],
  ],
  QUEENS_EXTENT,
);

const toPath = geoPath(projection);

export type DrawnDistrict = {
  /** "QN01" on the board layer, "26" on the others. */
  id: string;
  label: string;
  d: string;
  centroid: [number, number];
  /** Percent of this district that lies in Queens, when known. */
  queensShare: number | null;
};

type AnyCollection = FeatureCollection<Geometry, Record<string, unknown>>;

/** Projects one layer to SVG paths. Centroids are of the projected area, for label placement. */
export function useDrawnLayer(
  collection: AnyCollection | null,
  idField: "district_code" | "district",
): DrawnDistrict[] {
  return useMemo(() => {
    if (!collection) return [];
    return collection.features.map((f) => {
      const raw = f.properties[idField];
      const id = String(raw);
      return {
        id,
        label: idField === "district_code" ? String(Number(id.replace(/\D/g, ""))) : id,
        d: toPath(f) ?? "",
        centroid: toPath.centroid(f) as [number, number],
        queensShare:
          typeof f.properties.queensShare === "number"
            ? f.properties.queensShare
            : null,
      };
    });
  }, [collection, idField]);
}

/** The joint interest areas, projected, with the "(JIA ...)" suffix stripped from names. */
export function useDrawnAreas(collection: AnyCollection | null) {
  return useMemo(() => {
    if (!collection) return [];
    return collection.features.map((f) => ({
      id: String(f.properties.district_code),
      name: String(f.properties.cd_name ?? "").replace(
        /\s*\((?:JIA|CD)[^)]*\)\s*$/,
        "",
      ),
      d: toPath(f) ?? "",
      centroid: toPath.centroid(f) as [number, number],
    }));
  }, [collection]);
}
