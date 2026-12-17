/**
 * Spaces between Chinese and numbers / English letters on Chinese pages (CTFA team note, 17 December 2026).
 * e.g. 2026年12月3日 → 2026 年 12 月 3 日, U17女足 → U17 女足.
 * Runs when pages are built, so staff never type the spaces. Covers page text and display-text attributes
 * (data-*, labels, titles, alt text). Links, class names, scripts and styles are left alone. Set LATIN to false to space numbers only.
 */
const LATIN = true;
const CJK = "⺀-⻿⼀-⿟぀-ゟ゠-ヺー-ヿ㄀-ㄯ㈀-㋿㐀-䶿一-鿿豈-﫿";
const ANS = LATIN ? "A-Za-z0-9" : "0-9";
const after = new RegExp(`([${CJK}])([${ANS}])`, "g");
const before = new RegExp(`([${ANS}])([${CJK}])`, "g");
const isCjk = new RegExp(`[${CJK}]`), isAns = new RegExp(`[${ANS}]`);

/** Adds the spaces to plain text. */
export const space = (text: string) => text.replace(after, "$1 $2").replace(before, "$1 $2");

const SKIP = new Set(["script", "style", "textarea", "pre", "code", "svg"]);
const INLINE = new Set(["a", "b", "i", "em", "strong", "span", "small", "time", "abbr", "mark", "sup", "sub", "u", "s", "q", "cite", "label"]);

/** Adds the spaces to the text of an HTML page, including where Chinese and a number sit in neighbouring inline tags (e.g. <b>3</b>場). */
export function spaceHtml(html: string) {
  let out = "", last = "", at = 0, skip = "", i = 0;
  const tag = /<(\/?)([a-zA-Z][\w-]*)[^>]*>|<!--[\s\S]*?-->|<!doctype[^>]*>/gi;
  for (let m: RegExpExecArray | null; (m = tag.exec(html)); ) {
    let text = html.slice(i, m.index);
    if (text && !skip) {
      const first = text.match(/^[^\s<]/)?.[0] ?? "";
      // Keep the space outside inline tags (before an opening tag, after a closing one), so scripts that rewrite a tag's text keep it.
      if (first && last && ((isCjk.test(last) && isAns.test(first)) || (isAns.test(last) && isCjk.test(first)))) out = out.slice(0, at) + " " + out.slice(at);
      text = space(text);
      const t = text.trimEnd(); last = t === text && t ? t[t.length - 1]! : "";
      out += text; at = out.length;
    } else out += text;
    // Text kept in attributes that scripts or screen readers show (data-*, labels, titles, alt text, placeholders, meta descriptions).
    out += m[1] ? m[0] : m[0].replace(/(\s(?:data-[\w-]+|aria-label|title|alt|placeholder|content)=")([^"]*)"/g, (_, a: string, v: string) => `${a}${space(v)}"`);
    i = m.index + m[0].length;
    const name = (m[2] ?? "").toLowerCase(), closing = m[1] === "/";
    if (skip) { if (closing && name === skip) skip = ""; continue; }
    if (!closing && SKIP.has(name) && !m[0].endsWith("/>")) { skip = name; last = ""; continue; }
    if (!INLINE.has(name)) last = ""; else if (closing) at = out.length;
  }
  return out + (skip ? html.slice(i) : space(html.slice(i)));
}
