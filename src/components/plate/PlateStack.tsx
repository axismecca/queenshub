"use client";

/**
 * Mounts only the selected sheet. Both plates share one aspect ratio, so the
 * swap does not resize the page. `key` remounts the sheet to replay the fade.
 */

import { useEra } from "./era-store";
import PlateSheet from "./PlateSheet";
import { SHEETS } from "./sheets";

export default function PlateStack() {
  const era = useEra();
  const sheet = SHEETS.find((s) => s.era === era) ?? SHEETS[0];

  return (
    <div key={sheet.era} className="plate-in">
      <PlateSheet sheet={sheet} />
    </div>
  );
}
