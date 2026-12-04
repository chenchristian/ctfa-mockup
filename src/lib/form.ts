import { fixtures, matches, standings, type Fixture } from "./data";
export type Result = "W" | "D" | "L";
/** Results for one team before a given moment, newest first. */
export const played = (team: string, before: string) =>
  fixtures.filter((f) => f.score && (f.homeId === team || f.awayId === team) && new Date(f.kickoff) < new Date(before)).reverse();
export const result = (f: Fixture, team: string): Result => { const [a, b] = f.homeId === team ? f.score! : [f.score![1], f.score![0]]; return a > b ? "W" : a < b ? "L" : "D"; };
export const standing = (team: string) => standings.find((s) => s.club === team);
export const goals = (team: string) => matches.filter((m) => m.score && (m.home === team || m.away === team)).reduce(([f, a], m) => { const [x, y] = m.home === team ? m.score! : [m.score![1], m.score![0]]; return [f + x, a + y] as [number, number]; }, [0, 0] as [number, number]);
export const meetings = (f: Fixture) => fixtures.filter((x) => x.id !== f.id && x.group === f.group && f.homeId && f.awayId && [x.homeId, x.awayId].sort().join() === [f.homeId, f.awayId].sort().join());
