import type { ReactNode } from "react";

/**
 * Running head, section title and lead. `mark` adds a tier color square; omit
 * it for sections that belong to no single tier.
 */
export default function SectionHead({
  label,
  aside,
  title,
  lead,
  mark,
  onInk = false,
  className = "",
}: {
  label: string;
  aside?: ReactNode;
  title: ReactNode;
  lead?: ReactNode;
  mark?: string;
  onInk?: boolean;
  className?: string;
}) {
  return (
    <div className={className}>
      <div className="runhead">
        <p className="runhead-label flex items-center gap-2.5">
          {mark && (
            <span
              aria-hidden="true"
              className="tiermark"
              style={{
                background: mark,
                borderColor: onInk ? "var(--color-paper)" : undefined,
              }}
            />
          )}
          {label}
        </p>
        {aside && <p className="runhead-aside">{aside}</p>}
      </div>
      <h2 className="display head-2 mt-6">{title}</h2>
      {lead && (
        <p className={`lead mt-5 ${onInk ? "text-paper/85" : "text-ink-soft"}`}>
          {lead}
        </p>
      )}
    </div>
  );
}
