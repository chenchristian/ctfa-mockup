import type { Text } from "./data";
export type Region = "north" | "central" | "south" | "east" | "islands";
/** Taiwan as a grid of tiles: id -> [column, row]. Ids match committees.json. "region" is the Schoolchildren's Cup region. */
export const TILES: Record<string, Text & { at: [number, number]; region: Region }> = {
  lienchiang: { at: [1, 1], region: "islands", zh: "連江", en: "Lienchiang" },
  keelung: { at: [5, 1], region: "north", zh: "基隆", en: "Keelung" },
  taoyuan: { at: [3, 2], region: "north", zh: "桃園", en: "Taoyuan" },
  taipei: { at: [4, 2], region: "north", zh: "臺北", en: "Taipei" },
  "new-taipei": { at: [5, 2], region: "north", zh: "新北", en: "New Taipei" },
  "hsinchu-city": { at: [2, 3], region: "north", zh: "新竹市", en: "Hsinchu City" },
  "hsinchu-county": { at: [3, 3], region: "north", zh: "新竹縣", en: "Hsinchu County" },
  yilan: { at: [5, 3], region: "east", zh: "宜蘭", en: "Yilan" },
  kinmen: { at: [1, 4], region: "islands", zh: "金門", en: "Kinmen" },
  miaoli: { at: [3, 4], region: "central", zh: "苗栗", en: "Miaoli" },
  taichung: { at: [4, 4], region: "central", zh: "臺中", en: "Taichung" },
  changhua: { at: [2, 5], region: "central", zh: "彰化", en: "Changhua" },
  nantou: { at: [3, 5], region: "central", zh: "南投", en: "Nantou" },
  hualien: { at: [4, 5], region: "east", zh: "花蓮", en: "Hualien" },
  penghu: { at: [1, 6], region: "islands", zh: "澎湖", en: "Penghu" },
  yunlin: { at: [2, 6], region: "central", zh: "雲林", en: "Yunlin" },
  "chiayi-city": { at: [3, 6], region: "south", zh: "嘉義市", en: "Chiayi City" },
  "chiayi-county": { at: [2, 7], region: "south", zh: "嘉義縣", en: "Chiayi County" },
  kaohsiung: { at: [3, 7], region: "south", zh: "高雄", en: "Kaohsiung" },
  taitung: { at: [4, 7], region: "east", zh: "臺東", en: "Taitung" },
  tainan: { at: [2, 8], region: "south", zh: "臺南", en: "Tainan" },
  pingtung: { at: [3, 8], region: "south", zh: "屏東", en: "Pingtung" },
};
export const REGIONS: Record<Region, Text> = {
  north: { en: "Northern region", zh: "北區" }, central: { en: "Central region", zh: "中區" }, south: { en: "Southern region", zh: "南區" }, east: { en: "Eastern region", zh: "東區" },
  islands: { en: "Outlying islands: enter whichever region suits you", zh: "離島，可彈性報名各分區" },
};
