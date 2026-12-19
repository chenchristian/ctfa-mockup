/**
 * One real record for each collection, written in the new shape, checked against the schema.
 * Run: node scripts/model-examples.ts   (writes src/content-model/examples/<collection>.json, fails on any mistake)
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { collections } from "../src/content-model/schema.ts";

const examples: Record<keyof typeof collections, unknown> = {
  settings: {
    name: { zh: "中華民國足球協會", en: "Chinese Taipei Football Association" },
    short: "CTFA",
    contact: { address: { zh: "新北市新莊區中央路730號2樓", en: "2F, No. 730, Zhongyang Rd., Xinzhuang Dist., New Taipei City 242030" }, phone: "+886 2 2596 1185", email: "info@ctfa.com.tw" },
    social: [
      { network: "facebook", url: "https://www.facebook.com/ctfa.tw", label: { zh: "中華足協 Facebook", en: "CTFA on Facebook" } },
      { network: "youtube", url: "https://www.youtube.com/@CTFATV", label: { zh: "中華足協 YouTube", en: "CTFA on YouTube" } },
    ],
    links: { registration: "https://ctfaid.ctfa.com.tw/", tickets: "https://ctfa.kktix.cc/", tv: "https://www.youtube.com/@CTFATV/streams" },
    demo_now: "2026-12-03T12:00+08:00",
  },
  heroSlides: [
    { id: "next-match", order: 1, active: true, kind: "next-match" },
    { id: "women-asian-games", order: 2, active: true, kind: "story", story: 8426, button: { label: { zh: "閱讀全文", en: "Read the story" }, url: "https://www.ctfa.com.tw/news/8426" } },
  ],
  partners: [{ id: "thsr", name: { zh: "台灣高鐵", en: "Taiwan High Speed Rail" }, url: "https://www.thsrc.com.tw/", logo: { src: "partners/thsr.webp", alt: { zh: "台灣高鐵", en: "Taiwan High Speed Rail" }, width: 339, height: 99 }, tier: "official", order: 2, active: true }],
  posts: [
    {
      id: 8570, kind: "notice", notice_type: "general", date: "2026-12-02",
      title: { zh: "「系統通知信-年費通知」說明", en: "About the annual fee message sent by the registration system" },
      body: { zh: [{ type: "p", text: "（全文自舊網站匯入）" }], en: null },
      attachments: [{ src: "files/8570/notice.pdf", name: "年費通知說明.pdf", kind: "pdf", legacy_url: "https://www.ctfa.com.tw/images/8570.pdf" }],
      tags: { topics: ["governance"] }, translation: "machine", origin: "real",
      legacy: { id: 8570, url: "https://www.ctfa.com.tw/latest-news/ctfa-announcement/announcement/8570-20261202-2052.html", section: "足協公告" },
    },
    {
      id: 8540, kind: "notice", notice_type: "course", date: "2026-11-09",
      title: { zh: "115年D級裁判講習會實施計畫(台東縣)12/25-12/27", en: "Grade D referee course, Taitung, 25–27 December" },
      body: { zh: [{ type: "p", text: "（全文自舊網站匯入）" }], en: null },
      tags: { topics: ["refereeing"] }, translation: "machine", origin: "real",
      legacy: { id: 8540, url: "https://www.ctfa.com.tw/judge/judge-announce/8540-202611091035.html", section: "裁判講習" },
    },
  ],
  documents: [{ id: "minutes-8512", type: "minutes", title: { zh: "第13屆第13次競賽籌備委員會會議紀錄", en: "Competition Committee, meeting 13" }, date: "2026-10-15", year: 2026, files: [{ src: "files/8512/minutes.pdf", name: "會議紀錄.pdf", kind: "pdf" }], tags: { topics: ["governance"] }, translation: "machine", origin: "real", legacy: { id: 8512, url: "https://www.ctfa.com.tw/tournament/rules-html/8512-0002.html" } }],
  pages: [{ id: "child-safeguarding", section: "safety", title: { zh: "兒少保護", en: "Child safeguarding" }, body: { zh: [{ type: "h", level: 2, text: "如何通報" }, { type: "p", text: "如有立即危險，請撥打 110。" }], en: [{ type: "h", level: 2, text: "How to report" }, { type: "p", text: "If a child is in immediate danger, call 110." }] }, contacts: [{ label: { zh: "保護專線", en: "Protection hotline" }, phone: "113" }], updated: "2026-12-03", translation: "checked", origin: "real" }],
  venues: [{ id: "nanzih", name: { zh: "楠梓足球場", en: "Nanzih Football Stadium" }, city: { zh: "高雄市", en: "Kaohsiung" }, origin: "real" }],
  clubs: [{ id: "kaohsiung-attackers", name: { zh: "高雄先鋒", en: "Kaohsiung Attackers" }, short: { zh: "高雄先鋒", en: "Attackers" }, code: "ATK", city: { zh: "高雄市", en: "Kaohsiung" }, crest: { src: "crests/kaohsiung-attackers.webp", alt: { zh: "高雄先鋒隊徽", en: "Kaohsiung Attackers crest" } }, translation: "machine", origin: "real" }],
  teams: [
    { id: "japan", kind: "nation", name: { zh: "日本", en: "Japan" }, code: "JPN", flag: "jp", origin: "real" },
    { id: "ximen-es", kind: "school", name: { zh: "西門國小", en: "Ximen Elementary" }, short: { zh: "西門", en: "Ximen" }, city: { zh: "臺北市", en: "Taipei" }, origin: "real" },
  ],
  people: [
    { id: "yao-jen-kung", name: { zh: "姚仁恭", en: null }, name_confirmed: true, roles: [{ role: "leader", title: { zh: "理事長", en: "President" }, from: "2026-11-07" }], translation: "none", origin: "real" },
    { id: "wang-yu-ting", name: { zh: "王郁婷", en: "Wang Yu-ting" }, name_confirmed: true, roles: [{ role: "player", group: "women" }], player: { position: "GK", club: "hang-yuan" }, translation: "official", origin: "real" },
  ],
  nationalTeams: [{ id: "women", group: "senior", gender: "women", name: { zh: "女子國家代表隊", en: "Women's national team" }, coach: "patrick-de-wilde", squad: { name: { zh: "2026年亞運參賽名單", en: "2026 Asian Games squad" }, announced: "2026-07-17", post: 8366, players: [{ person: "wang-yu-ting", number: 1 }] }, origin: "real" }],
  competitions: [{ id: "premier-league", kind: "league", organiser: "ctfa", gender: "men", name: { zh: "台灣企業甲級足球聯賽", en: "Taiwan Football Premier League" }, short: { zh: "企甲", en: "Premier League" }, origin: "real" }],
  seasons: [{ id: "premier-league-2026-27", competition: "premier-league", name: { zh: "2026/27", en: "2026/27" }, starts: "2026-09-12", ends: "2027-05-30", current: true, teams: ["taipower", "ac-taipei", "kaohsiung-attackers"], stages: [{ id: "regular", name: { zh: "例行賽", en: "Regular season" }, kind: "league" }], rules: { tiebreak: ["points", "head-to-head-points", "head-to-head-gd", "gd", "goals"] }, origin: "real" }],
  matches: [
    { id: "premier-league-3115", season: "premier-league-2026-27", stage: "regular", round: 1, number: 4, kickoff: "2026-09-13T15:30+08:00", venue: "nanzih", home: { kind: "club", id: "taipower" }, away: { kind: "club", id: "ac-taipei" }, state: "finished", score: [1, 0], video: "AkpvLCED-Bc", origin: "real", legacy: { id: 3115, url: "https://www.ctfa.com.tw/2026-a/matchreport/67-tfpl2026/3115.html" } },
    { id: "women-2026-03-04", season: "asian-cup-women-2026", stage: "group", group: "A", kickoff: "2026-03-04T13:00+08:00", city: { zh: "伯斯", en: "Perth" }, home: { kind: "team", id: "japan" }, away: { kind: "national", id: "women" }, state: "finished", score: [2, 0], origin: "real" },
    {
      id: "sample-final", season: "premier-league-2026-27", kickoff: "2026-11-28T19:00+08:00", home: { kind: "club", id: "hang-yuan" }, away: { kind: "club", id: "leopard-cat" }, state: "finished", score: [2, 1], origin: "sample",
      report: {
        home: { starting: [{ player: "sample-a", number: 1, position: "GK" }], bench: [{ player: "sample-b", number: 12 }] },
        away: { starting: [{ player: "sample-c", number: 1, position: "GK" }], bench: [] },
        events: [{ minute: 34, side: "home", type: "goal", player: "sample-a" }, { minute: 45, added: 2, side: "away", type: "yellow", player: "sample-c" }, { minute: 70, side: "home", type: "sub", player: "sample-b", off: "sample-a" }],
      },
    },
  ],
  courses: [{ id: 8540, role: "referee", kind: "licence", level: { zh: "D級", en: "Grade D" }, title: { zh: "115年D級裁判講習會（台東縣）", en: "Grade D referee course, Taitung" }, city: { zh: "台東縣", en: "Taitung" }, venue: { zh: "豐里國小", en: "Fengli Elementary School" }, start: "2026-12-25", end: "2026-12-27", deadline: "2026-11-30", seats: 18, fee: 2500, who: { zh: "年滿15歲、未滿18歲", en: "Aged 15 to 17" }, signup: "https://ctfaid.ctfa.com.tw/course", notice: 8540, origin: "real" }],
  committees: [{ id: "keelung", kind: "local", name: { zh: "基隆市體育會足球委員會", en: "Keelung Football Committee" }, city: { zh: "基隆市", en: "Keelung" }, origin: "real" }],
  events: [{ id: "fifa-window-2027-03", title: { zh: "國際足總比賽週", en: "FIFA international window" }, start: "2027-03-22", end: "2027-03-31", kind: "match-window", origin: "real" }],
  placesToPlay: [{ id: "keelung-committee", city: { zh: "基隆市", en: "Keelung" }, name: { zh: "基隆市體育會足球委員會", en: "Keelung Football Committee" }, kind: "committee", ages: ["U8", "U10", "U12"], origin: "real" }],
};

const out = new URL("../src/content-model/examples/", import.meta.url);
mkdirSync(out, { recursive: true });
let bad = 0;
for (const [name, c] of Object.entries(collections)) {
  const value = examples[name as keyof typeof collections];
  const list = "single" in c ? [value] : (value as unknown[]);
  for (const v of list) {
    const r = c.schema.safeParse(v);
    if (!r.success) { bad++; console.error(`✗ ${name}:`, r.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ")); }
  }
  writeFileSync(new URL(`${name}.json`, out), JSON.stringify(value, null, 2) + "\n");
}
console.log(bad ? `${bad} example(s) don't match the model` : `All ${Object.keys(collections).length} collections: examples match the model`);
process.exit(bad ? 1 : 0);
