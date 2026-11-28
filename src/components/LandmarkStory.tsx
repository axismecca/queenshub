/** One landmark. Stateless: shared by the map panel and the server-rendered district pages. */

import { landmarkCategory, type Landmark } from "@/lib/queens";

function CategoryChip({ category }: { category: string }) {
  const { label, color, text } = landmarkCategory(category);
  // Text color is paired with the background in the data so contrast holds.
  return (
    <span className="tag" style={{ background: color, color: text }}>
      {label}
    </span>
  );
}

export default function LandmarkStory({
  landmark,
  districtNumber,
}: {
  landmark: Landmark;
  /** Set when shown inside a district, to explain a park/airport pin. */
  districtNumber?: number;
}) {
  return (
    <article>
      <div className="flex flex-wrap items-center gap-2.5">
        <CategoryChip category={landmark.category} />
        <span className="font-mono text-[0.7rem] uppercase tracking-wider text-ink-soft">
          {landmark.neighborhood}
        </span>
      </div>

      <h3 className="display mt-3 text-2xl leading-[0.95] md:text-[1.75rem]">
        {landmark.name}
      </h3>

      <p className="mt-4 text-[1rem] leading-relaxed">{landmark.description}</p>

      <div className="mt-4 border-l-[3px] border-lilac pl-3.5">
        <p className="eyebrow text-lilac-deep">Why it matters</p>
        <p className="mt-2 text-[1rem] leading-relaxed">
          {landmark.whyItMatters}
        </p>
      </div>

      {landmark.address && (
        <p className="mt-4 font-mono text-[0.72rem] leading-relaxed text-ink-soft">
          {landmark.address}
        </p>
      )}

      {/* Parks and airports are Joint Interest Areas, outside every community district. */}
      {landmark.adjacent && landmark.area && districtNumber && (
        <p className="mt-3 font-mono text-[0.68rem] leading-relaxed text-ink-soft">
          Stands in {landmark.area}, which belongs to no single community
          district. Community District {districtNumber} is the nearest.
        </p>
      )}

      {landmark.note && (
        <p className="mt-3 border-l-[3px] border-tomato-deep pl-3 font-mono text-[0.68rem] leading-relaxed text-ink-soft">
          {landmark.note}
        </p>
      )}

      {landmark.website && (
        <a
          href={landmark.website}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn--sm mt-5"
        >
          Visit site ↗
        </a>
      )}
    </article>
  );
}
