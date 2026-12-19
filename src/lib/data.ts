/**
 * The one place pages get content from.
 *
 * Content lives in ../../content/ in the shape of the content model (src/content-model/schema.ts).
 * This file turns it into what the pages need: lists, lookups, and things worked out from the content,
 * such as league tables and each team's fixtures. When the CMS arrives, only the top of this file changes:
 * the collections are fetched from it instead of read from files. The pages stay as they are.
 */
import type { z } from "astro/zod";
import type * as M from "../content-model/schema";
import settingsJson from "../../content/settings.json";
import heroJson from "../../content/hero-slides.json";
import partnersJson from "../../content/partners.json";
import postsJson from "../../content/posts.json";
import documentsJson from "../../content/documents.json";
import venuesJson from "../../content/venues.json";
import clubsJson from "../../content/clubs.json";
import teamsJson from "../../content/teams.json";
import peopleJson from "../../content/people.json";
import nationalTeamsJson from "../../content/national-teams.json";
import competitionsJson from "../../content/competitions.json";
import seasonsJson from "../../content/seasons.json";
import matchesJson from "../../content/matches.json";
import coursesJson from "../../content/courses.json";
import committeesJson from "../../content/committees.json";
import { existsSync } from "node:fs";
import { categoryNames, docTypeNames, leagueKey, noticeTypeNames, positionNames } from "./labels";

// ---------- The collections, as stored ----------

type Of<T extends z.ZodType> = z.infer<T>;
const C = {
  settings: settingsJson as unknown as Of<typeof M.settings>,
  hero: heroJson as unknown as Of<typeof M.heroSlide>[],
  partners: partnersJson as unknown as Of<typeof M.partner>[],
  posts: postsJson as unknown as Of<typeof M.post>[],
  documents: documentsJson as unknown as Of<typeof M.document>[],
  venues: venuesJson as unknown as Of<typeof M.venue>[],
  clubs: clubsJson as unknown as Of<typeof M.club>[],
  teams: teamsJson as unknown as Of<typeof M.team>[],
  people: peopleJson as unknown as Of<typeof M.person>[],
  nationalTeams: nationalTeamsJson as unknown as Of<typeof M.nationalTeam>[],
  competitions: competitionsJson as unknown as Of<typeof M.competition>[],
  seasons: seasonsJson as unknown as Of<typeof M.season>[],
  matches: matchesJson as unknown as Of<typeof M.match>[],
  courses: coursesJson as unknown as Of<typeof M.course>[],
  committees: committeesJson as unknown as Of<typeof M.committee>[],
};
type CMatch = (typeof C.matches)[number];
type CSide = CMatch["home"];
const find = <T extends { id: string | number }>(list: T[], id: string | number, what: string): T => {
  const x = list.find((r) => r.id === id);
  if (!x) throw new Error(`Unknown ${what}: ${id}`);
  return x;
};
const person = (id: string) => find(C.people, id, "person");
const compName = (id: string) => find(C.competitions, id, "competition").name as Text;

// ---------- Files ----------

const base = import.meta.env.BASE_URL.replace(/\/$/, "");
const publicDir = new URL("../../public/", import.meta.url);
const original = new Map<string, string>();
for (const f of [...C.posts.flatMap((p) => p.attachments), ...C.documents.flatMap((d) => d.files)]) if (f.legacy_url) original.set(f.src, f.legacy_url);
/**
 * Where a copied file opens. Copies live in public/media/ (made by `npm run media`), which isn't in git:
 * the public demo, built on GitHub, links to the same file on CTFA's own site instead.
 */
export const fileHref = (src: string) => (existsSync(new URL(src.split("/").map(encodeURIComponent).join("/"), publicDir)) || !original.has(src) ? `${base}/${src}` : original.get(src)!);

// ---------- Shapes the pages use ----------

export type Lang = "zh" | "en";
export type Text = { en: string; zh: string };
export type Score = [number, number] | null;
export interface Club { id: string; competition: string; name: Text; short: Text; city: Text; crest: string | null; code: string }
export interface Match { id: number; competition: string; kickoff: string; home: string; away: string; score: Score; state: string; venue: string | null; video: string | null }
export interface Standing { competition: string; position: number; club: string; played: number; won: number; drawn: number; lost: number; gf: number; ga: number; gd: number; points: number }
export type Block = Of<typeof M.block>;
export interface Attachment { src: string; name: string; kind: string; bytes?: number }
/** A news story or a notice, as its page shows it. */
export interface News {
  id: number; kind: "news" | "notice"; date: string; category: string; type?: string; title: Text; body: { en: string[]; zh: string[] };
  blocks: { zh: Block[]; en: Block[] | null }; attachments: Attachment[]; source: string; image: string | null; width?: number; height?: number;
  /** false until the English is written; the English page then shows the Chinese. */
  translated: boolean;
  /** A short English summary for stories whose full text is Chinese only (Match Center: headlines and summaries in English). */
  summary: string | null;
}
export interface Player { number: number | null; position: string | null; position_name: { en: string | null; zh: string | null }; name: Text; club: string | null; zh_confirmed: boolean }
export interface Team { id: string; name: Text; coach: string; squad_note: Text; squad: Player[] }
export interface NationalMatch { id: string; team: string; kickoff: string; competition: Text; opponent: { name: Text; flag?: string }; side: string; watch: { name: string; url: string }[]; score: Score; state: string; city: Text; note: string | null }
export interface Course { id: number; role: string; level: Text; city: { en: string | null; zh: string | null }; start: string | null; end: string | null; cancelled: boolean; source: string; seats?: number; deadline?: string; fee?: number; venue?: Text; who?: Text }
export interface Notice { id: number; type: string; title: Text; date: string; source: string | null; /** Has its own page on this site (false when withheld). */ page: boolean }
export interface OtherTeam { id: string; group: string; name: Text; coach: Text | null; updates: { id: number; page: boolean; date: string; title: Text; source: string }[]; results: { month: string; competition: Text; opponent: Text; score: [number, number] }[] }
/** Continuing education: short sessions that count toward keeping a license. */
export interface Cpd extends Omit<Course, "level" | "city"> { title: Text; city: Text; hours?: number }
export interface CupMatch { no: number; date: string; time: string; pitch: string; stage: string; group: string | null; home: Text; away: Text }
export interface Division { id: string; name: Text; groups: { name: string; teams: Text[] }[]; matches: CupMatch[] }
export interface Doc { id: string; type: string; title: Text; date: string | null; source: string }

// ---------- Site-wide ----------

const facebook = C.settings.social.find((s) => s.network === "facebook")!.url;
export const site = {
  snapshot: C.settings.snapshot!,
  demo_now: C.settings.demo_now!,
  name: C.settings.name as Text,
  short: C.settings.short,
  contact: { address_zh: C.settings.contact.address.zh, phone: C.settings.contact.phone, email: C.settings.contact.email },
  links: { registration: C.settings.links.registration, tickets: C.settings.links.tickets, facebook },
  social: C.settings.social,
};
export const partners = C.partners.filter((p) => p.active).sort((a, b) => a.order - b.order).map((p) => ({ id: p.id, name: p.name as Text, url: p.url, image: p.logo.src, width: p.logo.width, height: p.logo.height }));
export const heroSlides = C.hero.filter((h) => h.active).sort((a, b) => a.order - b.order);

// ---------- Clubs, leagues and tables ----------

const leagueSeasons = C.seasons.filter((s) => s.current && s.competition in leagueKey);
const leagueOf = (clubId: string) => leagueKey[leagueSeasons.find((s) => s.teams.includes(clubId))!.competition];
export const clubs: Club[] = C.clubs.map((c) => ({ id: c.id, competition: leagueOf(c.id), name: c.name as Text, short: c.short as Text, city: c.city as Text, crest: c.crest?.src ?? null, code: c.code }));
// Leagues with a current season in the data. Second Division, Futsal and Youth League join once CTFA sends their fixtures.
export const competitions = C.competitions.filter((c) => c.kind === "league" && c.id in leagueKey).map((c) => ({ id: leagueKey[c.id], name: c.name as Text, season: leagueSeasons.find((s) => s.competition === c.id)!.name.zh }));
export const matches: Match[] = C.matches
  .filter((m) => m.competition in leagueKey && m.origin === "real")
  .map((m) => ({ id: Number(m.id), competition: leagueKey[m.competition], kickoff: m.kickoff, home: (m.home as { id: string }).id, away: (m.away as { id: string }).id, score: m.score, state: m.state, venue: m.venue ?? null, video: m.video ?? null }));

/** League tables, worked out from the results with each season's rules. Never typed in. */
export const standings: Standing[] = leagueSeasons.flatMap((s) => {
  const key = leagueKey[s.competition];
  const rules = s.rules ?? { win: 3, draw: 1, loss: 0, tiebreak: ["points", "gd", "goals"] };
  const rows = s.teams.map((club) => ({ competition: key, position: 0, club, played: 0, won: 0, drawn: 0, lost: 0, gf: 0, ga: 0, gd: 0, points: 0 }));
  for (const m of matches) {
    if (m.competition !== key || !m.score) continue;
    for (const [id, f, a] of [[m.home, m.score[0], m.score[1]], [m.away, m.score[1], m.score[0]]] as const) {
      const r = rows.find((x) => x.club === id)!;
      r.played++; r.gf += f; r.ga += a;
      if (f > a) r.won++; else if (f === a) r.drawn++; else r.lost++;
    }
  }
  for (const r of rows) {
    r.gd = r.gf - r.ga;
    r.points = r.won * rules.win + r.drawn * rules.draw + r.lost * rules.loss - s.deductions.filter((d) => d.team === r.club).reduce((n, d) => n + d.points, 0);
  }
  // Head-to-head compares two teams at a time, on the matches between just those two, as CTFA's current league software does.
  // This reproduces CTFA's published tables exactly; confirm against the league regulations (MOCKUP-GAPS.md).
  const h2h = (a: string, b: string) => {
    const r = { [a]: { points: 0, gd: 0 }, [b]: { points: 0, gd: 0 } };
    for (const m of matches) {
      if (m.competition !== key || !m.score || !((m.home === a && m.away === b) || (m.home === b && m.away === a))) continue;
      const [h, w] = [m.home, m.away], [x, y] = m.score;
      r[h].gd += x - y; r[w].gd += y - x;
      if (x > y) r[h].points += 3; else if (x < y) r[w].points += 3; else { r[h].points++; r[w].points++; }
    }
    return r;
  };
  const by: Record<string, (r: Standing, o: Standing) => number> = {
    points: (r) => r.points, gd: (r) => r.gd, goals: (r) => r.gf,
    "head-to-head-points": (r, o) => h2h(r.club, o.club)[r.club].points, "head-to-head-gd": (r, o) => h2h(r.club, o.club)[r.club].gd,
  };
  const keys = rules.tiebreak.filter((t) => t in by);
  rows.sort((a, b) => keys.reduce((d, k) => d || by[k](b, a) - by[k](a, b), 0));
  rows.forEach((r, i) => (r.position = i + 1));
  return rows;
});
export const club = (id: string): Club => find(clubs, id, "club");
export const venue = (id: string | null) => (id ? (C.venues.find((v) => v.id === id)?.name as Text | undefined) : undefined);

// ---------- News and notices ----------

const texts = (blocks: Block[] | null) => (blocks ?? []).flatMap((b) => (b.type === "p" ? [b.text.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")] : []));
/** English falls back to Chinese until it's translated. */
const both = (t: { zh: string; en: string | null }): Text => ({ zh: t.zh, en: t.en ?? t.zh });
const view = (p: (typeof C.posts)[number]): News => ({
  id: p.id, kind: p.kind, date: p.date, category: p.category ?? "", type: p.notice_type, title: both(p.title), translated: p.title.en !== null, summary: p.summary?.en ?? null,
  body: { zh: texts(p.body.zh), en: p.body.en ? texts(p.body.en) : texts(p.body.zh) }, blocks: { zh: p.body.zh, en: p.body.en },
  attachments: p.attachments.map((f) => ({ src: f.src, name: f.name, kind: f.kind, ...(f.bytes ? { bytes: f.bytes } : {}) })), source: p.legacy?.url ?? "",
  // A held photo (rights not yet cleared) is never shown.
  image: p.image && !p.image.held ? p.image.src : null, ...(p.image?.width && !p.image.held ? { width: p.image.width, height: p.image.height } : {}),
});
export const news: News[] = C.posts.filter((p) => p.kind === "news" && !p.withheld).map(view);
/** Every post with a page of its own: stories and notices. Withheld posts (they name people) have none. */
export const postPages: News[] = C.posts.filter((p) => !p.withheld).map(view);
export const notices: Notice[] = C.posts.filter((p) => p.kind === "notice").map((p) => ({ id: p.id, type: p.notice_type!, title: both(p.title), date: p.date, source: p.legacy?.url ?? null, page: !p.withheld }));
export const noticeTypes = noticeTypeNames.filter((t) => notices.some((n) => n.type === t.id));
/** Which match a story is about. */
export const reportOf: Record<number, string> = Object.fromEntries(C.posts.filter((p) => p.match).map((p) => [p.id, p.match!]));
export const categories = categoryNames.filter((c) => news.some((n) => n.category === c.id));
const postsFor = (tag: "teams" | "competitions", id: string) => C.posts.filter((p) => p.tags[tag].includes(id));

// ---------- National teams ----------

const name = (id: string) => person(id).name as { zh: string; en: string | null };
export const teams: Team[] = C.nationalTeams.filter((t) => t.group === "senior").sort((a, b) => a.order - b.order).map((t) => ({
  id: t.id, name: t.name as Text, coach: t.coach ? (name(t.coach).en ?? name(t.coach).zh) : "", squad_note: t.squad!.name as Text,
  squad: t.squad!.players.map((pl) => {
    const p = person(pl.person), pos = p.player?.position ?? null;
    return { number: pl.number, position: pos, position_name: pos ? positionNames[pos] : { en: null, zh: null }, name: p.name as Text, club: p.player?.club ?? null, zh_confirmed: p.name_confirmed };
  }),
}));
const nationalSide = (m: CMatch) => [m.home, m.away].find((s) => s.kind === "national") as { kind: "national"; id: string } | undefined;
const sideTeam = (s: CSide) => (s.kind === "team" ? find(C.teams, s.id, "team") : undefined);
export const nationalMatches: NationalMatch[] = C.matches.filter((m) => m.date_precision === "time" && teams.some((t) => t.id === nationalSide(m)?.id)).map((m) => {
  const home = m.home.kind === "national", opp = sideTeam(home ? m.away : m.home)!;
  return {
    id: m.id, team: nationalSide(m)!.id, kickoff: m.kickoff, competition: compName(m.competition), opponent: { name: opp.name as Text, ...(opp.flag ? { flag: opp.flag } : {}) },
    side: home ? "home" : "away", watch: m.watch.map((w) => ({ name: w.label.en ?? w.label.zh, url: w.url })), score: m.score && (home ? m.score : [m.score[1], m.score[0]]),
    state: m.state, city: m.city as Text, note: m.after_extra_time ? "aet" : null,
  };
});
export const otherTeams: OtherTeam[] = C.nationalTeams.filter((t) => t.group !== "senior").sort((a, b) => a.order - b.order).map((t) => ({
  id: t.id, group: t.group === "futsal" ? "futsal" : `${t.gender}-youth`, name: t.name as Text, coach: t.coach ? (person(t.coach).name as Text) : null,
  updates: postsFor("teams", t.id).map((p) => ({ id: p.id, page: !p.withheld, date: p.date, title: both(p.title), source: p.legacy?.url ?? "" })),
  results: C.matches.filter((m) => m.date_precision === "month" && nationalSide(m)?.id === t.id).map((m) => ({ month: m.kickoff.slice(0, 7), competition: compName(m.competition), opponent: sideTeam(m.away)!.name as Text, score: m.score! })),
}));

// ---------- Coaches and referees ----------

const courseBase = (c: (typeof C.courses)[number]) => ({
  id: c.id, role: c.role, start: c.start ?? null, end: c.end ?? null, cancelled: c.cancelled, source: c.legacy?.url ?? "",
  ...(c.seats !== undefined && { seats: c.seats }), ...(c.deadline && { deadline: c.deadline }), ...(c.fee !== undefined && { fee: c.fee }),
  ...(c.venue && { venue: c.venue as Text }), ...(c.who && { who: c.who as Text }),
});
const licence = (c: (typeof C.courses)[number]): Course => ({ ...courseBase(c), level: c.level as Text, city: c.city ?? { en: null, zh: null } });
export const courses: Course[] = C.courses.filter((c) => c.kind === "licence" && c.origin === "real").map(licence);
/** Invented courses, shown only on the course page with a "sample" label. */
export const sampleCourses: Course[] = C.courses.filter((c) => c.kind === "licence" && c.origin === "sample").map(licence);
export const cpd: Cpd[] = C.courses.filter((c) => c.kind === "cpd").map((c) => ({ ...courseBase(c), title: c.title as Text, city: c.city as Text, ...(c.hours !== undefined && { hours: c.hours }) }));
const refs = C.people.filter((p) => p.referee);
/** FIFA's 2026 list of referees from Taiwan. */
export const referees = {
  source: refs[0]?.legacy?.sources?.[0] ?? "",
  groups: [...new Set(refs.map((p) => p.referee!.grade.zh))].map((g) => ({ name: refs.find((p) => p.referee!.grade.zh === g)!.referee!.grade as Text, people: refs.filter((p) => p.referee!.grade.zh === g).map((p) => p.name as Text) })),
};

// ---------- Cups ----------

const CUP = "schoolchildrens-cup";
const cupSeason = C.seasons.find((s) => s.competition === CUP && s.current)!;
const sideName = (s: CSide) => (s.kind === "placeholder" ? s.label : find(C.teams, s.id, "team").name) as Text;
export const tournament = {
  name: cupSeason.name as Text,
  source: cupSeason.legacy?.url ?? "",
  divisions: cupSeason.divisions.map((d): Division => ({
    id: d.id, name: d.name as Text,
    groups: d.groups.map((g) => ({ name: g.id, teams: g.teams.map((t) => find(C.teams, t, "team").name as Text) })),
    matches: C.matches.filter((m) => m.season === cupSeason.id && m.division === d.id).map((m) => ({ no: m.number!, date: m.kickoff.slice(0, 10), time: m.kickoff.slice(11, 16), pitch: m.pitch!, stage: m.stage!, group: m.group ?? null, home: sideName(m.home), away: sideName(m.away) })),
  })),
  venues: cupSeason.venues.map((v) => { const x = find(C.venues, v, "venue"); return { name: x.name as Text, address: x.address?.zh ?? "" }; }),
  updates: postsFor("competitions", CUP).map((p) => ({ id: p.id, page: !p.withheld, type: p.notice_type!, title: both(p.title), date: p.date, source: p.legacy?.url ?? "" })),
  days: cupSeason.days,
};
export const cups = C.competitions.filter((c) => c.kind === "cup").map((c) => ({ name: c.name as Text, age: c.age!, source: c.legacy?.url ?? "" }));

// ---------- About ----------

export const safety = C.documents.filter((d) => d.type.startsWith("safety-")).map((d) => ({ id: Number(d.id), kind: d.type.replace("safety-", ""), title: d.title as Text, date: d.date!, source: d.legacy?.url ?? "" }));
const leaderList = C.people.filter((p) => p.roles.some((r) => r.role === "leader"));
export const leaders = [...new Set(leaderList.map((p) => p.roles[0].title!.zh))].map((zh) => ({ role: leaderList.find((p) => p.roles[0].title!.zh === zh)!.roles[0].title as Text, names: leaderList.filter((p) => p.roles[0].title!.zh === zh).map((p) => p.name.zh) }));
export const committees = C.committees.filter((c) => c.kind === "local").map((c) => ({ id: c.id, city: c.city as Text, name: c.name as Text }));
/** Documents open their file on this site once it's copied, and the old site's page until then. */
export const documents: Doc[] = C.documents.filter((d) => !d.type.startsWith("safety-")).map((d) => ({ id: d.id, type: d.type, title: both(d.title), date: d.date, source: d.files[0] ? fileHref(d.files[0].src) : (d.legacy?.url ?? "") }));
export const docTypes = docTypeNames;

// ---------- Dates, money ----------

/** NT$ with US$ beside it, at about NT$31 to US$1. */
export const money = (nt: number) => `NT$${nt.toLocaleString("en-US")} (~US$${Math.round(nt / 31)})`;
/** The demo runs on a fixed date so countdowns never go stale. */
export const now = new Date(site.demo_now);
/** Today in Taiwan, on the demo's fixed date. */
export const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Taipei" }).format(now);
export type CourseState = "open" | "closed" | "running" | "finished" | "cancelled";
export const courseState = (c: Pick<Course, "cancelled" | "start" | "end" | "deadline">): CourseState => (c.cancelled ? "cancelled" : c.end! < today() ? "finished" : c.start! <= today() ? "running" : c.deadline && c.deadline < today() ? "closed" : "open");

// ---------- Fixtures: every match in one shape ----------

/** National and league matches in one shape, so one card can show both. */
export interface Fixture { id: string; homeId?: string; awayId?: string; group: "nat" | "men" | "mulan"; comp: Text; kickoff: string; home: Side; away: Side; score: Score; place?: Text; /** The full match on CTFA TV. */ video?: string; /** Where to watch it live. */ watch: { name: string; url: string }[] }
/** CTFA's own YouTube channel. It shows the Mulan League live. Premier League live broadcasts are paused, see "paused". */
export const ctfaTv = { name: "CTFA TV", url: C.settings.links.tv };
export const paused = "https://www.ctfa.com.tw/index.php?option=com_content&view=article&id=8560&Itemid=7746";
export interface Side { name: Text; crest?: string | null; code: string }
export const TPE: Side = { name: { en: "Chinese Taipei", zh: "中華台北" }, code: "TPE" };
export const CODES: Record<string, string> = Object.fromEntries(C.teams.filter((t) => t.code).map((t) => [t.name.en!, t.code!]));
export const clubSide = (id: string): Side => { const c = club(id); return { name: c.short, crest: c.crest, code: c.code }; };
export const fixtures: Fixture[] = [
  ...nationalMatches.map((m): Fixture => {
    const opp: Side = { name: m.opponent.name, code: CODES[m.opponent.name.en] ?? "???" };
    const home = m.side === "home";
    return { id: m.id, group: "nat", homeId: home ? m.team : undefined, awayId: home ? undefined : m.team, comp: m.competition, kickoff: m.kickoff, home: home ? TPE : opp, away: home ? opp : TPE, score: m.score && !home ? [m.score[1], m.score[0]] : m.score, place: m.city, watch: m.score ? [] : m.watch };
  }),
  ...matches.map((m): Fixture => ({ id: String(m.id), group: m.competition as "men" | "mulan", homeId: m.home, awayId: m.away, comp: competitions.find((c) => c.id === m.competition)!.name, kickoff: m.kickoff, home: clubSide(m.home), away: clubSide(m.away), score: m.score, place: venue(m.venue), video: m.video ? `https://www.youtube.com/watch?v=${m.video}` : undefined, watch: m.competition === "mulan" && !m.score && !m.video ? [ctfaTv] : [] })),
].sort((a, b) => +new Date(a.kickoff) - +new Date(b.kickoff));

/** All matches for the senior "women" or "men" team. */
export const teamFixtures = (team: string) => fixtures.filter((f) => f.group === "nat" && f.id.startsWith(`${team}-2`));
export type State = "done" | "soon" | "pending";
/** "pending" means the match date has passed but CTFA's site had no score yet. */
export const state = (f: Fixture): State => (f.score ? "done" : new Date(f.kickoff) > now ? "soon" : "pending");

// ---------- The sample match (invented) ----------

export const sampleMatch = C.matches.find((m) => m.id === "sample")!;
