import { sampleMatch as m, venue as venueName, type Text } from "./data";
/**
 * INVENTED. The clubs are real; the match is not. Players are shirt numbers, so no real person is shown doing something that never happened.
 * The match itself is the record "sample" in content/matches.json, in the shape staff will fill in on the match-day form
 * (line-ups before kick-off, goals, cards and substitutions as they go or at full time).
 * There is no running clock or live stats in this plan; those belong to Fan Platform.
 */
export interface Ev { m: number; s: 0 | 1; k: "goal" | "card" | "sub"; no: number; on?: number }
const num = (player: string) => Number(player.replace("#", ""));
const sides = ["home", "away"] as const;
export const teams = sides.map((s) => (m[s] as { id: string }).id) as [string, string];
export const kickoff = m.kickoff;
export const venue: Text = venueName(m.venue ?? null)!;
export const events: Ev[] = m.report!.events.map((e) => {
  const s = sides.indexOf(e.side) as 0 | 1;
  if (e.type === "sub") return { m: e.minute, s, k: "sub", no: num(e.off!), on: num(e.player) };
  return { m: e.minute, s, k: e.type === "yellow" ? "card" : "goal", no: num(e.player) };
});
export const score = m.score!;

/**
 * Where each starting player stands, by formation: [distance from own goal 0–100, across the pitch 0–100],
 * in the order the line-up lists them (goalkeeper, defenders right to left, midfield, attack). Part of the design, not the content.
 */
const SPOTS: Record<string, [number, number][]> = {
  "4-3-3": [[7, 50], [27, 88], [23, 63], [23, 37], [27, 12], [46, 50], [57, 74], [57, 26], [82, 85], [87, 50], [82, 15]],
  "4-4-2": [[7, 50], [27, 88], [23, 63], [23, 37], [27, 12], [54, 86], [49, 61], [49, 39], [54, 14], [84, 64], [84, 36]],
};
/** [shirt number, distance from own goal 0–100, across the pitch 0–100] */
export const lineups: { shape: string; start: [number, number, number][]; bench: number[] }[] = sides.map((s) => {
  const l = m.report![s], spots = SPOTS[l.formation!];
  return { shape: l.formation!, start: l.starting.map((p, i) => [p.number, spots[i][0], spots[i][1]] as [number, number, number]), bench: l.bench.map((p) => p.number) };
});
