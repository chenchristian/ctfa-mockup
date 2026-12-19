// Makes the web copies of every photo and file the content names, from the private copy of the old site (../scraped-data).
// Photos become WebP, at most 1600 px wide; their size is written back into content so pages can reserve the space.
// Files are copied as they are. Output goes to public/media/ (not kept in git: rebuild it with `npm run media`).
import { readFile, writeFile, mkdir, copyFile, access } from "node:fs/promises";
import { dirname } from "node:path";
import sharp from "sharp";

const content = new URL("../content/", import.meta.url);
const scraped = new URL("../../scraped-data/", import.meta.url);
const pub = new URL("../public/", import.meta.url);
const exists = (u) => access(u).then(() => true, () => false);
const path = (u) => decodeURIComponent(u.pathname);
let photos = 0, files = 0, missing = [];

async function photo(img) {
  if (!img?.source || img.held) return;
  const from = new URL(img.source.split("/").map(encodeURIComponent).join("/"), scraped), to = new URL(img.src, pub);
  if (!(await exists(from))) return missing.push(img.source);
  if (!(await exists(to)) || !img.width) {
    await mkdir(dirname(path(to)), { recursive: true });
    const info = await sharp(path(from)).rotate().resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 82 }).toFile(path(to));
    Object.assign(img, { width: info.width, height: info.height });
  }
  photos++;
}
async function file(f) {
  if (!f?.source) return;
  const from = new URL(f.source.split("/").map(encodeURIComponent).join("/"), scraped), to = new URL(f.src.split("/").map(encodeURIComponent).join("/"), pub);
  if (!(await exists(from))) return missing.push(f.source);
  if (!(await exists(to))) { await mkdir(dirname(path(to)), { recursive: true }); await copyFile(path(from), path(to)); }
  files++;
}
async function blocks(list) {
  for (const b of list ?? []) { if (b.type === "image") await photo(b.image); if (b.type === "file") await file(b.file); }
}

for (const name of ["posts.json", "documents.json"]) {
  const u = new URL(name, content), data = JSON.parse(await readFile(u, "utf8"));
  for (const r of data) {
    await photo(r.image);
    for (const g of r.gallery ?? []) await photo(g);
    for (const f of [...(r.attachments ?? []), ...(r.files ?? [])]) await file(f);
    await blocks(r.body?.zh); await blocks(r.body?.en);
  }
  await writeFile(u, JSON.stringify(data, null, 1) + "\n");
}
console.log(`media: ${photos} photos, ${files} files ready in public/media/` + (missing.length ? `; ${missing.length} originals missing (first: ${missing[0]})` : ""));
