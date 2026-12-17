import { defineMiddleware } from "astro:middleware";
import { spaceHtml } from "./lib/spacing";
/** Chinese pages: add spaces between Chinese and numbers / English letters (see lib/spacing.ts). English pages live under /en/ and are untouched. */
export const onRequest = defineMiddleware(async (ctx, next) => {
  const res = await next();
  const base = import.meta.env.BASE_URL.replace(/\/?$/, "/");
  const path = ctx.url.pathname;
  if (!path.startsWith(base) || path.startsWith(`${base}en/`) || !res.headers.get("content-type")?.includes("text/html")) return res;
  const html = await res.text();
  return new Response(spaceHtml(html), { status: res.status, headers: res.headers });
});
