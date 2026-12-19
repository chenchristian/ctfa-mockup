/**
 * The content model: every kind of content the site shows, and the exact shape of it.
 *
 * Today the mockup reads these from JSON files. Later each one becomes a collection in the CMS
 * (Payload), field for field, so design changes made during review never mean rebuilding the back end.
 * Readable version with examples: ../../CONTENT-MODEL.md
 *
 * Rules that apply everywhere:
 * - Ids are short lowercase slugs ("hang-yuan") or, for content carried over from the old site, its old id.
 * - Dates are ISO: "2026-12-07"; times always carry Taiwan's offset: "2026-12-07T19:00+08:00".
 * - Chinese is required. English may be missing, and `translation` says where it came from.
 * - Paths to images and files are relative to the site's media folder.
 * - Nothing stores something the site can work out (league tables, a team's record, "next match").
 */
import { z } from "astro/zod";

// ---------- Building blocks ----------

export const id = z.string().regex(/^[a-z0-9][a-z0-9-]*$/, "lowercase letters, numbers and dashes");
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "YYYY-MM-DD");
const datetime = z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?\+08:00$/, "YYYY-MM-DDTHH:MM+08:00");
const url = z.url();

/** Chinese and English. Chinese is required; English can wait for translation. */
export const text = z.object({ zh: z.string().min(1), en: z.string().nullable() });
/** Where the English came from. "official" = CTFA's own spelling (club names, people). */
export const translation = z.enum(["none", "machine", "checked", "official"]);
/** Is this real CTFA content or something invented for the demo? Must be "real" at launch. */
export const origin = z.enum(["real", "sample"]);
/** Where a record was copied from, so anything can be traced back. Kept in the CMS, never shown. */
export const legacy = z.object({ id: z.union([z.string(), z.number()]).optional(), url: url.optional(), section: z.string().optional() });

export const image = z.object({ src: z.string(), alt: text, width: z.number().int().optional(), height: z.number().int().optional(), credit: z.string().optional(), held: z.boolean().optional() });
export const file = z.object({ src: z.string(), name: z.string(), kind: z.enum(["pdf", "doc", "xls", "ppt", "image", "zip", "other"]), bytes: z.number().int().optional(), lang: z.enum(["zh", "en", "both"]).default("zh"), legacy_url: url.optional() });
export const link = z.object({ label: text, url });

/**
 * Rich text as a list of blocks. Converts one-to-one into the CMS's editor format later.
 * Each language has its own list, because Chinese and English paragraphs don't always line up.
 */
export const block = z.discriminatedUnion("type", [
  z.object({ type: z.literal("p"), text: z.string() }),
  z.object({ type: z.literal("h"), level: z.union([z.literal(2), z.literal(3)]), text: z.string() }),
  z.object({ type: z.literal("list"), ordered: z.boolean().default(false), items: z.array(z.string()) }),
  z.object({ type: z.literal("table"), head: z.array(z.string()).optional(), rows: z.array(z.array(z.string())) }),
  z.object({ type: z.literal("image"), image }),
  z.object({ type: z.literal("file"), file }),
  z.object({ type: z.literal("video"), youtube: z.string() }),
  z.object({ type: z.literal("quote"), text: z.string(), by: z.string().optional() }),
]);
export const body = z.object({ zh: z.array(block), en: z.array(block).nullable() });

/** What a post or document is about. Lets each team, league, cup or course page list its own posts. */
export const tags = z.object({
  teams: z.array(id).default([]), // national teams: "women", "men-u20"
  competitions: z.array(id).default([]), // leagues and cups: "premier-league", "schoolchildrens-cup"
  clubs: z.array(id).default([]),
  topics: z.array(z.enum(["coaching", "refereeing", "grassroots", "safeguarding", "anti-doping", "governance", "tickets", "broadcast", "jobs", "tenders", "elections", "discipline"])).default([]),
});

// ---------- Site settings (one record) ----------

export const settings = z.object({
  name: text,
  short: z.string(),
  contact: z.object({ address: text, phone: z.string(), fax: z.string().optional(), email: z.email(), hours: text.optional(), map: url.optional() }),
  social: z.array(z.object({ network: z.enum(["facebook", "instagram", "youtube", "line", "threads", "x"]), url, label: text })),
  links: z.object({ registration: url, tickets: url, tv: url }),
  /** The mockup runs on a fixed date so countdowns never go stale. Removed at launch. */
  demo_now: datetime.optional(),
});

// ---------- Homepage ----------

export const heroSlide = z.object({
  id,
  order: z.number().int(),
  active: z.boolean(),
  /** "next-match" fills itself from the next national team match; the others are set by staff. */
  kind: z.enum(["next-match", "story", "custom"]),
  story: z.number().int().optional(), // a post id, when kind is "story"
  image: image.optional(),
  headline: text.optional(),
  kicker: text.optional(),
  button: link.optional(),
  starts: datetime.optional(),
  ends: datetime.optional(),
});

export const partner = z.object({
  id,
  name: text,
  url: url.optional(),
  logo: image,
  tier: z.enum(["main", "official", "supplier", "media", "government"]),
  order: z.number().int(),
  active: z.boolean(),
});

// ---------- Posts: news stories and notices ----------

/**
 * One collection for every dated post. Old CTFA site sections map onto `kind`, `notice_type` and `tags`.
 * Example: a Premier League schedule change is kind "notice", notice_type "competition",
 * tags.competitions ["premier-league"], and shows on the notices list and the league page.
 */
export const post = z.object({
  id: z.number().int(), // the old site's id for carried-over posts; new posts continue from the highest
  kind: z.enum(["news", "notice"]),
  notice_type: z.enum(["general", "competition", "course", "squad", "tender", "election", "discipline", "job", "finance", "safeguarding"]).optional(),
  date: date,
  updated: date.optional(),
  title: text,
  summary: text.optional(), // one or two sentences; also used for English when the body is Chinese only
  body: body,
  image: image.optional(),
  gallery: z.array(image).default([]),
  attachments: z.array(file).default([]),
  tags,
  match: z.string().optional(), // the match a report is about
  featured: z.boolean().default(false),
  translation,
  origin,
  legacy: legacy.optional(),
});

// ---------- Documents library ----------

export const documentType = z.enum(["statute", "regulation", "competition-rules", "laws-of-the-game", "fifa", "afc", "finance-report", "minutes", "form", "manual", "calendar", "policy"]);
export const document = z.object({
  id,
  type: documentType,
  title: text,
  date: date.nullable(),
  year: z.number().int().optional(), // for reports and minutes listed by year
  files: z.array(file).min(1),
  current: z.boolean().default(true), // false = replaced by a newer version, kept for the record
  tags,
  translation,
  origin,
  legacy: legacy.optional(),
});

// ---------- Static pages ----------

/** About, safety, anti-doping, certificates and other pages staff edit as a whole. */
export const page = z.object({
  id,
  section: z.enum(["about", "safety", "play", "coaches-referees", "matches", "teams", "services"]),
  title: text,
  intro: text.optional(),
  body,
  contacts: z.array(z.object({ label: text, phone: z.string().optional(), email: z.string().optional() })).default([]),
  updated: date,
  reviewed_by: z.string().optional(), // e.g. CTFA's child protection lead, for the safety page
  translation,
  origin,
  legacy: legacy.optional(),
});

// ---------- Places and clubs ----------

export const venue = z.object({
  id,
  name: text,
  city: text,
  address: text.optional(),
  map: url.optional(),
  capacity: z.number().int().optional(),
  surface: z.enum(["grass", "artificial", "indoor"]).optional(),
  origin,
});

export const club = z.object({
  id,
  name: text,
  short: text,
  code: z.string().length(3), // three letters shown when there's no crest
  city: text,
  crest: image.optional(),
  colours: z.array(z.string()).optional(),
  home_venue: id.optional(),
  founded: z.number().int().optional(),
  website: url.optional(),
  social: z.array(url).default([]),
  translation,
  origin,
});

/** Teams that aren't clubs in a league: schools and county sides in the cups, and other countries. */
export const team = z.object({
  id,
  kind: z.enum(["school", "county", "club-youth", "nation"]),
  name: text,
  short: text.optional(),
  code: z.string().optional(), // FIFA code for nations: "JPN"
  flag: z.string().optional(), // ISO code for nations: "jp"
  city: text.optional(),
  origin,
});

// ---------- People ----------

/**
 * Anyone the site names: leaders, staff, coaches, referees, adult players.
 * Never players under 18. Youth squads show the team and coach only.
 */
export const person = z.object({
  id,
  name: text,
  name_confirmed: z.boolean().default(false), // Chinese name confirmed by CTFA
  photo: image.optional(),
  roles: z.array(z.object({
    role: z.enum(["leader", "staff", "committee", "coach", "referee", "player"]),
    title: text.optional(), // "President", "Head coach"
    group: z.string().optional(), // committee or team id
    from: date.optional(),
    to: date.optional(),
  })),
  player: z.object({ position: z.enum(["GK", "DF", "MF", "FW"]), club: z.string().optional(), born_year: z.number().int().optional() }).optional(),
  referee: z.object({ grade: text, fifa_list: z.number().int().optional() }).optional(),
  translation,
  origin,
});

// ---------- National teams ----------

export const nationalTeam = z.object({
  id, // "men", "women", "men-u23", "men-u20", "women-u17", "futsal-men" …
  group: z.enum(["senior", "youth", "futsal"]),
  gender: z.enum(["men", "women"]),
  age: z.string().optional(), // "U20"
  name: text,
  coach: id.optional(), // a person
  staff: z.array(z.object({ person: id, title: text })).default([]),
  /** The latest squad. Adults only: youth teams leave this empty by rule. */
  squad: z.object({ name: text, announced: date, post: z.number().int().optional(), players: z.array(z.object({ person: id, number: z.number().int().nullable() })) }).optional(),
  fifa_ranking: z.object({ rank: z.number().int(), date }).optional(),
  origin,
});

// ---------- Competitions, seasons and matches ----------

export const competition = z.object({
  id, // "premier-league", "mulan-league", "second-division", "futsal-league", "youth-league-u19", "schoolchildrens-cup", "asian-cup-women"
  kind: z.enum(["league", "cup", "international"]),
  organiser: z.enum(["ctfa", "afc", "fifa", "eaff", "other"]),
  gender: z.enum(["men", "women", "mixed"]),
  age: z.string().optional(),
  format: z.enum(["11", "futsal", "8"]).default("11"),
  name: text,
  short: text.optional(),
  logo: image.optional(),
  origin,
});

export const season = z.object({
  id, // "premier-league-2026-27"
  competition: id,
  name: text, // "2026/27"
  starts: date,
  ends: date,
  current: z.boolean(),
  teams: z.array(id), // clubs, schools, or national teams taking part
  /** Rounds, or for cups the group stage and knockouts. Groups hold the teams for group tables. */
  stages: z.array(z.object({ id, name: text, kind: z.enum(["league", "group", "knockout"]), groups: z.array(z.object({ id: z.string(), name: text, teams: z.array(id) })).default([]) })),
  /** How the table is worked out. From CTFA's competition regulations. */
  rules: z.object({ win: z.number().int().default(3), draw: z.number().int().default(1), loss: z.number().int().default(0), tiebreak: z.array(z.enum(["points", "head-to-head-points", "head-to-head-gd", "head-to-head-goals", "gd", "goals", "fair-play", "draw"])) }),
  deductions: z.array(z.object({ team: id, points: z.number().int(), reason: text, post: z.number().int().optional() })).default([]),
  regulations: id.optional(), // a document
  tickets: url.optional(),
  origin,
});

const side = z.object({
  /** Which collection the team is in. */
  kind: z.enum(["club", "national", "team"]),
  id,
});

export const matchEvent = z.object({
  minute: z.number().int(),
  added: z.number().int().optional(), // 45+2 → minute 45, added 2
  side: z.enum(["home", "away"]),
  type: z.enum(["goal", "own-goal", "penalty-goal", "penalty-missed", "yellow", "second-yellow", "red", "sub"]),
  player: z.string(), // a person id; youth matches use the shirt number only, e.g. "#9"
  assist: z.string().optional(),
  off: z.string().optional(), // for subs: the player who came off
});

const lineup = z.object({
  starting: z.array(z.object({ player: z.string(), number: z.number().int(), position: z.enum(["GK", "DF", "MF", "FW"]).optional(), captain: z.boolean().optional() })),
  bench: z.array(z.object({ player: z.string(), number: z.number().int() })),
  coach: z.string().optional(),
  formation: z.string().optional(),
});

/** Every match: league, cup and national team, in one collection, so the calendar and homepage need one list. */
export const match = z.object({
  id, // league: "premier-league-3115"; national: "women-2026-03-04"
  season: id,
  stage: z.string().optional(),
  group: z.string().optional(),
  round: z.number().int().optional(),
  number: z.number().int().optional(), // CTFA's match number
  kickoff: datetime,
  time_confirmed: z.boolean().default(true),
  venue: id.optional(),
  city: text.optional(), // for matches abroad without a venue record
  pitch: z.string().optional(), // cup days: "A"
  home: side,
  away: side,
  /**
   * scheduled → finished, or postponed / abandoned / cancelled / awarded.
   * "awarded" = result given by CTFA (forfeit); the score is the awarded score.
   */
  state: z.enum(["scheduled", "postponed", "finished", "abandoned", "cancelled", "awarded"]),
  score: z.tuple([z.number().int(), z.number().int()]).nullable(),
  half_time: z.tuple([z.number().int(), z.number().int()]).optional(),
  penalties: z.tuple([z.number().int(), z.number().int()]).optional(),
  rescheduled_from: datetime.optional(),
  note: text.optional(), // "Moved because of the typhoon"
  /** Filled in by staff on match day. Empty = the page shows the score only. */
  report: z.object({ home: lineup, away: lineup, events: z.array(matchEvent), referee: z.string().optional(), attendance: z.number().int().optional() }).optional(),
  watch: z.array(link).default([]), // live broadcast
  video: z.string().optional(), // full recording on CTFA TV (YouTube id)
  tickets: url.optional(),
  story: z.number().int().optional(), // the post that reports on it
  origin,
  legacy: legacy.optional(),
});

// ---------- Coaches and referees ----------

export const course = z.object({
  id: z.number().int(), // the notice's id on the old site
  role: z.enum(["coach", "referee", "futsal-coach", "futsal-referee", "grassroots"]),
  kind: z.enum(["licence", "cpd", "fitness-test", "refresher", "international"]),
  level: text, // "D", "C", "AFC B"
  title: text,
  city: text,
  venue: text.optional(),
  start: date,
  end: date,
  deadline: date.optional(),
  seats: z.number().int().optional(),
  fee: z.number().int().optional(), // NT$
  hours: z.number().optional(), // CPD hours
  who: text.optional(), // entry requirements
  signup: url.optional(), // the Registration System or the form
  cancelled: z.boolean().default(false),
  notice: z.number().int().optional(), // the post with the full announcement
  origin,
});

// ---------- About ----------

export const committee = z.object({
  id,
  kind: z.enum(["board", "standing", "local"]), // local = county and city football committees
  name: text,
  city: text.optional(),
  members: z.array(z.object({ person: id, title: text })).default([]),
  contact: z.object({ phone: z.string().optional(), email: z.string().optional(), website: url.optional() }).optional(),
  origin,
});

export const event = z.object({
  id,
  title: text,
  start: date,
  end: date.optional(),
  kind: z.enum(["match-window", "competition", "course", "meeting", "festival", "deadline", "other"]),
  city: text.optional(),
  link: url.optional(),
  post: z.number().int().optional(),
  origin,
});

/** Grassroots: festivals and where to play in each county. */
export const placeToPlay = z.object({
  id,
  city: text,
  name: text,
  kind: z.enum(["club", "school", "committee", "festival"]),
  ages: z.array(z.string()).default([]),
  contact: z.object({ phone: z.string().optional(), email: z.string().optional(), website: url.optional() }).optional(),
  origin,
});

/** Every collection, with the file it lives in today. */
export const collections = {
  settings: { schema: settings, file: "settings.json", single: true },
  heroSlides: { schema: heroSlide, file: "hero-slides.json" },
  partners: { schema: partner, file: "partners.json" },
  posts: { schema: post, file: "posts.json" },
  documents: { schema: document, file: "documents.json" },
  pages: { schema: page, file: "pages.json" },
  venues: { schema: venue, file: "venues.json" },
  clubs: { schema: club, file: "clubs.json" },
  teams: { schema: team, file: "teams.json" },
  people: { schema: person, file: "people.json" },
  nationalTeams: { schema: nationalTeam, file: "national-teams.json" },
  competitions: { schema: competition, file: "competitions.json" },
  seasons: { schema: season, file: "seasons.json" },
  matches: { schema: match, file: "matches.json" },
  courses: { schema: course, file: "courses.json" },
  committees: { schema: committee, file: "committees.json" },
  events: { schema: event, file: "events.json" },
  placesToPlay: { schema: placeToPlay, file: "places-to-play.json" },
} as const;

export type Text = z.infer<typeof text>;
export type Post = z.infer<typeof post>;
export type Match = z.infer<typeof match>;
export type Season = z.infer<typeof season>;
