import type { APIRoute } from "astro";
import { fixtures, state, type Fixture, type Lang } from "../../lib/data";
/** A small calendar file for every upcoming match, in each language. */
export const getStaticPaths = () => fixtures.filter((f) => state(f) === "soon").flatMap((f) => (["zh", "en"] as Lang[]).map((lang) => ({ params: { file: `${f.id}-${lang}` }, props: { f, lang } })));
const stamp = (d: Date) => d.toISOString().replace(/[-:]|\.\d+/g, "");
const esc = (s: string) => s.replace(/([,;\\])/g, "\\$1");
export const GET: APIRoute = ({ props }) => {
  const { f, lang } = props as { f: Fixture; lang: Lang }, start = new Date(f.kickoff);
  const name = lang === "zh" ? `${f.home.name.zh} 對 ${f.away.name.zh}` : `${f.home.name.en} v ${f.away.name.en}`;
  return new Response(["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//CTFA concept demo//EN", "BEGIN:VEVENT", `UID:${f.id}@ctfa-concept-demo`, `DTSTAMP:${stamp(start)}`, `DTSTART:${stamp(start)}`, `DTEND:${stamp(new Date(+start + 2 * 36e5))}`, `SUMMARY:${esc(name)}`, `LOCATION:${esc(f.place?.[lang] ?? "")}`, `DESCRIPTION:${esc(f.comp[lang])}`, "END:VEVENT", "END:VCALENDAR", ""].join("\r\n"), { headers: { "Content-Type": "text/calendar; charset=utf-8" } });
};
