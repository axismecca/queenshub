"use client";

/**
 * Sheet switch. The drawing is `aria-hidden`, so the button labels name the
 * structure and year for screen readers.
 */

import { setEra, useEra } from "./era-store";
import { SHEETS } from "./sheets";

export default function SheetSwitch() {
  const active = useEra();

  return (
    <div className="mt-11">
      <p className="eyebrow text-ink/70">Two fairs stood on this ground</p>

      <div
        className="mt-3 flex flex-wrap gap-2"
        role="group"
        aria-label="Choose which sheet to display"
      >
        {SHEETS.map((sheet) => {
          const on = active === sheet.era;
          return (
            <button
              key={sheet.era}
              type="button"
              aria-pressed={on}
              onClick={() => setEra(sheet.era)}
              className={`flex min-h-[44px] items-center gap-3 border-2 px-4 py-2 text-left transition-colors ${
                on
                  ? "border-ink bg-ink text-paper"
                  : "border-ink/35 bg-transparent text-ink-soft hover:border-ink hover:text-ink"
              }`}
            >
              <span
                className={`font-mono text-[0.68rem] font-bold ${
                  on ? "text-paper/65" : "text-ink/70"
                }`}
              >
                SH&nbsp;{sheet.no}
              </span>
              <span>
                <span className="display block text-lg leading-none">
                  {sheet.era}
                </span>
                <span className="mt-1 block font-mono text-[0.66rem] leading-none tracking-wide">
                  {sheet.subject}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
