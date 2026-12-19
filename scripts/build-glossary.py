"""
Builds content/glossary.json: the English every translation must use for a name or a recurring term.
Names come from the content itself (clubs, venues, competitions, teams, counties); terms are listed below.
In the CMS this becomes the glossary the "Translate" button follows. `confirmed` turns true once CTFA confirms a spelling.

    python3 scripts/build-glossary.py
"""
import json
from pathlib import Path

C = Path(__file__).resolve().parent.parent / "content"
L = lambda f: json.loads((C / f).read_text())
terms, seen = [], set()

def add(zh, en, kind, source, note=None):
    if not zh or not en or zh in seen: return
    seen.add(zh)
    t = {"zh": zh, "en": en, "kind": kind, "source": source, "confirmed": False}
    if note: t["note"] = note
    terms.append(t)

# ---------- Recurring terms (longest first wins when checking, so specific phrases come before parts) ----------
TERMS = [
    # The association and its bodies
    ("中華民國足球協會", "Chinese Taipei Football Association", "organisation"), ("中華足協", "CTFA", "organisation"), ("足協", "CTFA", "organisation"),
    ("中華台北", "Chinese Taipei", "term"), ("中華隊", "Chinese Taipei", "term"), ("中華女足", "Chinese Taipei women", "term"), ("中華男足", "Chinese Taipei men", "term"),
    ("理事長", "President", "role"), ("副理事長", "Vice President", "role"), ("秘書長", "Secretary General", "role"), ("理監事", "board", "role"),
    ("會員大會", "General Assembly", "body"), ("會員代表大會", "General Assembly", "body"), ("理事會", "Executive Committee", "body"),
    ("紀律委員會", "Disciplinary Committee", "body"), ("申訴委員會", "Appeals Committee", "body"), ("競賽籌備委員會", "Competition Committee", "body"),
    ("運動部", "Ministry of Sports", "organisation"), ("體育署", "Sports Administration", "organisation"),
    ("亞足聯", "AFC", "organisation"), ("亞洲足球聯合會", "AFC", "organisation"), ("東亞足聯", "EAFF", "organisation"), ("國際足總", "FIFA", "organisation"),
    # Competitions and formats
    ("企甲", "Premier League", "competition"), ("木蘭聯賽", "Mulan League", "competition"), ("台乙", "Second Division", "competition"),
    ("乙級聯賽", "Second Division", "competition"), ("青年聯賽", "Youth League", "competition"), ("五人制", "futsal", "term"), ("FUTSAL", "futsal", "term"),
    ("錦標賽", "Championship", "term"), ("資格賽", "qualifiers", "term"), ("會內賽", "finals", "term"), ("決賽圈", "finals", "term"), ("總決賽", "finals", "term"),
    ("預賽", "preliminary round", "term"), ("分區預賽", "regional preliminaries", "term"), ("北區", "North", "term"), ("中區", "Central", "term"), ("南區", "South", "term"), ("東區", "East", "term"),
    ("公開組", "open division", "term"), ("學校組", "school division", "term"), ("社會組", "open adult division", "term"),
    ("亞洲盃", "Asian Cup", "competition"), ("世界盃", "World Cup", "competition"), ("亞運", "Asian Games", "competition"), ("全運會", "National Games", "competition"),
    ("賽程", "schedule", "term"), ("賽程異動", "schedule change", "term"), ("延期", "postponed", "term"), ("補賽", "rescheduled match", "term"),
    ("抽籤", "draw", "term"), ("報名", "entries", "term"), ("成績", "results", "term"), ("名次", "final standings", "term"), ("競賽規程", "competition rules", "term"),
    ("紅黃牌", "cards", "term"), ("禁賽", "suspensions", "term"), ("秩序冊", "tournament handbook", "term"),
    # National teams
    ("國家代表隊", "national team", "term"), ("代表隊", "national team", "term"), ("潛力代表隊", "development squad", "term"), ("潛力培訓隊", "development squad", "term"),
    ("集訓名單", "training camp squad", "term"), ("集訓", "training camp", "term"), ("移地訓練", "overseas training camp", "term"), ("移訓", "overseas training camp", "term"),
    ("出賽名單", "squad", "term"), ("參賽名單", "squad", "term"), ("友誼賽", "friendly", "term"), ("購票", "tickets", "term"), ("轉播", "broadcast", "term"), ("直播", "live stream", "term"),
    # Courses
    ("裁判講習會", "referee course", "term"), ("裁判講習", "referee course", "term"), ("教練講習會", "coaching course", "term"), ("教練講習", "coaching course", "term"),
    ("回流講習", "refresher course", "term"), ("增能研習", "continuing education", "term"), ("增能教育", "continuing education", "term"), ("增能講習", "continuing education", "term"),
    ("錄取名單", "accepted participants", "term"), ("錄取名冊", "accepted participants", "term"), ("實施計畫", "course details", "term"),
    ("國際裁判", "international referees", "term"), ("守門員教練", "goalkeeper coach", "term"), ("體能測驗", "fitness test", "term"),
    ("D級", "D", "term", "licence and referee grades keep their letter: 'D referee course', 'CTFA D license'"), ("國家C級", "National C", "term"),
    # Notices
    ("公告", "notice", "term"), ("更新", "updated", "term"), ("採購案", "tender", "term"), ("標案", "tender", "term"), ("決標", "contract award", "term"),
    ("徵才", "vacancy", "term"), ("招募", "recruitment", "term"), ("會議紀錄", "minutes", "term"), ("會議記錄", "minutes", "term"), ("財務報告", "financial report", "term"),
    ("新聞稿", "press release", "term"), ("轉知", "for information", "term", "posts CTFA passes on from other bodies: start the headline 'For information:'"),
    ("足球節", "football festival", "term"), ("草根", "grassroots", "term"),
]
for t in TERMS:
    add(t[0], t[1], t[2], "term", t[3] if len(t) > 3 else None)
add("115年", "2026", "date", "term", "Taiwan's Minguo years: add 1911 (113 → 2024, 114 → 2025, 115 → 2026)")
add("114年", "2025", "date", "term"); add("113年", "2024", "date", "term")

# ---------- Names from the content ----------
for c in L("competitions.json"): add(c["name"]["zh"], c["name"]["en"], "competition", "content")
for c in L("clubs.json"):
    add(c["name"]["zh"], c["name"]["en"], "club", "content"); add(c["short"]["zh"], c["name"]["en"], "club", "content")
for t in L("national-teams.json"): add(t["name"]["zh"], t["name"]["en"], "team", "content")
for t in L("teams.json"):
    if t["kind"] == "nation": add(t["name"]["zh"], t["name"]["en"], "nation", "content")
for v in L("venues.json"): add(v["name"]["zh"], v["name"]["en"], "venue", "content")
for c in L("committees.json"):
    add(c["city"]["zh"], c["city"]["en"], "place", "content"); add(c["city"]["zh"].replace("臺", "台"), c["city"]["en"], "place", "content"); add(c["city"]["zh"].replace("台", "臺"), c["city"]["en"], "place", "content")
for p in L("people.json"):
    if p["name"].get("en") and p["name"]["en"] != p["name"]["zh"]: add(p["name"]["zh"], p["name"]["en"], "person", "content")

terms.sort(key=lambda t: (-len(t["zh"]), t["zh"]))
(C / "glossary.json").write_text(json.dumps(terms, ensure_ascii=False, indent=1) + "\n")
print(f"glossary: {len(terms)} entries (" + ", ".join(f"{k} {sum(t['kind'] == k for t in terms)}" for k in sorted({t['kind'] for t in terms})) + ")")
