/**
 * The two sheets of the drawing set. Sheet 1 is 1964, the fair whose symbol
 * still stands. Every figure comes from the generated `plate-geometry.ts`.
 */

import { PLATE_1939, PLATE_1964, type Plate } from "./plate-geometry";
import type { Era } from "./era-store";

export type Sheet = {
  era: Era;
  no: string;
  plate: Plate;
  subject: string;
  fair: string;
  view: string;
  /** In callout order: item 1 is callout 1 on the drawing. */
  key: string[];
  note: string;
};

export const SHEETS: Sheet[] = [
  {
    era: "1964",
    no: "1",
    plate: PLATE_1964,
    subject: "Unisphere",
    fair: "New York World's Fair 1964–65",
    view: "Front elevation",
    key: [
      "Queens, New York",
      "Stainless armature, 24 meridians",
      "Orbit ring (3)",
      "Continental plate",
      "Tripod pylon",
      "Reflecting pool",
    ],
    note:
      "350 tons of stainless steel, built by U.S. Steel. It stands on the " +
      "Perisphere's own platform, over the 528 creosoted fir piles driven for " +
      "the 1939 fair — the same ground, twenty-five years apart.",
  },
  {
    era: "1939",
    no: "2",
    plate: PLATE_1939,
    subject: "Theme Center",
    fair: "New York World's Fair 1939–40",
    view: "Front elevation",
    key: [
      "Trylon",
      "Perisphere",
      "Helicline, 950 ft developed",
      "Bridge from the Trylon",
      "Reflecting basin",
    ],
    note:
      "Visitors rode to the top of the Trylon, crossed into the Perisphere to " +
      "look down on a model of the world of tomorrow, then walked back down " +
      "the Helicline. Both structures were scrapped for war material after the fair closed in 1940.",
  },
];

export const SHEET_COUNT = SHEETS.length;
