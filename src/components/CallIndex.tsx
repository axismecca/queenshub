"use client";

/**
 * Searchable problem-to-office index, grouped by category. Search also matches
 * the `also` synonyms, and every typed word must match (AND, not OR).
 */

import { useMemo, useState } from "react";
import {
  WHO_TO_CALL,
  CALL_CATEGORIES,
  type CallEntry,
  type CallCategory,
} from "@/data/call-index";
import { TIER_LABELS, TIER_STYLES, type Tier } from "@/data/government";

const TIERS: Tier[] = ["hyperlocal", "city", "state", "federal"];

const tokens = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

const haystacks = new WeakMap<CallEntry, { text: string; words: string[] }>();
function haystackOf(entry: CallEntry) {
  let h = haystacks.get(entry);
  if (!h) {
    const words = tokens(
      `${entry.problem} ${entry.who} ${entry.cat} ${entry.also ?? ""}`,
    );
    h = { text: words.join(" "), words };
    haystacks.set(entry, h);
  }
  return h;
}

/**
 * A typed word must start a word, so "rat" does not match "operate". Three
 * letters or fewer must be the whole word or its plural ("rat" vs "rather").
 */
function wordHit(words: string[], typed: string) {
  if (typed.length <= 3) {
    return words.some((w) => w === typed || w === `${typed}s` || w === `${typed}es`);
  }
  return words.some((w) => w.startsWith(typed));
}

function matches(entry: CallEntry, typed: string[], loose: boolean) {
  if (!typed.length) return true;
  const h = haystackOf(entry);
  return loose
    ? typed.every((word) => h.text.includes(word))
    : typed.every((word) => wordHit(h.words, word));
}

const leadIn = (problem: string) => (/[.?!]$/.test(problem) ? problem : `${problem}.`);

const slug = (c: string) =>
  `cat-${c.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}`;

export default function CallIndex() {
  const [query, setQuery] = useState("");
  const [tier, setTier] = useState<Tier | null>(null);

  const needle = query.trim().toLowerCase();

  const groups = useMemo(() => {
    const typed = tokens(needle);
    const inTier = WHO_TO_CALL.filter((e) => tier === null || e.tier === tier);
    let visible = inTier.filter((e) => matches(e, typed, false));
    // No word-start match: fall back to substring so a half-typed word still finds something.
    if (!visible.length && typed.length) {
      visible = inTier.filter((e) => matches(e, typed, true));
    }
    const byCat = new Map<CallCategory, CallEntry[]>();
    for (const e of visible) {
      const list = byCat.get(e.cat);
      if (list) list.push(e);
      else byCat.set(e.cat, [e]);
    }
    // Declared order, so sections do not move as the filter changes.
    return CALL_CATEGORIES.filter((c) => byCat.has(c)).map((c) => ({
      cat: c,
      entries: byCat.get(c)!,
    }));
  }, [needle, tier]);

  const count = groups.reduce((n, g) => n + g.entries.length, 0);
  const filtering = needle !== "" || tier !== null;

  return (
    <div>
      <div className="flex flex-col gap-4">
        <div>
          <label htmlFor="call-search" className="sr-only">
            Search problems
          </label>
          <input
            id="call-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Try “heat”, “rat”, “green card”, “rezoning”, “3am”…"
            className="min-h-[52px] w-full border-2 border-ink bg-paper px-4 py-3 font-sans text-[1.08rem] outline-none placeholder:text-ink-soft/60"
          />
        </div>

        {/* Tier filter; also the legend for the tier squares. */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTier(null)}
            aria-pressed={tier === null}
            className={`btn btn--sm ${tier === null ? "btn--ink" : ""}`}
          >
            Everything
          </button>
          {TIERS.map((t) => {
            const active = tier === t;
            return (
              <button
                key={t}
                type="button"
                onClick={() => setTier(active ? null : t)}
                aria-pressed={active}
                className="btn btn--sm"
                style={
                  active
                    ? { background: TIER_STYLES[t].bg, color: TIER_STYLES[t].text }
                    : undefined
                }
              >
                <span
                  aria-hidden="true"
                  className="tiermark"
                  style={{ background: TIER_STYLES[t].mark }}
                />
                {TIER_LABELS[t]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Jump row, shown only when unfiltered. */}
      {!filtering && (
        <nav aria-label="Jump to a category" className="mt-6">
          <ul className="flex flex-wrap gap-x-3">
            {CALL_CATEGORIES.map((c) => (
              <li key={c}>
                <a
                  href={`#${slug(c)}`}
                  /* Vertical padding keeps these above the 24px touch target minimum. */
                  className="inline-block py-1.5 font-mono text-[0.7rem] text-ink-soft underline decoration-ink/25 decoration-1 underline-offset-4 hover:decoration-ink"
                >
                  {c}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <p aria-live="polite" className="note mt-6">
        {count} of {WHO_TO_CALL.length} shown
      </p>

      {count === 0 ? (
        <p className="mt-5 border-l-[3px] border-tomato-deep pl-3 text-[1rem] leading-relaxed">
          Nothing matched that. Three of the four rules below cover most of it: if it is
          physically on the street, it is a city agency and 311 is the number.
          If it is the rent, it is Albany. If it is a train, it is the MTA.
        </p>
      ) : (
        <div className="mt-6 space-y-12">
          {groups.map((group) => (
            <section key={group.cat} id={slug(group.cat)} className="scroll-mt-24">
              {/* Count stays outside the h3, or it runs into the heading's accessible name. */}
              <div className="runhead">
                <h3 className="runhead-label text-[0.9rem]">{group.cat}</h3>
                <span aria-hidden="true" className="runhead-aside">
                  {group.entries.length} listed
                </span>
              </div>

              <ul className="brief-cols mt-3">
                {group.entries.map((entry) => (
                  <li key={entry.problem} className="brief flex gap-2.5">
                    <span
                      aria-hidden="true"
                      className="tiermark mt-[0.42rem]"
                      style={{ background: TIER_STYLES[entry.tier].mark }}
                    />
                    <p>
                      <span className="sr-only">{TIER_LABELS[entry.tier]}: </span>
                      <span className="brief-lead">{leadIn(entry.problem)}</span>{" "}
                      <span className="text-ink-soft">{entry.who}</span>
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
