// Runs in the browser. One clock for the sample match, remembered between pages so the score carries on.
import { events, statsAt, type Ev } from "./sample-match";
export interface Frame { min: number; on: boolean; full: boolean; past: Ev[]; score: [number, number]; fresh: Ev[] }
const KEY = "ctfa-sample-match";
export function liveClock(root: Element, draw: (f: Frame) => void) {
  let min = 52, on = !matchMedia("(prefers-reduced-motion: reduce)").matches, speed = 1, seen = false, last = 0;
  try { const s = JSON.parse(sessionStorage.getItem(KEY) ?? "null"); if (s) { min = s.min; on = s.on; speed = s.speed ?? 1; } } catch { /* storage can be blocked */ }
  const paint = (announce: boolean) => {
    const past = events.filter((e) => e.m <= min), goals = past.filter((e) => e.k === "goal");
    draw({ min, on, full: min >= 90, past, score: [goals.filter((e) => e.s === 0).length, goals.filter((e) => e.s === 1).length], fresh: announce ? past.filter((e) => e.m === min) : [] });
    try { sessionStorage.setItem(KEY, JSON.stringify({ min, on, speed })); } catch { /* fine */ }
  };
  new IntersectionObserver(([e]) => { seen = e!.isIntersecting; }).observe(root);
  setInterval(() => { if (!on || !seen || min >= 90 || Date.now() - last < 900 / speed) return; last = Date.now(); min++; paint(true); }, 75);
  paint(false);
  return {
    toggle() { if (min >= 90) { min = 0; on = true; } else on = !on; paint(false); },
    restart() { min = 0; on = true; paint(false); },
    nextGoal() { const g = events.find((e) => e.k === "goal" && e.m > min + 1); min = g ? g.m - 1 : 89; on = true; last = 0; paint(false); },
    speed() { speed = speed === 1 ? 4 : 1; paint(false); return speed; },
    get rate() { return speed; },
  };
}
/** Marks goals, cards and substitutions on the players in Pitch.astro. */
export function paintPitch(root: Element, past: Ev[]) {
  root.querySelectorAll<HTMLElement>(".p").forEach((p) => {
    const s = Number(p.dataset.s); let no = Number(p.dataset.no);
    past.filter((e) => e.k === "sub" && e.s === s).forEach((e) => { if (e.no === no) no = e.on!; });
    p.firstElementChild!.textContent = String(no); p.classList.toggle("in", no !== Number(p.dataset.no));
    p.classList.toggle("yc", past.some((e) => e.k === "card" && e.s === s && e.no === no)); p.classList.toggle("sc", past.some((e) => e.k === "goal" && e.s === s && e.no === no));
  });
}
/** Fills any [data-s="name"] stat rows inside root. */
export function paintStats(root: Element, min: number) {
  for (const [k, [x, y]] of Object.entries(statsAt(min))) {
    const r = root.querySelector(`[data-s="${k}"]`); if (!r) continue;
    const d = r.querySelectorAll("dd"), u = k === "pos" ? "%" : "";
    d[0]!.textContent = x + u; d[1]!.textContent = y + u;
    r.querySelector<HTMLElement>(".meter i")!.style.width = `${(100 * x) / (x + y || 1)}%`;
  }
}
