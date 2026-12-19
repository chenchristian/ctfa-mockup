/**
 * Checks every record in content/ against the content model, and every link between records
 * (a match's clubs, a post's team, a squad's players). Also refreshes src/content-model/examples/.
 * Run: npm run check:content
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { collections } from "../src/content-model/schema.ts";

const root = new URL("../content/", import.meta.url);
const load = (file: string) => JSON.parse(readFileSync(new URL(file, root), "utf8"));
const problems: string[] = [];
const data: Record<string, any> = {};

for (const [name, c] of Object.entries(collections)) {
  const raw = load(c.file);
  const list = "single" in c ? [raw] : raw;
  data[name] = raw;
  const seen = new Set();
  list.forEach((rec: any, i: number) => {
    const r = c.schema.safeParse(rec);
    const where = `${c.file} ${rec?.id ?? `#${i}`}`;
    if (!r.success) for (const x of r.error.issues) problems.push(`${where}: ${x.path.join(".")}: ${x.message}`);
    if (!("single" in c) && name !== "glossary") {
      if (seen.has(rec.id)) problems.push(`${where}: id used twice`);
      seen.add(rec.id);
    }
  });
}

const ids = (name: string) => new Set((data[name] as any[]).map((r) => r.id));
const has = { clubs: ids("clubs"), teams: ids("teams"), national: ids("nationalTeams"), people: ids("people"), venues: ids("venues"), competitions: ids("competitions"), seasons: ids("seasons"), posts: ids("posts"), matches: ids("matches") };
const need = (ok: boolean, msg: string) => ok || problems.push(msg);
const sideOk = (s: any) => s.kind === "placeholder" || (s.kind === "club" ? has.clubs : s.kind === "national" ? has.national : has.teams).has(s.id);

for (const m of data.matches) {
  need(has.competitions.has(m.competition), `match ${m.id}: unknown competition ${m.competition}`);
  if (m.season) need(has.seasons.has(m.season), `match ${m.id}: unknown season ${m.season}`);
  if (m.venue) need(has.venues.has(m.venue), `match ${m.id}: unknown venue ${m.venue}`);
  need(sideOk(m.home) && sideOk(m.away), `match ${m.id}: unknown team`);
  if (m.story) need(has.posts.has(m.story), `match ${m.id}: unknown story ${m.story}`);
  need((m.state === "finished" || m.state === "awarded") === (m.score !== null), `match ${m.id}: state ${m.state} but score ${JSON.stringify(m.score)}`);
}
for (const s of data.seasons) {
  need(has.competitions.has(s.competition), `season ${s.id}: unknown competition`);
  for (const t of s.teams) need(has.clubs.has(t) || has.teams.has(t), `season ${s.id}: unknown team ${t}`);
  for (const v of s.venues) need(has.venues.has(v), `season ${s.id}: unknown venue ${v}`);
}
for (const p of data.posts) {
  if (p.match) need(has.matches.has(p.match), `post ${p.id}: unknown match ${p.match}`);
  for (const t of p.tags.teams) need(has.national.has(t), `post ${p.id}: unknown team ${t}`);
  for (const c of p.tags.competitions) need(has.competitions.has(c), `post ${p.id}: unknown competition ${c}`);
  need(p.kind === "news" ? !!p.category : !!p.notice_type, `post ${p.id}: news needs a category, notices a notice_type`);
}
for (const t of data.nationalTeams) {
  if (t.coach) need(has.people.has(t.coach), `team ${t.id}: unknown coach ${t.coach}`);
  for (const pl of t.squad?.players ?? []) need(has.people.has(pl.person), `team ${t.id}: unknown player ${pl.person}`);
}
for (const h of data.heroSlides) if (h.story) need(has.posts.has(h.story), `hero ${h.id}: unknown story ${h.story}`);

// Launch rules, reported but not failing the mockup.
const sample = Object.entries(data).flatMap(([n, v]) => (Array.isArray(v) ? v : []).filter((r: any) => r.origin === "sample").map((r: any) => `${n}/${r.id}`));
const noFiles = data.documents.filter((d: any) => d.files.length === 0).length;

const out = new URL("../src/content-model/examples/", import.meta.url);
mkdirSync(out, { recursive: true });
for (const [name, v] of Object.entries(data)) {
  const pick = Array.isArray(v) ? (name === "matches" ? [v[0], v.find((m: any) => m.report), v.find((m: any) => m.home.kind === "placeholder")] : v.slice(0, 1)) : v;
  writeFileSync(new URL(`${name}.json`, out), JSON.stringify(pick, null, 2) + "\n");
}

if (problems.length) {
  console.error(problems.slice(0, 50).join("\n") + (problems.length > 50 ? `\n… and ${problems.length - 50} more` : ""));
  console.error(`\n✗ ${problems.length} problem(s)`);
  process.exit(1);
}
const count = Object.values(data).reduce((n: number, v: any) => n + (Array.isArray(v) ? v.length : 1), 0);
console.log(`✓ ${count} records in ${Object.keys(collections).length} collections match the model, and every link between them resolves.`);
console.log(`  Before launch: ${sample.length} sample record(s) to replace (${sample.join(", ")}); ${noFiles} document(s) still without their files.`);
