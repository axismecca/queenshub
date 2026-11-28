/**
 * One community district: its board, elected seats, landmarks and civic groups.
 * Stateless so it serves both the map panel and the prerendered district pages.
 */

import {
  SEAT_GROUPS,
  civicTypeLabel,
  telHref,
  type AddressSeats,
  type Civic,
  type District,
  type Landmark,
  type OfficeBundle,
  type Seat,
} from "@/lib/queens";
import LandmarkStory from "./LandmarkStory";

const DT = "shrink-0 font-mono text-[0.7rem] uppercase tracking-wider text-ink-soft";
const SECTION = "mt-8 border-t-[1.5px] border-ink pt-5";
const LINK = "underline decoration-ink/40 decoration-2 underline-offset-[3px] hover:decoration-ink";

/**
 * A real 44px box, not the `.tap` overlay: these rows sit closer than 44px,
 * so an overlay would let a tap on one row hit its neighbor.
 */
const LINK_TAPPABLE = `tap-box ${LINK}`;

/** Section headings. Must stay `h2`: landmark stories below are `h3`. */
function Chip({
  children,
  bg,
  color,
}: {
  children: React.ReactNode;
  bg: string;
  color: string;
}) {
  return (
    <h2 className="inline-block px-3 py-1.5 eyebrow" style={{ background: bg, color }}>
      {children}
    </h2>
  );
}

/** `mine` is how the seat relates to a looked-up address, if one was. */
function SeatRow({
  seat,
  cd,
  mine,
}: {
  seat: Seat;
  cd: number;
  mine?: "only" | "one-of";
}) {
  return (
    <li className={`border-l-[3px] pl-3 ${mine ? "border-atomic" : "border-ink/25"}`}>
      <p className="font-sans text-[1.05rem] font-semibold leading-snug">
        {seat.official?.name ?? `District ${seat.district}`}
      </p>
      <p className="font-mono text-[0.7rem] text-ink-soft">
        District {seat.district}
        {seat.official?.party ? ` · ${seat.official.party}` : ""}
        {mine === "only" && " · represents this address"}
        {mine === "one-of" && " · may represent this address"}
        {!mine && ` · covers ${seat.share < 1 ? "under 1" : Math.round(seat.share)}% of CD ${cd}`}
      </p>
      {seat.official?.phone && (
        <a
          href={telHref(seat.official.phone)}
          className={`mt-1 text-[0.88rem] ${LINK_TAPPABLE}`}
        >
          {seat.official.phone}
        </a>
      )}
      {seat.official?.note && <p className="note mt-1">{seat.official.note}</p>}
    </li>
  );
}

export default function DistrictDetail({
  district,
  landmarks,
  civics,
  electionCaveat,
  asOf,
  here,
  offices,
  variant,
  onSelectLandmark,
}: {
  district: District;
  landmarks: Landmark[];
  civics: Civic[];
  electionCaveat?: string;
  asOf?: string;
  /** A looked-up address: its own seats are listed first and marked. */
  here?: AddressSeats;
  /** The roster keyed by seat, for a marked seat this district's list leaves out. */
  offices?: OfficeBundle["offices"];
  /** "panel" lists landmarks as buttons; "page" shows their full stories. */
  variant: "panel" | "page";
  onSelectLandmark?: (id: string) => void;
}) {
  const { board } = district;

  return (
    <>
      {/* Community board */}
      {board && (
        <section className={SECTION}>
          <Chip bg="var(--color-atomic)" color="var(--color-ink)">
            Community Board {district.number}
          </Chip>
          <p className="mt-3 text-[0.95rem] italic leading-relaxed text-ink-soft">
            Advisory, but zoning changes and variances in the district come
            before it for review, and its meetings are open to you.
          </p>

          <dl className="mt-4 space-y-0.5 text-[0.92rem]">
            {board.chairperson && (
              <div className="flex gap-2">
                <dt className={DT}>Chair</dt>
                <dd>{board.chairperson}</dd>
              </div>
            )}
            <div className="flex gap-2">
              <dt className={DT}>Manager</dt>
              <dd>
                {board.districtManager ?? (
                  <span className="italic text-ink-soft">
                    Vacant{asOf ? ` as of ${asOf}` : ""}
                  </span>
                )}
              </dd>
            </div>
            {board.officeAddress && (
              <div className="flex gap-2">
                <dt className={DT}>Office</dt>
                <dd>{board.officeAddress}</dd>
              </div>
            )}
            {board.phone && (
              <div className="flex gap-2">
                <dt className={DT}>Phone</dt>
                <dd>
                  <a className={LINK_TAPPABLE} href={telHref(board.phone)}>
                    {board.phone}
                  </a>
                </dd>
              </div>
            )}
            {board.email && (
              <div className="flex gap-2">
                <dt className={DT}>Email</dt>
                <dd className="break-all">
                  <a className={LINK_TAPPABLE} href={`mailto:${board.email}`}>
                    {board.email}
                  </a>
                </dd>
              </div>
            )}
            {board.meetingInfo && (
              <div className="flex gap-2">
                <dt className={DT}>Meets</dt>
                <dd>{board.meetingInfo}</dd>
              </div>
            )}
          </dl>

          {board.website && (
            <a
              href={board.website}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--sm mt-4"
            >
              Board website ↗
            </a>
          )}
        </section>
      )}

      {/* Elected seats */}
      {SEAT_GROUPS.map((group) => {
        const listed = district[group.key];
        const numbers = here?.seats[group.key] ?? [];
        const mine: Seat[] = numbers.map((n) => {
          const inList = listed.find((s) => s.district === n);
          if (inList) return inList;
          const office = offices?.[group.key]?.[String(n)];
          return {
            district: n,
            share: 0,
            official: office
              ? {
                  name: office.name,
                  party: office.party ?? null,
                  phone: office.phone,
                  email: office.email,
                  website: office.website,
                  confidence: office.confidence,
                  note: office.note,
                }
              : null,
          };
        });
        const rest = listed.filter((s) => !numbers.includes(s.district));
        if (!mine.length && !rest.length) return null;
        return (
          <section key={group.key} className={SECTION}>
            <Chip bg={group.chipBg} color={group.chipText}>
              {group.label}
            </Chip>
            <p className="mt-3 text-[0.95rem] italic leading-relaxed text-ink-soft">
              {group.what}
            </p>

            {mine.length > 0 && (
              <>
                <ul className="mt-4 space-y-3">
                  {mine.map((seat) => (
                    <SeatRow
                      key={seat.district}
                      seat={seat}
                      cd={district.number}
                      mine={mine.length === 1 ? "only" : "one-of"}
                    />
                  ))}
                </ul>
                {mine.length > 1 && (
                  <p className="note mt-3">
                    This address is within a few feet of the line between
                    Districts {mine.map((s) => s.district).join(" and ")}. One of
                    them represents it, and either office can tell you which.
                  </p>
                )}
                {rest.length > 0 && (
                  <p className={`mt-6 ${DT}`}>
                    Elsewhere in Community District {district.number}
                  </p>
                )}
              </>
            )}

            {rest.length > 0 && (
              <ul className={mine.length ? "mt-3 space-y-3" : "mt-4 space-y-3"}>
                {rest.map((seat) => (
                  <SeatRow key={seat.district} seat={seat} cd={district.number} />
                ))}
              </ul>
            )}
          </section>
        );
      })}

      {/* Landmarks */}
      {landmarks.length > 0 && (
        <section className={SECTION}>
          <Chip bg="var(--color-lilac-deep)" color="var(--color-paper)">
            {landmarks.length} {landmarks.length === 1 ? "landmark" : "landmarks"}
          </Chip>
          <p className="mt-3 text-[0.95rem] italic leading-relaxed text-ink-soft">
            What stands on this ground, and why it&apos;s worth knowing.
          </p>

          {variant === "panel" ? (
            <ul className="mt-4 space-y-2">
              {landmarks.map((l) => (
                <li key={l.id}>
                  <button
                    type="button"
                    onClick={() => onSelectLandmark?.(l.id)}
                    className="w-full border-l-[3px] border-ink/25 py-1 pl-3 text-left transition-colors hover:border-lilac hover:bg-paper-deep/60"
                  >
                    <span className="block font-sans text-[1rem] font-semibold leading-snug">
                      {l.name}
                    </span>
                    <span className="mt-0.5 block font-mono text-[0.68rem] text-ink-soft">
                      {l.neighborhood} · {l.category}
                      {l.adjacent ? " · nearby" : ""}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-5 grid gap-5 md:grid-cols-2">
              {landmarks.map((l) => (
                <div key={l.id} className="frame frame--paper p-5">
                  <LandmarkStory landmark={l} districtNumber={district.number} />
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Civic associations */}
      {civics.length > 0 && (
        <section className={SECTION}>
          <Chip bg="var(--color-ink)" color="var(--color-paper)">
            {civics.length} civic {civics.length === 1 ? "group" : "groups"}
          </Chip>
          <p className="mt-3 text-[0.95rem] italic leading-relaxed text-ink-soft">
            Neighbors who already meet about this. Joining one is the fastest
            way to get a hearing at the board.
          </p>

          <ul className="mt-4 space-y-4">
            {civics.map((c) => (
              <li key={c.name} className="border-l-[3px] border-ink/25 pl-3">
                <p className="font-sans text-[1rem] font-semibold leading-snug">{c.name}</p>
                <p className="mt-0.5 font-mono text-[0.68rem] text-ink-soft">
                  {civicTypeLabel(c.type)}
                  {c.confidence === "low" && " · listed by the board, unconfirmed"}
                </p>
                <p className="mt-1.5 text-[0.88rem] leading-relaxed text-ink-soft">
                  {c.description}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-x-4 text-[0.85rem]">
                  {c.website && (
                    <a
                      href={c.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={LINK_TAPPABLE}
                    >
                      Website ↗
                    </a>
                  )}
                  {c.email && (
                    <a href={`mailto:${c.email}`} className={`${LINK_TAPPABLE} break-all`}>
                      {c.email}
                    </a>
                  )}
                  {c.phone && (
                    <a href={telHref(c.phone)} className={LINK_TAPPABLE}>
                      {c.phone}
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Footnote */}
      <p className="note mt-8 border-t-[1.5px] border-ink pt-5">
        {here
          ? "The seats marked for this address are placed with the Department of City Planning's district lines. Within about 15 feet of a line, both districts are named instead of one guessed. Percentages are shares of the community district's land area."
          : `Overlaps are computed by land area, and every seat covering at least half a percent of the district is listed. ${
              variant === "panel"
                ? "Type your address to see"
                : "The address lookup on the home page shows"
            } who represents one exact spot.`}{" "}
        {electionCaveat}
      </p>
    </>
  );
}
