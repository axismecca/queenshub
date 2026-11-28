"use client";

/**
 * Homepage map, address lookup and district panel. A community district is not
 * a legislative district; it usually overlaps two or three of each kind.
 */

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import AddressLookup from "./AddressLookup";
import DistrictDetail from "./DistrictDetail";
import LandmarkStory from "./LandmarkStory";
import Frame from "./guide/Frame";
import QueensMap, { useProjectedShapes } from "./QueensMap";
import { useBundle, useQueensGeo } from "@/lib/use-queens-data";
import { landOn } from "@/lib/land-on";
import {
  districtPath,
  type AddressSeats,
  type Bundle,
  type CivicBundle,
  type Landmark,
  type LandmarkBundle,
  type OfficeBundle,
} from "@/lib/queens";

const NO_LANDMARKS: Landmark[] = [];

export default function BoroughExplorer() {
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [showLandmarks, setShowLandmarks] = useState(false);
  const [openLandmark, setOpenLandmark] = useState<string | null>(null);
  // Set by an address lookup, cleared by a tap on the map.
  const [here, setHere] = useState<AddressSeats | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const { geo, failed: geoFailed } = useQueensGeo();
  const { data: bundle, failed: bundleFailed } = useBundle<Bundle>("/data/queens.json");

  // Load lazily: only once a district is open or the landmark layer is on.
  const wantsExtras = showLandmarks || selected !== null;
  const { data: landmarkData, failed: landmarksFailed } = useBundle<LandmarkBundle>(
    "/data/landmarks.json",
    wantsExtras,
  );
  const { data: civicData } = useBundle<CivicBundle>("/data/civics.json", selected !== null);
  // An address can sit in a district the community district's own list leaves
  // out, so the marked seats are read from the roster keyed by seat.
  const { data: officeData } = useBundle<OfficeBundle>("/data/offices.json", here !== null);

  const landmarks = landmarkData?.landmarks ?? NO_LANDMARKS;
  const { shapes, pins } = useProjectedShapes(geo, landmarks);

  const district = bundle?.districts.find((d) => d.code === selected) ?? null;
  const shape = shapes.find((s) => s.code === selected) ?? null;
  const landmark = landmarks.find((l) => l.id === openLandmark) ?? null;

  const districtLandmarks = useMemo(
    () =>
      district
        ? landmarks
            .filter((l) => l.cd === district.number)
            .sort((a, b) => Number(a.adjacent) - Number(b.adjacent))
        : NO_LANDMARKS,
    [district, landmarks],
  );

  const districtCivics = district
    ? (civicData?.byBoard[String(district.number)] ?? [])
    : [];

  // Move focus to the panel so keyboard and screen-reader users land on the answer.
  const focusPanel = () => requestAnimationFrame(() => landOn(panelRef.current));

  function chooseDistrict(code: string, address?: AddressSeats) {
    setSelected(code);
    setHere(address ?? null);
    setOpenLandmark(null);
    focusPanel();
  }

  function chooseLandmark(id: string) {
    setOpenLandmark(id);
    focusPanel();
  }

  function toggleLandmarks() {
    const next = !showLandmarks;
    setShowLandmarks(next);
    // Close a pin's story when its pin disappears, unless the open district lists it.
    if (!next && openLandmark && !districtLandmarks.some((l) => l.id === openLandmark)) {
      setOpenLandmark(null);
    }
  }

  if (geoFailed || bundleFailed) {
    return (
      <Frame fig="Map" tab="Did not load">
        <p className="display head-3">The map data didn&apos;t load.</p>
        <p className="mt-3 text-[1rem] text-ink-soft">
          Try reloading the page.
        </p>
      </Frame>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      {/* Map column, sticky on desktop beside the taller panel */}
      <div className="lg:sticky lg:top-24 lg:self-start">
        <QueensMap
          shapes={shapes}
          pins={pins}
          selected={selected}
          hovered={hovered}
          onSelect={(code) => chooseDistrict(code)}
          onHover={setHovered}
          showLandmarks={showLandmarks}
          selectedLandmark={openLandmark}
          onSelectLandmark={chooseLandmark}
        />

        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={toggleLandmarks}
            aria-pressed={showLandmarks}
            className={`btn btn--sm ${showLandmarks ? "btn--ink" : ""}`}
          >
            <span
              aria-hidden="true"
              className="tiermark rounded-full"
              style={{ background: showLandmarks ? "var(--color-lilac)" : "transparent" }}
            />
            50 Landmarks
          </button>
          <p className="note">
            {shape
              ? `CD ${shape.number} — ${shape.name}`
              : "Tap a district. Plates carry the community district numbers, 1 through 14."}
          </p>
        </div>

        {showLandmarks && landmarksFailed && (
          <p className="note mt-3">
            The landmark list didn&apos;t load. The districts still work.
          </p>
        )}

        <div className="mt-5">
          <AddressLookup geo={geo} onResolve={chooseDistrict} />
        </div>
      </div>

      {/* Panel */}
      <div ref={panelRef} tabIndex={-1} aria-live="polite" className="scroll-mt-24 outline-none">
        {landmark ? (
          <Frame
            paper
            fig="Landmark"
            tab={landmark.cd ? `Community District ${landmark.cd}` : landmark.neighborhood}
          >
            <LandmarkStory
              landmark={landmark}
              districtNumber={landmark.cd ?? undefined}
            />
            <div className="mt-6 flex flex-wrap gap-3 border-t-[1.5px] border-ink pt-5">
              <button
                type="button"
                onClick={() => setOpenLandmark(null)}
                className="btn btn--sm"
              >
                ← Back
              </button>
              {landmark.cd && (
                <Link
                  href={districtPath(`QN${String(landmark.cd).padStart(2, "0")}`)}
                  className="btn btn--sm btn--atomic"
                >
                  Who governs CD {landmark.cd} →
                </Link>
              )}
            </div>
          </Frame>
        ) : !district ? (
          <Frame fig="Fig. 1" tab="Your representatives" className="h-full">
            <h2 className="display head-3">
              Pick your district
              <br />
              on the map.
            </h2>
            <p className="mt-5 text-[1rem] leading-relaxed text-ink-soft">
              You&apos;ll get your community board, with its chair, district
              manager and phone number, plus every council member, assembly
              member, state senator and representative whose district covers at
              least half a percent of that ground, the civic groups organizing
              there, and the landmarks standing on it. Search an address to get
              the exact seats for one home.
            </p>
            <p className="mt-5 text-[1rem] leading-relaxed text-ink-soft">
              Not sure which one is yours? Community districts follow
              neighborhood lines. Astoria is 1, Flushing is 7, the Rockaways
              are 14 — or type your address.
            </p>
          </Frame>
        ) : (
          <Frame
            paper
            fig={`QN${String(district.number).padStart(2, "0")}`}
            tab={`Community District ${district.number}`}
          >
            <h2 className="display head-3">{district.name}</h2>

            {district.board && (
              <p className="mt-4 text-[0.98rem] italic leading-relaxed text-ink-soft">
                {district.board.neighborhoods.join(" · ")}
              </p>
            )}

            <Link
              href={districtPath(district.code)}
              className="btn btn--sm btn--atomic mt-5"
            >
              Full page for CD {district.number}, shareable →
            </Link>

            <DistrictDetail
              district={district}
              landmarks={districtLandmarks}
              civics={districtCivics}
              electionCaveat={bundle?.electionCaveat}
              asOf={bundle?.asOf}
              here={here ?? undefined}
              offices={officeData?.offices}
              variant="panel"
              onSelectLandmark={chooseLandmark}
            />
          </Frame>
        )}
      </div>
    </div>
  );
}
