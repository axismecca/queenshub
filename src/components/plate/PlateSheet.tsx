/**
 * One sheet: the drawing and its title block. Below `lg` the title block is
 * the only place the dimensions appear.
 */

import MeasuredPlate from "./MeasuredPlate";
import { SHEET_COUNT, type Sheet } from "./sheets";

function Field({
  heading,
  children,
  className = "",
}: {
  heading: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`px-4 py-3.5 ${className}`}>
      {/* `.eyebrow` overrides Tailwind size and tracking utilities, so keep
          headings short enough to fit their column on one line. */}
      <p className="eyebrow text-ink/70">{heading}</p>
      <div className="mt-2">{children}</div>
    </div>
  );
}

export default function PlateSheet({ sheet }: { sheet: Sheet }) {
  const { plate } = sheet;

  const figures = [
    ...plate.dims.map((d) => ({ label: d.label, text: d.text })),
    ...(plate.angle ? [{ label: plate.angle.label, text: plate.angle.text }] : []),
  ];

  return (
    <figure className="@container border-[2.5px] border-ink bg-paper">
      <MeasuredPlate plate={plate} />

      <figcaption className="border-t-[2.5px] border-ink">
        {/* Container queries: the columns follow the figure's width, not the
            viewport's. */}
        <div className="grid @sm:grid-cols-2 @xl:grid-cols-[minmax(0,0.85fr)_minmax(0,0.95fr)_minmax(0,1.2fr)] @5xl:grid-cols-[minmax(0,0.8fr)_minmax(0,0.9fr)_minmax(0,1.05fr)_minmax(0,1.15fr)]">
          <Field
            heading={`Sheet ${sheet.no} of ${SHEET_COUNT}`}
            className="border-b border-ink/20 @sm:border-r @xl:border-b-0"
          >
            <h2 className="display text-xl leading-none md:text-2xl">
              {sheet.subject}
            </h2>
            <p className="mt-2 font-mono text-[0.68rem] leading-snug text-ink-soft">
              {sheet.fair}
              <br />
              Flushing Meadows, Queens
            </p>
            <p className="eyebrow mt-2 text-ink/70">{sheet.view}</p>
          </Field>

          <Field
            heading="Dimensions"
            className="border-b border-ink/20 @xl:border-r @xl:border-b-0"
          >
            <dl className="space-y-1">
              {figures.map((f) => (
                <div key={f.label} className="flex items-baseline gap-2">
                  <dt className="text-[0.8rem] leading-snug text-ink-soft">
                    {f.label}
                  </dt>
                  {/* Offset in `em` so the leader stays on the baseline at
                      every type size. */}
                  <span
                    aria-hidden="true"
                    className="min-w-3 flex-1 translate-y-[-0.28em] border-b border-dotted border-ink/30"
                  />
                  <dd className="font-mono text-[0.76rem] font-bold tracking-wide tabular-nums">
                    {f.text}
                  </dd>
                </div>
              ))}
            </dl>
          </Field>

          <Field
            heading="Key"
            className="border-t border-ink/20 @sm:col-span-2 @xl:col-span-1 @xl:border-t-0 @5xl:border-r"
          >
            <ol className="space-y-1 sm:columns-2 sm:gap-6 lg:columns-1">
              {sheet.key.map((item, i) => (
                <li
                  key={item}
                  className="flex items-baseline gap-2 text-[0.8rem] leading-snug"
                >
                  <span className="w-3 shrink-0 text-right font-mono text-[0.66rem] font-bold tabular-nums text-ink/70">
                    {i + 1}
                  </span>
                  <span className="min-w-0">{item}</span>
                </li>
              ))}
            </ol>
          </Field>

          {/* `min-h-[3lh]` keeps both sheets' captions the same height, so
              switching sheet does not resize the figure. */}
          <Field
            heading="Note"
            className="border-t border-ink/20 @sm:col-span-2 @xl:col-span-3 @5xl:col-span-1 @5xl:border-t-0"
          >
            <p className="min-h-[3lh] text-[0.8rem] leading-snug text-ink-soft">
              {sheet.note}
            </p>
          </Field>
        </div>

        {/* Issue stamp */}
        <div className="border-t-[1.5px] border-ink/25 px-4 py-2">
          <p className="eyebrow text-ink/70">
            Reference only · dimensions from published figures
          </p>
        </div>
      </figcaption>
    </figure>
  );
}
