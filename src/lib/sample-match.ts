import type { Text } from "./data";
/** INVENTED. The clubs are real; the match is not. Players are shirt numbers, so no real person is shown doing something that never happened. */
export interface Ev extends Text { m: number; s: 0 | 1 | null; k: "goal" | "card" | "sub" | "note"; no?: number; on?: number }
export const teams = ["hang-yuan", "leopard-cat"] as const;
export const events: Ev[] = [
  { m: 1, s: null, k: "note", en: "Kick-off", zh: "比賽開始" },
  { m: 6, s: 0, k: "note", en: "Early corner, headed over the bar", zh: "開賽不久獲得角球，頭槌高出橫梁" },
  { m: 12, s: 1, k: "note", en: "No. 11 cuts inside and shoots. Good save", zh: "11號內切起腳，門將撲出" },
  { m: 18, s: 0, k: "note", en: "Free kick on the edge of the box hits the wall", zh: "禁區前自由球，打中人牆" },
  { m: 23, s: 1, k: "goal", no: 9, en: "Goal. No. 9 finishes from close range", zh: "進球！9號門前近距離破門" },
  { m: 31, s: 0, k: "note", en: "No. 7 beats two defenders, but the cross is cleared", zh: "7號連過兩人，傳中遭解圍" },
  { m: 41, s: 0, k: "card", no: 6, en: "Yellow card, No. 6", zh: "6號 黃牌" },
  { m: 45, s: null, k: "note", en: "Half-time", zh: "中場休息" },
  { m: 49, s: 0, k: "note", en: "Bright start to the half, shot just wide", zh: "下半場開局積極，射門稍偏" },
  { m: 55, s: 0, k: "note", en: "Foul 20 metres out. Dangerous position", zh: "距離球門20公尺獲得自由球，位置極佳" },
  { m: 58, s: 0, k: "goal", no: 10, en: "Goal. No. 10 curls in a free kick", zh: "進球！10號自由球弧線破門" },
  { m: 66, s: 1, k: "sub", no: 11, on: 17, en: "Substitution: No. 17 on, No. 11 off", zh: "換人：17號上場，11號下場" },
  { m: 70, s: 0, k: "sub", no: 8, on: 14, en: "Substitution: No. 14 on, No. 8 off", zh: "換人：14號上場，8號下場" },
  { m: 74, s: 1, k: "card", no: 4, en: "Yellow card, No. 4", zh: "4號 黃牌" },
  { m: 79, s: 1, k: "note", en: "No. 17 is through, but the keeper stands tall", zh: "17號單刀機會，門將神勇化解" },
  { m: 83, s: 0, k: "goal", no: 7, en: "Goal. No. 7 heads in from a corner", zh: "進球！7號角球頭槌破門" },
  { m: 88, s: 1, k: "note", en: "Late pressure, three corners in a row", zh: "尾聲猛攻，連續三次角球" },
  { m: 90, s: null, k: "note", en: "Full time", zh: "比賽結束" },
];
/** [shirt number, distance from own goal 0–100, across the pitch 0–100] */
export const lineups: { shape: string; start: [number, number, number][]; bench: number[] }[] = [
  { shape: "4-3-3", start: [[1, 7, 50], [2, 27, 88], [5, 23, 63], [4, 23, 37], [3, 27, 12], [6, 46, 50], [8, 57, 74], [10, 57, 26], [7, 82, 85], [9, 87, 50], [11, 82, 15]], bench: [12, 13, 14, 15, 16, 18, 19] },
  { shape: "4-4-2", start: [[1, 7, 50], [2, 27, 88], [4, 23, 63], [5, 23, 37], [3, 27, 12], [7, 54, 86], [6, 49, 61], [8, 49, 39], [11, 54, 14], [9, 84, 64], [10, 84, 36]], bench: [12, 13, 14, 15, 17, 20, 21] },
];
export const statNames: [string, Text][] = [["pos", { en: "Possession", zh: "控球率" }], ["shots", { en: "Shots", zh: "射門" }], ["target", { en: "On target", zh: "射正" }], ["corners", { en: "Corners", zh: "角球" }], ["fouls", { en: "Fouls", zh: "犯規" }]];
export const statsAt = (min: number): Record<string, [number, number]> => {
  const f = min / 90, pos = Math.round(46 + 9 * f), n = (a: number, b: number): [number, number] => [Math.floor(a * f), Math.floor(b * f)];
  return { pos: [pos, 100 - pos], shots: n(14, 9), target: n(6, 4), corners: n(6, 5), fouls: n(9, 12) };
};
