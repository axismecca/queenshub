/**
 * Renders one plate as two layers: an SVG of the shapes, and HTML lettering
 * positioned in percentages of the same box. The wrapper's aspect-ratio must
 * equal the viewBox's or the lettering drifts off the drawing.
 */

import type { Plate, Prim } from "./plate-geometry";

/** Dot coverage per tone. Two dots per tile on the diagonal, so coverage is 2πr²/pitch². */
const TONES = [
  { id: "tone-pale", coverage: 0.05 },
  { id: "tone-light", coverage: 0.12 },
  { id: "tone-mid", coverage: 0.26 },
] as const;

/** Tile pitch as a fraction of sheet width, so both sheets get the same on-screen dot spacing. */
const PITCH_RATIO = 1 / 170;

function Shape({ p }: { p: Prim }) {
  if (p.k === "path") return <path d={p.d} />;
  if (p.k === "circle") return <circle cx={p.cx} cy={p.cy} r={p.r} />;
  return <ellipse cx={p.cx} cy={p.cy} rx={p.rx} ry={p.ry} />;
}

export default function MeasuredPlate({
  plate,
  className = "",
}: {
  plate: Plate;
  className?: string;
}) {
  const [, , vbWidth] = plate.viewBox.split(" ").map(Number);
  const pitch = vbWidth * PITCH_RATIO;
  /** `ink` is a flat fill, not a pattern. */
  const paint = (id: string) =>
    id === "ink" ? "var(--color-ink)" : `url(#${id}-${plate.id})`;
  const tilt = plate.tilt
    ? `rotate(${plate.tilt.deg} ${plate.tilt.cx} ${plate.tilt.cy})`
    : undefined;

  const before =
    plate.tiltFrom === null
      ? plate.layers
      : plate.layers.slice(0, plate.tiltFrom);
  const tilted =
    plate.tiltFrom === null ? [] : plate.layers.slice(plate.tiltFrom);

  const drawLayers = (layers: Plate["layers"], keyPrefix: string) =>
    layers.map((layer, i) => (
      <g
        key={`${keyPrefix}${i}`}
        fill={layer.fill ? paint(layer.fill) : "none"}
        className={layer.stroke ? `pl-${layer.stroke}` : "pl-no-stroke"}
      >
        {layer.prims.map((p, j) => (
          <Shape key={j} p={p} />
        ))}
      </g>
    ));

  return (
    <div
      className={`relative ${className}`}
      style={{ aspectRatio: plate.aspect }}
    >
      <svg
        viewBox={plate.viewBox}
        className="absolute inset-0 h-full w-full"
        /* The title block carries the accessible account of the drawing. */
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          {TONES.map(({ id, coverage }) => {
            const r = Math.sqrt(coverage / (2 * Math.PI)) * pitch;
            return (
              <pattern
                key={id}
                id={`${id}-${plate.id}`}
                width={pitch}
                height={pitch}
                patternUnits="userSpaceOnUse"
              >
                {/* Opaque ground: layers draw back to front, so opaque tones
                    are the only occlusion. */}
                <rect width={pitch} height={pitch} fill="var(--color-paper)" />
                <circle
                  cx={pitch * 0.25}
                  cy={pitch * 0.25}
                  r={r}
                  fill="var(--color-ink)"
                />
                <circle
                  cx={pitch * 0.75}
                  cy={pitch * 0.75}
                  r={r}
                  fill="var(--color-ink)"
                />
              </pattern>
            );
          })}
        </defs>

        <g className="pl-detail" fill="none">
          <path d={plate.gradeHatch} />
        </g>
        <g className="pl-grade" fill="none">
          <path d={plate.grade} />
        </g>

        {drawLayers(before, "b")}
        {tilted.length > 0 && <g transform={tilt}>{drawLayers(tilted, "t")}</g>}

        {/* Annotation. Hidden below `lg` together with the lettering layer. */}
        <g className="hidden lg:inline">
          <g className="pl-dim" fill="none">
            {plate.dims.map((d, i) => (
              <g key={i}>
                <path d={d.witness} />
                <path d={d.line} />
              </g>
            ))}
            {plate.callouts.map((c) => (
              <path key={c.n} d={c.leader} />
            ))}
            {plate.angle && (
              <>
                <path d={plate.angle.legs} />
                <path d={plate.angle.arc} />
              </>
            )}
          </g>

          <g className="pl-dim-solid">
            {plate.dims.map((d, i) => (
              <path key={i} d={d.arrows} />
            ))}
            {plate.callouts.map((c) => (
              <circle
                key={c.n}
                cx={c.dot[0]}
                cy={c.dot[1]}
                r={vbWidth * 0.0035}
              />
            ))}
          </g>

          {/* Graphic scale bar */}
          <g
            stroke="var(--color-ink)"
            strokeWidth={1}
            vectorEffect="non-scaling-stroke"
          >
            {plate.scaleBar.segs.map((s, i) => (
              <path
                key={i}
                d={s.d}
                fill={s.filled ? "var(--color-ink)" : "none"}
              />
            ))}
          </g>
        </g>
      </svg>

      {/* Lettering. Hidden below `lg`, where the title block lists the figures. */}
      <div
        className="pointer-events-none absolute inset-0 hidden lg:block"
        aria-hidden="true"
      >
        {plate.dims.map((d, i) => (
          <span
            key={i}
            className="pl-figure absolute px-1 text-[0.66rem] text-ink/80"
            style={{
              left: `${d.at[0]}%`,
              top: `${d.at[1]}%`,
              transform: `translate(-50%, -50%) rotate(${d.rotate}deg)`,
            }}
          >
            {d.text}
          </span>
        ))}

        {plate.angle && (
          <span
            className="pl-figure absolute px-1 text-[0.66rem] text-ink/80"
            style={{
              left: `${plate.angle.at[0]}%`,
              top: `${plate.angle.at[1]}%`,
              transform: "translate(-50%, -50%)",
            }}
          >
            {plate.angle.text}
          </span>
        )}

        {plate.callouts.map((c) => (
          <span
            key={c.n}
            className="pl-callout absolute"
            style={{
              left: `${c.at[0]}%`,
              top: `${c.at[1]}%`,
              transform: "translate(-50%, -50%)",
            }}
          >
            {c.n}
          </span>
        ))}

        {/* Scale ticks hang below their anchor so they clear the bar. */}
        {plate.scaleBar.ticks.map((t, i) => (
          <span
            key={i}
            className="absolute font-mono text-[0.65rem] font-bold tracking-wider text-ink/70"
            style={{
              left: `${t.at[0]}%`,
              top: `${t.at[1]}%`,
              transform: "translate(-50%, 0)",
            }}
          >
            {t.text}
          </span>
        ))}
      </div>
    </div>
  );
}
