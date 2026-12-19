import type { APIRoute } from "astro";
import { clubs, committees, competitions, cpd, courses, documents, fixtures, news, notices, otherTeams, teams, type Lang } from "../lib/data";
import { date, day, href } from "../lib/i18n";
import { places } from "../lib/pages";
import { space } from "../lib/spacing";
/** The search index, one file per language. Each entry: [kind, title, small print, address, words to match]. */
export const getStaticPaths = () => (["zh", "en"] as Lang[]).map((lang) => ({ params: { lang } }));
export const GET: APIRoute = ({ params }) => {
  const l = params.lang as Lang, zh = l === "zh", out: [string, string, string, string, string][] = [];
  const add = (kind: string, t: { en: string | null; zh: string | null }, sub: string, to: string, more = "") => out.push([kind, t[l] ?? t.zh ?? "", sub, to, `${t.en ?? ""} ${t.zh ?? ""} ${more}`.toLowerCase()]);
  places.forEach((p) => add("page", p, "", href(l, p.path), p.words));
  [...teams, ...otherTeams].forEach((t) => add("team", t.name, zh ? "國家代表隊" : "National team", href(l, `teams/${t.id}`)));
  clubs.forEach((c) => add("team", c.name, competitions.find((x) => x.id === c.competition)!.name[l], href(l, `matches/?team=${c.id}`), `${c.city.en} ${c.city.zh}`));
  teams.forEach((t) => t.squad.forEach((p) => add("player", p.name, t.name[l], href(l, `teams/${t.id}/#squad`))));
  news.forEach((n) => add("news", n.title, date(l, n.date), href(l, `news/${n.id}`)));
  fixtures.forEach((f) => add("match", { en: `${f.home.name.en} ${f.score ? f.score.join("–") : "v"} ${f.away.name.en}`, zh: `${f.home.name.zh} ${f.score ? f.score.join("–") : "對"} ${f.away.name.zh}` }, `${day(l, f.kickoff)}${zh ? "，" : ", "}${f.comp[l]}`, href(l, `matches/${f.id}`), `${f.comp.en} ${f.comp.zh}`));
  courses.forEach((c) => add("course", { en: `${c.role === "referee" ? "Referee" : "Coach"}, ${c.level.en}`, zh: `${c.level.zh}${c.role === "referee" ? "裁判" : "教練"}講習` }, c.city[l] ?? "", href(l, "learn"), `${c.city.en} ${c.city.zh}`));
  cpd.forEach((c) => add("course", c.title, c.city[l], href(l, "learn/?kind=cpd"), `${c.city.en} ${c.city.zh}`));
  documents.forEach((d) => add("doc", d.title, d.date ? date(l, d.date) : "", d.source));
  notices.forEach((n) => add("notice", n.title, date(l, n.date), n.page ? href(l, `news/${n.id}`) : href(l, `news/?view=notices&type=${n.type}`)));
  committees.forEach((c) => add("local", c.name, c.city[l], href(l, `play/?county=${c.id}#finder`), `${c.city.en} ${c.city.zh}`));
  if (zh) out.forEach((r) => { r[1] = space(r[1]); r[2] = space(r[2]); });
  return new Response(JSON.stringify(out), { headers: { "Content-Type": "application/json; charset=utf-8" } });
};
