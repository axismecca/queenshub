"use client";

/**
 * Queens as one map with five district layers. Every layer is clipped to the
 * borough and shares one projection, so switching layers moves only the lines.
 */

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { FeatureCollection, Geometry } from "geojson";
import { useBundle } from "@/lib/use-queens-data";
import { normalizeWindingForD3 } from "@/lib/geo";
import { districtPath, telHref, type OfficeBundle } from "@/lib/queens";
import { MAP_LAYERS, JIA_FILE, layer as layerFor, type LayerKey } from "@/data/gov-map";
import { GOV_LEVELS, TIER_LABELS } from "@/data/government";
import { landOn } from "@/lib/land-on";

const levelFor = (key: LayerKey) => {
  const l = layerFor(key);
  return GOV_LEVELS.find((g) => g.id === l.levelId) ?? null;
};
import { useDrawnAreas, useDrawnLayer, VB_H, VB_W } from "./gov-map-geo";

type AnyCollection = FeatureCollection<Geometry, Record<string, unknown>>;

/* Module-level so `useBundle`'s transform reference stays stable. */
const normalize = (raw: AnyCollection) => normalizeWindingForD3(raw);

/** Where the part outside Queens is one known place. Keyed `${layer}-${district}`. */
const OUTSIDE_QUEENS: Record<string, string> = {
  "council-22": "The rest is Rikers Island, which is legally part of the Bronx.",
};

export default function GovernmentMap() {
  const [layerKey, setLayerKey] = useState<LayerKey>("board");
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const active = MAP_LAYERS.find((l) => l.key === layerKey) ?? MAP_LAYERS[0];
  const level = levelFor(layerKey);

  const { data: offices } = useBundle<OfficeBundle>("/data/offices.json");
  const { data: geo, failed } = useBundle<AnyCollection>(
    active.file,
    true,
    normalize,
  );
  /* Joint interest areas are only drawn on the community-board layer. */
  const { data: jia } = useBundle<AnyCollection>(
    JIA_FILE,
    layerKey === "board",
    normalize,
  );

  const districts = useDrawnLayer(geo, active.idField);
  const areas = useDrawnAreas(layerKey === "board" ? jia : null);

  /* Checks the tab's district count against the loaded geometry. */
  const realCount = districts.length || null;

  const office = useMemo(() => {
    if (!selected || !offices) return null;
    const key =
      active.idField === "district_code"
        ? String(Number(selected.replace(/\D/g, "")))
        : selected;
    return offices.offices[active.key]?.[key] ?? null;
  }, [selected, offices, active]);

  const chosen = districts.find((d) => d.id === selected) ?? null;

  /* Move focus to the panel after it commits for the new selection. */
  useEffect(() => {
    if (selected) landOn(panelRef.current);
  }, [selected]);

  function choose(id: string) {
    setSelected(id);
  }

  function switchLayer(key: LayerKey) {
    setLayerKey(key);
    /* District ids are only unique within a layer. */
    setSelected(null);
    setHovered(null);
  }

  if (failed) {
    return (
      <div className="frame frame-body">
        <p className="display text-xl">The boundary file didn&apos;t load.</p>
        <p className="mt-3 text-[0.95rem] leading-relaxed text-ink-soft">
          Try reloading the page.{" "}
          <Link href="/who-to-call" className="underline">
            Who to call about what
          </Link>{" "}
          does not need the map at all.
        </p>
      </div>
    );
  }

  return (
    <div>
      {/* Layer tabs */}
      <div
        role="tablist"
        aria-label="Ways Queens is divided"
        className="grid grid-cols-2 border-2 border-ink sm:grid-cols-3 lg:grid-cols-5"
      >
        {MAP_LAYERS.map((l, i) => {
          const on = l.key === layerKey;
          return (
            <button
              key={l.key}
              role="tab"
              type="button"
              aria-selected={on}
              onClick={() => switchLayer(l.key)}
              className={`border-ink px-3 py-3 text-left transition-colors not-last:border-b-2 sm:not-last:border-b-0 lg:border-r-2 lg:last:border-r-0 ${
                on ? "bg-ink text-paper" : "bg-paper hover:bg-paper-deep"
              } ${i < 3 ? "sm:border-r-2" : ""}`}
            >
              <span className="display block text-3xl leading-none">{l.count}</span>
              <span className="eyebrow mt-2 flex items-center gap-1.5 leading-tight">
                <span
                  aria-hidden="true"
                  className="tiermark"
                  style={{
                    background: l.accent,
                    borderColor: on ? "var(--color-paper)" : undefined,
                  }}
                />
                {l.label}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        {/* Map */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="plan">
          <div className="relative" style={{ aspectRatio: `${VB_W} / ${VB_H}` }}>
            <svg
              viewBox={`0 0 ${VB_W} ${VB_H}`}
              className="absolute inset-0 h-full w-full"
              role="group"
              aria-label={`Map of Queens divided into ${active.count} ${active.label}`}
            >
              {/* One string child: split text nodes in an SVG <title> cause a
                  hydration mismatch. */}
              <title>{`Queens, divided into ${active.count} ${active.label}`}</title>

              {/* Joint interest areas first, so districts draw over shared edges. */}
              {areas.map((a) => (
                <path
                  key={a.id}
                  d={a.d}
                  fill="var(--color-ink-soft)"
                  stroke="var(--color-paper)"
                  strokeWidth={0.75}
                  strokeDasharray="3 3"
                  className="pointer-events-none"
                >
                  <title>{`${a.name}: in no community district`}</title>
                </path>
              ))}

              {districts.map((d) => {
                const isOn = d.id === selected;
                const isHover = d.id === hovered;
                return (
                  <path
                    key={d.id}
                    d={d.d}
                    role="button"
                    tabIndex={0}
                    aria-pressed={isOn}
                    aria-label={`${active.unit} ${d.label}`}
                    fill={isOn ? "var(--color-ink)" : "var(--color-paper)"}
                    fillOpacity={isOn || isHover ? 1 : 0.55}
                    stroke="var(--color-ink)"
                    strokeWidth={isOn ? 2.6 : 1.4}
                    strokeLinejoin="round"
                    className="cursor-pointer outline-none transition-[fill,fill-opacity] duration-150 focus-visible:stroke-[3.5]"
                    onClick={() => choose(d.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        choose(d.id);
                      }
                    }}
                    onPointerEnter={() => setHovered(d.id)}
                    onPointerLeave={() => setHovered(null)}
                  />
                );
              })}

            </svg>

            {/* Labels sit on their own plate because a centroid can fall
                outside its shape (the Rockaways). */}
            <div aria-hidden="true">
              {districts.map((d) => {
                const isOn = d.id === selected;
                return (
                  <span
                    key={`t-${d.id}`}
                    className="map-plate"
                    style={{
                      left: `${(d.centroid[0] / VB_W) * 100}%`,
                      top: `${(d.centroid[1] / VB_H) * 100}%`,
                      background: isOn ? active.chipBg : undefined,
                      color: isOn ? active.chipText : undefined,
                    }}
                  >
                    {d.label}
                  </span>
                );
              })}
            </div>
          </div>
          </div>

          <p className="note mt-3">
            {chosen
              ? `${active.unit} ${chosen.label}`
              : `Tap any of the ${realCount ?? active.count}. ${active.chosen}, ${active.term.toLowerCase()}.`}
          </p>

          {layerKey === "board" && areas.length > 0 && (
            <p className="mt-3 border-l-[3px] border-ink-soft pl-3 text-[0.95rem] leading-relaxed text-ink-soft">
              The dashed shapes are in{" "}
              <strong className="text-ink">no community district</strong>:{" "}
              {areas.map((a) => a.name).join(", ")}. That is why a complaint
              about Flushing Meadows Corona Park goes to Parks and not to
              Board 7.
            </p>
          )}
        </div>

        {/* Panel */}
        <div
          ref={panelRef}
          tabIndex={-1}
          aria-live="polite"
          className="scroll-mt-24 outline-none"
        >
          {!chosen ? (
            <div className="frame h-full">
              <div className="frame-tab">
                <span className="frame-fig" style={{ background: active.chipBg, color: active.chipText }}>
                  {TIER_LABELS[active.tier]}
                </span>
                <span>{active.chosen}</span>
              </div>
              <div className="frame-body">
              <h3 className="display head-3">
                {active.count} {active.label}
                <br />
                over one borough.
              </h3>
              <p className="mt-5 text-[1.05rem] leading-relaxed">
                {active.power}
              </p>
              <p className="mt-5 text-[1rem] leading-relaxed text-ink-soft">
                Tap a district to get whoever holds it, how to reach them, and
                what the office can and cannot actually do. Switch layer and the
                lines change but the ground does not. That is what living under
                five sets of district lines means in practice.
              </p>
              </div>
            </div>
          ) : (
            <div className="frame frame--paper">
              <div className="frame-tab">
                <span className="frame-fig" style={{ background: active.chipBg, color: active.chipText }}>
                  {active.unit} {chosen.label}
                </span>
                <span>{TIER_LABELS[active.tier]}</span>
              </div>
              <div className="frame-body">

              <h3 className="display head-3">
                {office?.name ?? "Seat vacant"}
              </h3>
              {office?.party && (
                <p className="mt-2 font-mono text-xs text-ink-soft">
                  {office.party} · {active.chosen} · {active.term}
                </p>
              )}

              {/* Community boards have a chair and district manager, not an officeholder. */}
              {(office?.chairperson || office?.districtManager) && (
                <dl className="mt-5 grid gap-3 sm:grid-cols-2">
                  {office.districtManager && (
                    <div>
                      <dt className="eyebrow text-ink/70">District manager</dt>
                      <dd className="mt-1 text-[0.95rem]">
                        {office.districtManager}
                      </dd>
                    </div>
                  )}
                  {office.chairperson && (
                    <div>
                      <dt className="eyebrow text-ink/70">Chair</dt>
                      <dd className="mt-1 text-[0.95rem]">
                        {office.chairperson}
                      </dd>
                    </div>
                  )}
                </dl>
              )}

              {(office?.phone || office?.website) && (
                <div className="mt-5 flex flex-wrap gap-3">
                  {office.phone && (
                    <a
                      href={telHref(office.phone)}
                      className="btn btn--ink"
                    >
                      {office.phone}
                    </a>
                  )}
                  {office.website && (
                    <a
                      href={office.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn"
                    >
                      Official site ↗
                    </a>
                  )}
                </div>
              )}

              {office?.neighborhoods && (
                <p className="mt-5 text-[0.98rem] italic leading-relaxed text-ink-soft">
                  {office.neighborhoods}
                </p>
              )}

              {chosen.queensShare !== null && chosen.queensShare < 95 && (
                <p className="mt-5 border-l-[3px] border-tomato-deep pl-3 text-[0.9rem] leading-relaxed">
                  Only <strong>{chosen.queensShare}%</strong> of this
                  district&apos;s area is in Queens.{" "}
                  {OUTSIDE_QUEENS[`${layerKey}-${chosen.id}`] ??
                    (chosen.queensShare < 50
                      ? "Most of it is in another borough or county."
                      : "The rest is in another borough or county.")}
                </p>
              )}

              {office && office.covers.length > 0 && (
                <div className="mt-6 border-t-[1.5px] border-ink pt-5">
                  <p className="eyebrow text-ink/70">
                    Community districts it covers
                  </p>
                  <ul className="mt-2.5 flex flex-wrap gap-1.5">
                    {office.covers.map((c) => (
                      <li key={c.cd}>
                        <Link
                          href={districtPath(`QN${String(c.cd).padStart(2, "0")}`)}
                          className="block border-2 border-ink bg-paper px-2.5 py-1 font-mono text-[0.7rem] font-bold hover:bg-ink hover:text-paper"
                        >
                          {/* A real separator, so screen readers and copied
                              text do not read "CD 299%". */}
                          CD {c.cd} ·{" "}
                          <span className="font-normal text-ink-soft">
                            {c.share < 1 ? "under 1" : Math.round(c.share)}%
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <p className="note mt-2.5">
                    Percent of each community district this seat covers, not of
                    the seat.
                  </p>
                </div>
              )}

              {level && (
                <div className="mt-6 grid gap-5 border-t-[1.5px] border-ink pt-5 sm:grid-cols-2">
                  <div>
                    <p className="eyebrow">Actually controls</p>
                    <ul className="mt-2.5 space-y-2">
                      {level.controls.map((c) => (
                        <li key={c} className="flex gap-2.5 text-[0.98rem] leading-relaxed">
                          <span aria-hidden="true" className="tiermark mt-[0.45rem] bg-ink" />
                          {c}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="eyebrow">Does not</p>
                    <ul className="mt-2.5 space-y-2">
                      {level.doesNotControl.map((c) => (
                        <li
                          key={c}
                          className="flex gap-2.5 text-[0.98rem] leading-relaxed text-ink-soft"
                        >
                          <span aria-hidden="true" className="tiermark mt-[0.45rem]" />
                          {c}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {office?.note && (
                <p className="note mt-5 border-l-[3px] border-ink pl-3">
                  {office.note}
                </p>
              )}

              <button
                type="button"
                onClick={() => setSelected(null)}
                className="btn btn--sm mt-6"
              >
                ← All {active.count} {active.label}
              </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {offices && (
        <p className="note mt-8">
          {offices.sourceNote} {offices.electionCaveat}
        </p>
      )}
    </div>
  );
}
