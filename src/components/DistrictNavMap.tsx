"use client";

/** District page map: highlights this district and navigates to others. */

import { useState } from "react";
import { useRouter } from "next/navigation";
import QueensMap, { useProjectedShapes } from "./QueensMap";
import { useQueensGeo } from "@/lib/use-queens-data";
import { districtPath, type Landmark } from "@/lib/queens";

const NO_LANDMARKS: Landmark[] = [];

export default function DistrictNavMap({ code }: { code: string }) {
  const router = useRouter();
  const [hovered, setHovered] = useState<string | null>(null);
  const { geo, failed } = useQueensGeo();
  const { shapes, pins } = useProjectedShapes(geo, NO_LANDMARKS);

  if (failed) return null;

  return (
    <QueensMap
      shapes={shapes}
      pins={pins}
      selected={code}
      hovered={hovered}
      onSelect={(next) => router.push(districtPath(next))}
      onHover={setHovered}
    />
  );
}
