import type { Lang, Text } from "./data";
const base = import.meta.env.BASE_URL.replace(/\/$/, "");
/** Chinese lives at /, English at /en/. */
export const link = (lang: Lang, path = "") => `${base}${lang === "en" ? "/en" : ""}/${path ? `${path}/` : ""}`;
/** Like link(), but keeps a ?query or #hash. */
export const href = (lang: Lang, path: string) => { const [, p, q] = path.match(/^([^?#]*)(.*)$/)!; return link(lang, p!.replace(/\/$/, "")) + q; };
export const asset = (path: string) => `${base}/${path}`;
export const t = (lang: Lang) => (x: Text) => x[lang];
const loc = (l: Lang) => (l === "zh" ? "zh-TW" : "en-GB");
const tz = "Asia/Taipei";
export const day = (l: Lang, d: string) => new Intl.DateTimeFormat(loc(l), { month: l === "zh" ? "numeric" : "short", day: "numeric", weekday: "short", timeZone: tz }).format(new Date(d));
export const date = (l: Lang, d: string) => new Intl.DateTimeFormat(loc(l), { year: "numeric", month: "long", day: "numeric", timeZone: tz }).format(new Date(d));
export const time = (d: string) => new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: tz }).format(new Date(d));
