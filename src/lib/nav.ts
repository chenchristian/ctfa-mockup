import type { Text } from "./data";
/** The main menu and the footer are both built from this list. */
export interface Item extends Text { /** Where it goes, if not simply the section page. */ path?: string }
export interface Section { slug: string; name: Text; items: Item[] }
export const nav: Section[] = [
  { slug: "teams", name: { en: "National Teams", zh: "國家代表隊" },
    items: [{ en: "Women", zh: "女子成人", path: "teams/women" }, { en: "Men", zh: "男子成人", path: "teams/men" }, { en: "Women's youth: U20, U17, U15", zh: "女子青年：U20、U17、U15", path: "teams/#women-youth" }, { en: "Men's youth: U23, U20, U17, U15", zh: "男子青年：U23、U20、U17、U15", path: "teams/#men-youth" }, { en: "Futsal", zh: "五人制", path: "teams/#futsal" }] },
  { slug: "matches", name: { en: "Matches", zh: "賽事" },
    items: [{ en: "Match center", zh: "賽事中心" }, { en: "Season calendar", zh: "賽季行事曆", path: "matches/?view=calendar" }, { en: "Premier League", zh: "企業甲級聯賽", path: "matches/?comp=men" }, { en: "Mulan League", zh: "木蘭聯賽", path: "matches/?comp=mulan" }, { en: "Second division", zh: "乙級聯賽", path: "matches/?comp=second" }, { en: "Youth and futsal leagues", zh: "青年與五人制聯賽", path: "matches/?comp=youth" }] },
  { slug: "news", name: { en: "News", zh: "新聞" },
    items: [{ en: "Latest stories", zh: "最新消息" }, { en: "Official notices", zh: "官方公告", path: "news/?view=notices" }, { en: "Disciplinary decisions", zh: "紀律處分公告", path: "news/?view=notices&type=discipline" }, { en: "Media contact", zh: "媒體聯絡", path: "news/#media" }] },
  { slug: "play", name: { en: "Play", zh: "參與足球" },
    items: [{ en: "Start playing", zh: "開始踢球" }, { en: "Find football near you", zh: "尋找附近的足球", path: "play/#finder" }, { en: "School tournaments", zh: "學校賽事", path: "play/#cups" }, { en: "Football festivals", zh: "足球節", path: "play/#festivals" }] },
  { slug: "learn", name: { en: "Coaches & Referees", zh: "教練與裁判" },
    items: [{ en: "Course finder", zh: "講習查詢" }, { en: "Coach licenses", zh: "教練證照", path: "learn/?view=pathway#coaches" }, { en: "Referee grades", zh: "裁判級別", path: "learn/?view=pathway#referees" }, { en: "Resources", zh: "資源下載", path: "learn/?view=resources" }] },
  { slug: "about", name: { en: "About", zh: "關於足協" },
    items: [{ en: "Who we are", zh: "足協簡介" }, { en: "Document library", zh: "文件資料庫", path: "about/?view=documents" }, { en: "Safety & wellbeing", zh: "安全與健康", path: "about/?view=safety" }, { en: "Contact & services", zh: "聯絡與申請", path: "about/?view=contact" }] },
];
