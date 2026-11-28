"use client";

/**
 * Queens community district map, from NYC Dept. of City Planning boundaries
 * simplified for the web. Presentational only; state lives with the caller.
 */

import { useMemo } from "react";
import { geoMercator, geoPath } from "d3-geo";
import type { Landmark } from "@/lib/queens";
import type { CDCollection } from "@/lib/geo";

/* Portrait: with the Rockaways, Queens is taller than it is wide. */
const VB_W = 580;
const VB_H = 700;

export type Shape = {
  code: string;
  number: number;
  name: string;
  d: string;
  centroid: [number, number];
};

/** Districts and landmark pins share one projection fitted to the borough. */
export function useProjectedShapes(geo: CDCollection | null, landmarks: Landmark[]) {
  return useMemo(() => {
    if (!geo) return { shapes: [] as Shape[], pins: [] as (Landmark & { x: number; y: number })[] };

    const projection = geoMercator().fitExtent(
      [
        [18, 18],
        [VB_W - 18, VB_H - 18],
      ],
      geo,
    );
    const toPath = geoPath(projection);

    const shapes: Shape[] = geo.features.map((f) => ({
      code: f.properties.district_code,
      number: f.properties.cd_number,
      name: f.properties.cd_name,
      d: toPath(f) ?? "",
      centroid: toPath.centroid(f) as [number, number],
    }));

    const pins = landmarks.flatMap((l) => {
      const xy = projection([l.lng, l.lat]);
      return xy ? [{ ...l, x: xy[0], y: xy[1] }] : [];
    });

    return { shapes, pins };
  }, [geo, landmarks]);
}

const pct = (v: number, of: number) => `${(v / of) * 100}%`;

export default function QueensMap({
  shapes,
  pins,
  selected,
  hovered,
  onSelect,
  onHover,
  showLandmarks = false,
  selectedLandmark = null,
  onSelectLandmark,
}: {
  shapes: Shape[];
  pins: (Landmark & { x: number; y: number })[];
  selected: string | null;
  hovered: string | null;
  onSelect: (code: string) => void;
  onHover: (code: string | null) => void;
  showLandmarks?: boolean;
  selectedLandmark?: string | null;
  onSelectLandmark?: (id: string) => void;
}) {
  const openPin = pins.find((p) => p.id === selectedLandmark) ?? null;

  /* Labels are HTML over the SVG so they keep a readable size at any width.
     They align only because the wrapper's aspect-ratio matches the viewBox. */
  return (
    <div className="plan">
      <div className="relative" style={{ aspectRatio: `${VB_W} / ${VB_H}` }}>
        <svg
          viewBox={`0 0 ${VB_W} ${VB_H}`}
          className="absolute inset-0 h-full w-full"
          role="group"
          aria-label="Map of the 14 Queens community districts"
        >
          <title>Queens community districts</title>

          {shapes.map((s) => {
            const isActive = s.code === selected;
            const isHover = s.code === hovered;
            return (
              <path
                key={s.code}
                d={s.d}
                role="button"
                tabIndex={0}
                aria-pressed={isActive}
                aria-label={`Community District ${s.number}, ${s.name}`}
                fill={isActive ? "var(--color-ink)" : "var(--color-paper)"}
                fillOpacity={isActive || isHover ? 1 : 0.55}
                stroke="var(--color-ink)"
                strokeWidth={isActive ? 2.6 : 1.4}
                strokeLinejoin="round"
                className="cursor-pointer outline-none transition-[fill,fill-opacity] duration-150 focus-visible:stroke-[3.5]"
                onClick={() => onSelect(s.code)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelect(s.code);
                  }
                }}
                onPointerEnter={() => onHover(s.code)}
                onPointerLeave={() => onHover(null)}
              />
            );
          })}

          {/* Landmark pins */}
          {showLandmarks && (
            <g role="group" aria-label="Queens landmarks">
              {pins.map((p) => {
                const isActive = p.id === selectedLandmark;
                return (
                  <g key={p.id}>
                    {/* Paper ring keeps the pin visible over a selected district. */}
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={isActive ? 9.5 : 6.5}
                      fill="var(--color-paper)"
                      className="pointer-events-none"
                    />
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={isActive ? 7 : 4.5}
                      role="button"
                      tabIndex={0}
                      aria-pressed={isActive}
                      aria-label={`${p.name}, ${p.neighborhood}`}
                      fill={isActive ? "var(--color-lilac-deep)" : "var(--color-lilac)"}
                      stroke="var(--color-ink)"
                      strokeWidth={1.4}
                      className="cursor-pointer outline-none transition-[r] duration-150 focus-visible:stroke-[3]"
                      onClick={() => onSelectLandmark?.(p.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          onSelectLandmark?.(p.id);
                        }
                      }}
                    >
                      <title>{p.name}</title>
                    </circle>
                  </g>
                );
              })}
            </g>
          )}
        </svg>

        {/* Label plates */}
        <div aria-hidden="true">
          {shapes.map((s) => {
            const isActive = s.code === selected;
            return (
              <span
                key={`plate-${s.code}`}
                className="map-plate"
                style={{
                  left: pct(s.centroid[0], VB_W),
                  top: pct(s.centroid[1], VB_H),
                  background: isActive ? "var(--color-atomic)" : undefined,
                  color: isActive ? "var(--color-ink)" : undefined,
                  opacity: showLandmarks && !isActive ? 0.3 : 1,
                }}
              >
                {s.number}
              </span>
            );
          })}

          {/* Only the open pin is labeled. */}
          {showLandmarks && openPin && (
            <span
              className="map-plate whitespace-nowrap"
              style={{
                left: pct(openPin.x, VB_W),
                top: pct(openPin.y, VB_H),
                transform: "translate(-50%, calc(-100% - 14px))",
                background: "var(--color-lilac-deep)",
              }}
            >
              {openPin.name}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
