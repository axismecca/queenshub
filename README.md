# QUEENSHUB

A free guide to who governs any Queens address, and which office can fix
your problem.

**Use it: https://queenshub.pages.dev**

Most people in Queens can name the mayor and the president. Few know they
also have a community board, a council member, an assembly member, a state
senator, a borough president and a U.S. representative, or which of them
owns the thing that is wrong on their block. Calling the wrong office is why
people give up.

## What you can do with it

- **Find your district.** Type a Queens address or tap the map. You get your
  community board and every elected official whose district covers it, with
  a phone number for each. Type an address and the council member, assembly
  member, state senator and representative for that exact address are marked.
- **Find who to call.** 190 everyday problems, searchable, each matched to
  the office that owns it: no heat, a pothole, a noisy bar, a stuck
  immigration case.
- **Learn the layers.** What a community board, the City Council, Albany and
  Washington each control, in plain words.

## The promise

- **Free.** No paywall, now or later.
- **No accounts, no cookies, no analytics, no trackers.** Nothing is written
  to your browser's storage.
- **Only two outside services are contacted, and the site says so.** An
  address you look up goes to GeoSearch, the NYC Department of City Planning's address
  service, to get a point on the map. Your browser works out the district
  itself, so nobody is told the answer. The home page also asks NYC Open
  Data for the current events list. Tapping the map sends nothing. The
  [privacy page](https://queenshub.pages.dev/privacy) has the full account.
- **Open.** The site's code and the data it serves are in this repository,
  free to read, run and reuse.

## What it won't do

- **It is not an official city site and it is not legal advice.** It tells
  you which office owns a problem. It does not file the complaint for you.
- **It only covers Queens.** An address in another borough is told so.
- **It goes out of date.** Every name carries the date it was checked. The
  whole roster was last checked on November 18, 2026. State and federal
  seats change in January 2027 after the November 2026 election.
- **The address lookup needs a house number and a connection.** A street
  alone crosses several districts, so the site asks for the number instead
  of guessing. Parks and airports belong to no community district, and the
  site says that too. On a community district boundary the board can be
  wrong: check with the board. Council, assembly, senate and congressional
  districts are placed with the full-precision lines, and an address within
  about 15 feet of one is shown both districts instead of a guess.
- **It does not print direct lines for city agencies.** 311 is the number
  for nearly all of them, and direct lines get reassigned. The one exception
  is NYCHA's repair line.
- **It is in English only.**
- **Party labels were not independently checked.** Ten civic associations
  could not be confirmed beyond a board's own list, and are labeled that
  way.

## Found something wrong?

Names and numbers change. If one is wrong, open an issue here, or use the
contact address on the site's privacy page. A link to the official page that
shows the right one is the fastest way to get it fixed.

## Run it yourself

You need Node 20.9 or newer.

```bash
npm install
```

```bash
npm run dev
```

Then open http://localhost:3000.

| Script | What it does |
|---|---|
| `npm run dev` | Local development server |
| `npm run build` | Builds the whole site as static files in `out/` |
| `npm run lint` | Lints the code |

`out/` is plain static files. Any static host will serve it.

The first build downloads three typefaces from Google Fonts and stores them
with the site. After that the built site serves its own fonts, and a
reader's browser never contacts a font server. If a build stops with
`Can't resolve ... font/google/font`, Google Fonts could not be reached at
that moment. Run the build again.

## How it is built

Next.js 16 with a static export, React 19, Tailwind v4, d3-geo for the map
projection. No API keys, no database, no server. Every page is prerendered
to HTML.

| Route | What it is |
|---|---|
| `/` | The address lookup, the borough map, the short guide |
| `/who-runs-queens` | The layers of government, with a map for each |
| `/who-to-call` | The searchable problem index |
| `/worlds-fair` | The 1939 and 1964 fairs, as measured drawings |
| `/district/QN01` to `QN14` | One page per community district |
| `/privacy` | What leaves your browser, and to whom |

The map works from the keyboard and moves focus to the answer. The problem
index ships every row in the HTML and hides rows as you filter, so it works
without JavaScript.

The look follows the 1965 Official Guide to the World's Fair, which stood on
this ground in Flushing Meadows.

## The data

Everything here is public record about public offices.

| File | What it holds |
|---|---|
| `public/data/queens.json` | The 14 community districts and their boards |
| `public/data/offices.json` | Every elected official, with a link to the official page |
| `public/data/queens-*.geojson` | One boundary file per layer of government, plus the areas in no district |
| `public/data/queens-seats.json` | The legislative district lines at full precision, for the address lookup |
| `public/data/landmarks.json` | 50 landmarks |
| `public/data/civics.json` | 105 civic organizations |
| `public/data/events.json` | The events snapshot built into the page. The browser refreshes it live |
| `src/data/call-index.ts` | The problem index |

The files in `public/data/` and the drawing geometry in
`src/components/plate/plate-geometry.ts` are produced outside this repository
and committed here as finished files.

- **Officeholders** were checked one by one against official pages. Each
  record's `confidence` says how firmly it was confirmed.
- **Boundaries** come from the NYC Department of City Planning through NYC
  Open Data, May 2026 vintage, simplified for the web.
- **The problem index** was checked against NYC's own 311 routing records
  (NYC Open Data `erm2-nwe9`), which show which agency 311 actually sent
  each kind of complaint to.
- **Events** come live from NYC Open Data: Parks programs (`w3wp-dpdi`)
  and permitted events (`tvpp-9vvx`).

If you reuse the data, four things are worth knowing:

- **A community district is not a legislative district.** Each one overlaps
  several council and assembly districts. The data lists every overlapping
  district with its share.
- **Five areas are not community districts.** LaGuardia, Flushing Meadows,
  Forest Park, JFK and Jamaica Bay belong to no board. They are in
  `queens-jia.geojson`, and a landmark inside one is attached to the nearest
  district and flagged.
- **State and congressional boundaries stop at the city line.** NY-3 runs
  well into Nassau County. This data shows only its Queens part.
- **d3-geo wants exterior rings wound clockwise**, the opposite of RFC 7946.
  `normalizeWindingForD3()` in `src/lib/geo.ts` fixes the winding as each
  file loads, whichever way it arrives.

## Credits

- Typefaces: Jost, Source Serif 4 and Space Mono, each under the SIL Open
  Font License.
- District boundaries: NYC Department of City Planning, on NYC Open Data.
- Address matching: GeoSearch, by NYC Planning Labs.
- Events: NYC Parks programs and the city's permitted-events list, on NYC
  Open Data.
- World outline in the Unisphere drawing: the world-atlas project, from
  Natural Earth.

## License

Code: MIT, © axismecca. See `LICENSE`.

Data and findings: CC0 1.0, public domain. See `LICENSE-DATA`, which also
lists what is not ours to license.

QUEENSHUB is built in Queens by axismecca, as part of axismecca : utilities,
its line of free tools.
