import type { Text } from "./data";
/**
 * Names for the fixed choices in the content model (a post's category, a notice's type, a document's type).
 * They're part of the site's design, not content: in the CMS they become the options in a dropdown.
 */
export const categoryNames: { id: string; name: Text }[] = [
  { id: "women", name: { en: "Women's national team", zh: "女子代表隊" } },
  { id: "men", name: { en: "Men's national team", zh: "男子代表隊" } },
  { id: "youth", name: { en: "Youth teams", zh: "青年代表隊" } },
  { id: "leagues", name: { en: "Leagues", zh: "聯賽" } },
  { id: "development", name: { en: "Development", zh: "足球發展" } },
  { id: "association", name: { en: "Association", zh: "協會" } },
];
export const noticeTypeNames: { id: string; name: Text }[] = [
  { id: "schedule", name: { en: "Schedules and changes", zh: "賽程與異動" } },
  { id: "cards", name: { en: "Cards and suspensions", zh: "紅黃牌與禁賽" } },
  { id: "youth", name: { en: "Youth league", zh: "青年聯賽" } },
  { id: "election", name: { en: "Elections", zh: "選舉公告" } },
  { id: "tender", name: { en: "Tenders", zh: "採購公告" } },
  { id: "jobs", name: { en: "Jobs and selection", zh: "徵才與遴選" } },
  { id: "discipline", name: { en: "Disciplinary decisions", zh: "紀律處分" } },
  { id: "general", name: { en: "General", zh: "一般公告" } },
  { id: "squad", name: { en: "National team squads and camps", zh: "國家隊名單與集訓" } },
  { id: "course", name: { en: "Courses", zh: "講習公告" } },
  { id: "draw", name: { en: "Draws", zh: "抽籤" } },
  { id: "entries", name: { en: "Entries", zh: "報名" } },
  { id: "change", name: { en: "Changes", zh: "異動" } },
  { id: "rules", name: { en: "Competition rules", zh: "競賽規程" } },
  { id: "links", name: { en: "Streams and links", zh: "直播與連結" } },
  { id: "finance", name: { en: "Finance", zh: "財務" } },
  { id: "safeguarding", name: { en: "Safeguarding", zh: "安全保障" } },
];
export const docTypeNames: { id: string; name: Text }[] = [
  { id: "finance", name: { en: "Finance", zh: "財務" } },
  { id: "minutes", name: { en: "Minutes", zh: "會議紀錄" } },
  { id: "laws", name: { en: "Laws of the Game", zh: "足球規則" } },
  { id: "referees", name: { en: "Referees", zh: "裁判" } },
  { id: "coaches", name: { en: "Coaches", zh: "教練" } },
  { id: "statutes", name: { en: "Statutes and codes", zh: "章程規章" } },
  { id: "competition", name: { en: "Competition rules", zh: "賽事規章" } },
  { id: "fifa", name: { en: "FIFA and AFC", zh: "FIFA與亞足聯" } },
];
export const positionNames: Record<string, Text> = {
  GK: { en: "Goalkeeper", zh: "門將" },
  DF: { en: "Defender", zh: "後衛" },
  MF: { en: "Midfielder", zh: "中場" },
  FW: { en: "Forward", zh: "前鋒" },
};
/** The short keys the pages use for the two leagues (filters, tabs, colours). */
export const leagueKey: Record<string, "men" | "mulan"> = { "premier-league": "men", "mulan-league": "mulan" };
