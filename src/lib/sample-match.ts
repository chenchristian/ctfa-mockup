import type { Text } from "./data";
/**
 * INVENTED. The clubs are real; the match is not. Players are shirt numbers, so no real person is shown doing something that never happened.
 * Match Center plan: staff enter these on the match-day form (line-ups before kick-off, goals, cards and substitutions as they go or at full time).
 * There is no running clock or live stats in this plan; those belong to Fan Platform.
 */
export interface Ev { m: number; s: 0 | 1; k: "goal" | "card" | "sub"; no: number; on?: number }
export const teams = ["hang-yuan", "leopard-cat"] as const;
export const kickoff = "2026-11-28T19:00:00+08:00";
export const venue: Text = { en: "Fu Jen Catholic University Stadium", zh: "輔仁大學足球場" };
export const events: Ev[] = [
  { m: 23, s: 1, k: "goal", no: 9 },
  { m: 41, s: 0, k: "card", no: 6 },
  { m: 58, s: 0, k: "goal", no: 10 },
  { m: 66, s: 1, k: "sub", no: 11, on: 17 },
  { m: 70, s: 0, k: "sub", no: 8, on: 14 },
  { m: 74, s: 1, k: "card", no: 4 },
  { m: 83, s: 0, k: "goal", no: 7 },
];
export const score = [0, 1].map((s) => events.filter((e) => e.k === "goal" && e.s === s).length) as [number, number];
/** [shirt number, distance from own goal 0–100, across the pitch 0–100] */
export const lineups: { shape: string; start: [number, number, number][]; bench: number[] }[] = [
  { shape: "4-3-3", start: [[1, 7, 50], [2, 27, 88], [5, 23, 63], [4, 23, 37], [3, 27, 12], [6, 46, 50], [8, 57, 74], [10, 57, 26], [7, 82, 85], [9, 87, 50], [11, 82, 15]], bench: [12, 13, 14, 15, 16, 18, 19] },
  { shape: "4-4-2", start: [[1, 7, 50], [2, 27, 88], [4, 23, 63], [5, 23, 37], [3, 27, 12], [7, 54, 86], [6, 49, 61], [8, 49, 39], [11, 54, 14], [9, 84, 64], [10, 84, 36]], bench: [12, 13, 14, 15, 17, 20, 21] },
];
