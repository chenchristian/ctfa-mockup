import clubsJson from "../data/clubs.json";
import venuesJson from "../data/venues.json";
import matchesJson from "../data/matches.json";
import standingsJson from "../data/standings.json";
import competitionsJson from "../data/competitions.json";
import newsJson from "../data/news.json";
import noticesJson from "../data/notices.json";
import noticeTypesJson from "../data/notice-types.json";
import categoriesJson from "../data/news-categories.json";
import teamsJson from "../data/national-teams.json";
import nationalJson from "../data/national-matches.json";
import coursesJson from "../data/courses.json";
import cpdJson from "../data/cpd.json";
import refereesJson from "../data/referees.json";
import committeesJson from "../data/committees.json";
import othersJson from "../data/other-teams.json";
import tournamentJson from "../data/tournament.json";
import cupsJson from "../data/cups.json";
import safetyJson from "../data/safety.json";
import leadersJson from "../data/leaders.json";
import documentsJson from "../data/documents.json";
import docTypesJson from "../data/document-types.json";
import siteJson from "../data/site.json";

export type Lang = "zh" | "en";
export type Text = { en: string; zh: string };
export type Score = [number, number] | null;
export interface Club { id: string; competition: string; name: Text; short: Text; city: Text; crest: string | null }
export interface Match { id: number; competition: string; kickoff: string; home: string; away: string; score: Score; state: string; venue: string | null; video: string | null }
export interface Standing { competition: string; position: number; club: string; played: number; won: number; drawn: number; lost: number; gd: number; points: number }
export interface News { id: number; date: string; category: string; title: Text; body: { en: string[]; zh: string[] }; source: string; image: string | null; width?: number; height?: number }
export interface Player { number: number | null; position: string | null; position_name: { en: string | null; zh: string | null }; name: Text; club: string | null }
export interface Team { id: string; name: Text; coach: string; squad_note: Text; squad: Player[] }
export interface NationalMatch { id: string; team: string; kickoff: string; competition: Text; opponent: { name: Text }; side: string; watch: { name: string; url: string }[]; score: Score; state: string; city: Text }
export interface Course { id: number; role: string; level: Text; city: { en: string | null; zh: string | null }; start: string | null; end: string | null; cancelled: boolean; source: string; seats?: number; deadline?: string; fee?: number; venue?: Text; who?: Text }

export const site = siteJson;
export const clubs = clubsJson as Club[];
export const matches = matchesJson as Match[];
export const standings = standingsJson as Standing[];
export const competitions = competitionsJson as { id: string; name: Text; season: string }[];
export const news = newsJson as unknown as News[];
export interface Notice { id: number; type: string; title: Text; date: string; source: string | null }
export const notices = noticesJson as Notice[];
export const noticeTypes = noticeTypesJson as { id: string; name: Text }[];
/** Which match a story is about. */
export const reportOf: Record<number, string> = { 8491: "women-2026-09-21", 8479: "women-2026-09-17", 8471: "women-2026-09-14", 8426: "women-2026-11-28", 8200: "men-2026-03-31", 8192: "men-2026-03-31", 8185: "women-2026-03-19", 8169: "women-2026-03-14", 8164: "women-2026-03-10", 8159: "women-2026-03-07", 8156: "women-2026-03-04" };
export const categories = (categoriesJson as { id: string; name: Text }[]).filter((c) => news.some((n) => n.category === c.id));
export const teams = teamsJson as Team[];
export const nationalMatches = nationalJson as unknown as NationalMatch[];
export interface OtherTeam { id: string; group: string; name: Text; coach: Text | null; updates: { date: string; title: Text }[]; results: { month: string; competition: Text; opponent: Text; score: [number, number] }[] }
export const otherTeams = othersJson as unknown as OtherTeam[];
export const courses = coursesJson as Course[];
/** Continuing education: short sessions that count towards keeping a licence. */
export interface Cpd extends Omit<Course, "level" | "city"> { title: Text; city: Text; hours?: number }
export const cpd = cpdJson as Cpd[];
/** FIFA's 2026 list of referees from Taiwan. */
export const referees = refereesJson as { source: string; groups: { name: Text; people: Text[] }[] };
export const committees = committeesJson as { id: string; city: Text; name: Text }[];
export interface CupMatch { no: number; date: string; time: string; pitch: string; stage: string; group: string | null; home: Text; away: Text }
export interface Division { id: string; name: Text; groups: { name: string; teams: Text[] }[]; matches: CupMatch[] }
export const tournament = tournamentJson as unknown as { name: Text; source: string; divisions: Division[]; venues: { name: Text; address: string }[]; updates: { id: number; title: Text; date: string; source: string }[]; days: string[] };
export const cups = cupsJson as { name: Text; age: string; source: string }[];
export const safety = safetyJson as { id: number; kind: string; title: Text; date: string; source: string }[];
export const leaders = leadersJson as { role: Text; names: string[] }[];
export interface Doc { id: string; type: string; title: Text; date: string | null; source: string }
export const documents = documentsJson as Doc[];
export const docTypes = docTypesJson as { id: string; name: Text }[];
/** NT$ with US$ beside it, at about NT$31 to US$1. */
export const money = (nt: number) => `NT$${nt.toLocaleString("en-US")} (~US$${Math.round(nt / 31)})`;
/** Today in Taiwan, on the demo's fixed date. */
export const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Taipei" }).format(now);
export type CourseState = "open" | "closed" | "running" | "finished" | "cancelled";
export const courseState = (c: Pick<Course, "cancelled" | "start" | "end" | "deadline">): CourseState => (c.cancelled ? "cancelled" : c.end! < today() ? "finished" : c.start! <= today() ? "running" : c.deadline && c.deadline < today() ? "closed" : "open");
export const club = (id: string): Club => {
  const c = clubs.find((x) => x.id === id);
  if (!c) throw new Error(`Unknown club: ${id}`);
  return c;
};
export const venue = (id: string | null) => (venuesJson as { id: string; name: Text }[]).find((v) => v.id === id)?.name;

/** The demo runs on a fixed date so countdowns never go stale. */
export const now = new Date(site.demo_now);

/** National and league matches in one shape, so one card can show both. */
export interface Fixture { id: string; homeId?: string; awayId?: string; group: "nat" | "men" | "mulan"; comp: Text; kickoff: string; home: Side; away: Side; score: Score; place?: Text; /** The full match on CTFA TV. */ video?: string; /** Where to watch it live. */ watch: { name: string; url: string }[] }
/** CTFA's own YouTube channel. It shows the Mulan League live. Premier League live broadcasts are paused, see "paused". */
export const ctfaTv = { name: "CTFA TV", url: "https://www.youtube.com/@CTFATV/streams" };
export const paused = "https://www.ctfa.com.tw/index.php?option=com_content&view=article&id=8560&Itemid=7746";
export interface Side { name: Text; crest?: string | null; code: string }
export const TPE: Side = { name: { en: "Chinese Taipei", zh: "中華台北" }, code: "TPE" };
export const CODES: Record<string, string> = { "Sri Lanka": "SRI", Vietnam: "VIE", Kyrgyzstan: "KGZ", Japan: "JPN", India: "IND", China: "CHN", "North Korea": "PRK", Thailand: "THA", "South Africa": "RSA", "Papua New Guinea": "PNG", Ecuador: "ECU", "South Korea": "KOR", "Northern Mariana Islands": "NMI", Macau: "MAC", Bhutan: "BHU", Singapore: "SGP", Cambodia: "CAM", Laos: "LAO", Uzbekistan: "UZB", Iran: "IRN", Australia: "AUS" };
/** Letters shown until a club's real crest is available. */
const CLUB_CODES: Record<string, string> = { Attackers: "ATK", "Hang Yuan": "HYU", "AC Taipei": "ACT", "Tainan TSG": "TSG", "Leopard Cat": "LEO", Futuro: "FUT", Taipower: "TPC", Rock: "ROC", "Blue Whale": "BWH", Sakura: "SAK", Bravo: "BRV", Hualien: "HUA", Valkyrie: "VAL" };
export const clubSide = (id: string): Side => { const c = club(id); return { name: c.short, crest: c.crest, code: CLUB_CODES[c.short.en] ?? c.short.en.slice(0, 3).toUpperCase() }; };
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
