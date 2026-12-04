// Copies the clean data and the photos it names out of the private folders and into the site.
// Run `npm run data` after changing anything in ../mockup-data.
import { readFile, writeFile, readdir, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import sharp from "sharp";

const from = new URL("../../mockup-data/", import.meta.url);
const raw = new URL("../../scraped-data/images/", import.meta.url);
const data = new URL("../src/data/", import.meta.url);
const pub = new URL("../public/", import.meta.url);
const json = async (n) => JSON.parse(await readFile(new URL(n, from), "utf8"));

for (const dir of ["photos/", "crests/"]) await mkdir(new URL(dir, pub), { recursive: true });

// Photos marked ©AINAGOC (Asian Games organisers). Kept off the site until CTFA confirms they may be used.
const HOLD = [8479, 8491];
// Photos CTFA saved sideways: degrees to turn them.
const TURN = {};
const news = await json("news.json");
for (const n of news) {
  if (HOLD.includes(n.id)) n.image = null;
  if (!n.image) continue;
  const out = `photos/${n.id}.webp`;
  const img = sharp(decodeURIComponent(new URL(n.image, raw).pathname));
  const meta = await img.metadata(), turned = (meta.orientation ?? 1) > 4 || n.id in TURN; // phone photos can be stored sideways
  const [width, height] = turned ? [meta.height, meta.width] : [meta.width, meta.height];
  await (n.id in TURN ? img.rotate(TURN[n.id]) : img.rotate()).resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 84 }).toFile(decodeURIComponent(new URL(out, pub).pathname));
  Object.assign(n, { image: out, width, height });
}

const clubs = await json("clubs.json");
for (const c of clubs) {
  const src = c.crest && new URL(encodeURI(c.crest), raw);
  if (!src || !existsSync(src)) { c.crest = null; continue; }
  const out = `crests/${c.id}.webp`;
  await sharp(decodeURIComponent(src.pathname)).resize(240, 240, { fit: "inside", withoutEnlargement: true }).webp({ quality: 90 }).toFile(decodeURIComponent(new URL(out, pub).pathname));
  c.crest = out;
}

// CTFA's logo file is white on solid blue. Turn the blue transparent so it sits on any dark colour.
const logo = sharp(decodeURIComponent(new URL("ctfa-logo.png", raw).pathname)).ensureAlpha();
const { data: px, info } = await logo.raw().toBuffer({ resolveWithObject: true });
for (let i = 0; i < px.length; i += 4) { px[i + 3] = Math.round((px[i] * px[i + 3]) / 255); px[i] = px[i + 1] = px[i + 2] = 255; }
await sharp(px, { raw: info }).png().toFile(decodeURIComponent(new URL("ctfa-logo.png", pub).pathname));

await writeFile(new URL("news.json", data), JSON.stringify(news, null, 1));
await writeFile(new URL("clubs.json", data), JSON.stringify(clubs, null, 1));
for (const f of await readdir(from)) if (f.endsWith(".json") && !["news.json", "clubs.json"].includes(f)) await writeFile(new URL(f, data), await readFile(new URL(f, from)));
// Nothing is ever deleted here. Photos the data no longer uses are listed so a person can remove them before publishing.
const used = new Set(news.map((n) => n.image));
const extra = (await readdir(new URL("photos/", pub))).map((f) => `photos/${f}`).filter((f) => !used.has(f));
if (extra.length) console.log(`Not used any more, remove by hand from mockup/public: ${extra.join(", ")}`);
console.log(`Photos: ${news.filter((n) => n.image).length}/${news.length}. Crests: ${clubs.filter((c) => c.crest).length}/${clubs.length}.`);
