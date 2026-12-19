"""
Load the posts copied from CTFA's old site (tools/copy_posts.py) into content/: posts.json, documents.json, competitions.json.

    python3 scripts/import-posts.py      then   npm run media   (web photos and files)   and   npm run check:content

Safe to run again: posts already in content keep their translated titles, tags and stories; copied text and files are refreshed.
Rules (PLAN.md): anything about the former president 張璨 is left out entirely; posts naming players under 18,
individual disciplinary cases or lists of people keep their title only (`withheld`).
"""
import json, re, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent.parent
SCRAPED = HERE.parent / "scraped-data"
sys.path.insert(0, str(HERE.parent / "tools"))
from copy_posts import safe_name  # same file names as the copier

C = HERE / "content"
load = lambda n: json.loads((C / n).read_text())
posts, documents, competitions = load("posts.json"), load("documents.json"), load("competitions.json")
by_post = {p["id"]: p for p in posts}
by_doc = {d["id"]: d for d in documents}

def T(zh, en=None): return {"zh": zh, "en": en}

# ---------- Competitions the old sections need ----------
NEW_COMPS = [
    ("second-division", "league", "men", T("台灣乙級足球聯賽", "Taiwan Second Division Football League"), "/taiwan-football-league-2nd-division/tfl2nd-fixture.html"),
    ("futsal-league", "league", "men", T("台灣五人制足球聯賽", "Taiwan Futsal League"), "/tfl/tfl-fixture.html"),
    ("youth-league", "league", "mixed", T("臺灣青年足球聯賽", "Taiwan Youth Football League"), "/taiwan-youth-football-league/tyfl-news.html"),
    ("presidents-cup", "cup", "mixed", T("全國總統盃足球錦標賽", "President's Cup"), None),
]
for cid, kind, gender, name, path in NEW_COMPS:
    if not any(c["id"] == cid for c in competitions):
        rec = {"id": cid, "kind": kind, "organiser": "ctfa", "gender": gender, "format": "futsal" if "futsal" in cid else "11", "name": name, "origin": "real"}
        if path: rec["legacy"] = {"url": "https://www.ctfa.com.tw" + path}
        competitions.append(rec)

# ---------- Old section → kind of content ----------
NEWS = {"足協新聞", "賽事新聞", "最新消息", "精選文章"}
TEAMS = {"男子成人": "men", "女子成人": "women", "男子U-23": "men-u23", "男子U-20": "men-u20", "男子U-17": "men-u17", "男子U-15": "men-u15",
         "女子U-20": "women-u20", "女子U-17": "women-u17", "女子U-15": "women-u15", "男子五人制": "men-futsal", "女子五人制": "women-futsal"}
COMPS = {"全國學童盃": "schoolchildrens-cup", "全國少年盃": "juvenile-cup", "全國青少年盃": "adolescent-cup", "全國青年盃": "youth-cup",
         "全國運動部盃/全國體育署盃": "sports-ministry-cup-futsal", "全國協會盃": "association-cup-futsal", "全國總統盃足球錦標賽": "presidents-cup",
         "台灣乙級足球聯賽": "second-division", "台灣五人制足球聯賽": "futsal-league", "臺灣五人制足球聯賽": "futsal-league", "台灣青年足球聯賽": "youth-league"}
COURSES = {"教練講習": "coaching", "裁判講習": "refereeing"}
DOCS = {"財務報告/會議記錄", "各級賽事規則", "相關檔案下載", "相關檔案文件下載", "亞足聯相關規定", "國際足總相關規定", "足協行事曆", "裁判回流架構", "中華足協相關規定", "下載區", "足協規章"}

def has(t, words): return re.search(words, t) is not None

def notice_type_general(t):
    if has(t, "採購|招標|標案|決標|勞務|財物"): return "tender"
    if has(t, "選舉|會員大會|理監事|候選|會員代表"): return "election"
    if has(t, "紀律|處分|懲處"): return "discipline"
    if has(t, "徵才|招募|遴選|甄選|約聘|職缺|人員"): return "jobs"
    if has(t, "紅黃牌|停賽|累計"): return "cards"
    if has(t, "賽程|異動|延期|延賽|改期|順延"): return "schedule"
    return "general"

def notice_type_cup(t):
    if has(t, "抽籤|分組"): return "draw"
    if has(t, "報名|參賽隊伍|資格審查"): return "entries"
    if has(t, "異動|更改|變更|延期|延賽|調整|順延|停賽"): return "change"
    if has(t, "規程|辦法|規則|競賽章程"): return "rules"
    if has(t, "賽程|日程|時間表|秩序冊"): return "schedule"
    if has(t, "直播|轉播|連結|網址"): return "links"
    return "general"

def news_category(t):
    if has(t, "女足|女子|木蘭"): return "women" if not has(t, r"U-?\d\d|青年|青少年|少年|學童") else "youth"
    if has(t, r"U-?\d\d|青年|青少年|少年|學童|五人制"): return "youth"
    if has(t, "聯賽|企甲|乙級"): return "leagues"
    if has(t, "男足|男子|國家隊|代表隊"): return "men"
    if has(t, "教練|裁判|講習|草根|足球節"): return "development"
    return "association"

TEAM_NOTICE = "名單|集訓|賽程|轉播|直播|購票|票務|徵召|報到|說明會|甄選|選拔|檢測|公告|延期|異動"

def doc_type(p):
    s, t, u = p["section"], p["title"], p["section_url"]
    if s == "財務報告/會議記錄": return "minutes" if has(t, "會議|紀錄|記錄") else "finance"
    if s == "各級賽事規則": return "competition"
    if s == "亞足聯相關規定": return "afc"
    if s == "國際足總相關規定": return "fifa"
    if s == "足協行事曆": return "calendar"
    if s in ("中華足協相關規定", "足協規章"): return "statutes"
    if s == "裁判回流架構": return "referees"
    if "/lotg/" in p["url"] and has(t, "規則"): return "laws"
    if "coach" in u: return "coaches"
    if "judge" in u: return "referees"
    return "forms"

def tags(**kw): return {"teams": kw.get("teams", []), "competitions": kw.get("competitions", []), "clubs": [], "topics": kw.get("topics", [])}

def classify(p):
    """kind, notice_type or category, tags"""
    s, t = p["section"], p["title"]
    if s in NEWS: return "news", news_category(t), tags()
    if s in TEAMS:
        team = TEAMS[s]
        if has(t, TEAM_NOTICE):
            nt = "schedule" if has(t, "賽程|轉播|直播|延期|異動") else "general" if has(t, "購票|票務") else "squad"
            return "notice", nt, tags(teams=[team], topics=["tickets"] if nt == "general" else [])
        cat = "women" if team == "women" else "men" if team == "men" else "youth"
        return "news", cat, tags(teams=[team])
    if s in COMPS:
        cid = COMPS[s]
        league = next(c for c in competitions if c["id"] == cid)["kind"] == "league"
        return "notice", (notice_type_general(t) if league else notice_type_cup(t)), tags(competitions=[cid])
    if s in COURSES: return "notice", "course", tags(topics=[COURSES[s]])
    if s == "增能教育課程": return "notice", "course", tags(topics=["refereeing" if "judge" in p["section_url"] else "coaching"])
    if s == "人才招募": return "notice", "jobs", tags(topics=["jobs"])
    if s == "紀律處分公告": return "notice", "discipline", tags(topics=["discipline"])
    if s == "安全保障": return "notice", "safeguarding", tags(topics=["safeguarding"])
    if s in ("國際裁判",): return "news", "development", tags(topics=["refereeing"])
    if s in ("足球節", "草根獎", "基層賽事公告"): return "notice", "general", tags(topics=["grassroots"])
    if s == "足協公告":
        nt = notice_type_general(t)
        topic = {"tender": ["tenders"], "election": ["elections"], "discipline": ["discipline"], "jobs": ["jobs"]}.get(nt, [])
        return "notice", nt, tags(topics=topic)
    UNKNOWN.add(s)
    return "notice", "general", tags()

# ---------- Copied text and files → model blocks ----------
KIND = {"pdf": "pdf", "doc": "doc", "docx": "doc", "odt": "doc", "xls": "xls", "xlsx": "xls", "ods": "xls", "ppt": "ppt", "pptx": "ppt", "zip": "zip", "rar": "zip", "7z": "zip", "jpg": "image", "jpeg": "image", "png": "image"}

def files_of(p):
    out = []
    for a in p["attachments"]:
        if not a.get("saved"): continue
        name = Path(a["saved"]).name
        out.append({"src": f"media/files/{p['id']}/{name}", "name": a["name"] or name, "kind": KIND.get(name.rsplit(".", 1)[-1].lower(), "other"),
                    "bytes": a.get("bytes"), "lang": "zh", "legacy_url": a["url"].replace(" ", "%20"), "source": a["saved"]})
    return out

def blocks_of(p, files):
    url_to_file = {f["legacy_url"]: f["src"] for f in files} | {f["legacy_url"].replace("%20", " "): f["src"] for f in files}
    images = {u: i for i, u in enumerate(p["images"])}
    out = []
    def relink(text):
        # Links to staff's own computers (file:///G:/…, file://nas02/…) can't work on the web: keep the words, drop the link.
        text = re.sub(r"\[([^\]]+)\]\((?!https?://|mailto:)[^)]*\)", r"\1", text)
        return re.sub(r"\]\((https?://[^)]+)\)", lambda m: f"]({url_to_file.get(m.group(1), m.group(1))})", text)
    for b in p["blocks"]:
        if b["type"] == "image":
            src = SCRAPED / "images/posts" / str(p["id"]) / safe_name(b["src"])
            if b["src"] not in images or not src.exists(): continue
            out.append({"type": "image", "image": {"src": f"media/posts/{p['id']}/{images[b['src']] + 1}.webp", "source": str(src.relative_to(SCRAPED))}})
        elif b["type"] in ("p", "h"): out.append(b | {"text": relink(b["text"])})
        elif b["type"] == "list": out.append(b | {"items": [relink(x) for x in b["items"]]})
        elif b["type"] == "table": out.append({"type": "table", "rows": [[relink(c) for c in r] for r in b["rows"]]})
        elif b["type"] == "video": out.append(b)
    return out

# ---------- Children ----------
# Youth age groups and school football. Stories about them name and picture children, so (PLAN.md):
# a youth story shows its title only, and no post about youth or grassroots football shows photos.
YOUTH = re.compile(r"U-?(?:[5-9]|1\d|20)(?!\d)|青少年|少年|學童|青年盃|青年聯賽|國小|國中|幼兒|兒童|親子")
YOUTH_TEAMS = {"men-u20", "men-u17", "men-u15", "women-u20", "women-u17", "women-u15"}
YOUTH_COMPS = {"schoolchildrens-cup", "juvenile-cup", "adolescent-cup", "youth-cup", "youth-league"}
# Names that must never appear (same list as tools/check_site.py): the former president and young players named in old headlines.
NEVER = ("張璨", "宋霽展", "張羽忻", "林景泰", "王竑")
# Withheld posts still show their title, so these, whose titles name a young player or a person in a disciplinary case, are left out entirely.
# Found by reading every withheld title on 19 December 2026; re-read the list after each new copy.
NAMED_IN_TITLE = {7859, 7902, 7872, 7868, 7837}

def youthful(p, tg):
    return bool(YOUTH.search(p["title"])) or bool(set(tg["teams"]) & YOUTH_TEAMS) or bool(set(tg["competitions"]) & YOUTH_COMPS) or "grassroots" in tg["topics"]

# ---------- Import ----------
UNKNOWN, left_out, report = set(), [], {}
parsed = sorted((json.loads(f.read_text()) for f in (SCRAPED / "posts-parsed").glob("*.json")), key=lambda p: (p["date"], p["id"]), reverse=True)
for p in parsed:
    pid = p["id"]
    if pid in NAMED_IN_TITLE:
        left_out.append(f"{pid} (names a person in the title)")
        if pid in by_post: posts.remove(by_post.pop(pid))
        continue
    if p["flag"] == "former-president":
        old = by_post.get(pid)
        if old and "張璨" not in json.dumps(old, ensure_ascii=False):
            continue  # already in the demo in an edited version without him: keep that version as it is
        left_out.append(f"{pid} {p['title']}")
        if old: posts.remove(by_post.pop(pid))
        continue
    files = [] if p["flag"] else files_of(p)
    legacy = {"id": pid, "url": p["url"], "section": p["section"]}
    if p["section"] in DOCS:
        d = by_doc.get(str(pid))
        if not d:
            d = {"id": str(pid), "type": doc_type(p), "title": T(p["title"]), "date": p["date"], "year": int(p["date"][:4]), "files": [], "current": True,
                 "tags": tags(), "translation": "none", "origin": "real"}
            documents.append(d); by_doc[d["id"]] = d
        d["files"] = [f for f in files if f["kind"] != "image"] or d["files"]
        d["legacy"] = d.get("legacy", {}) | legacy
        report[f"document:{d['type']}"] = report.get(f"document:{d['type']}", 0) + 1
        continue
    kind, sub, tg = classify(p)
    text = json.dumps(p["blocks"], ensure_ascii=False)
    if not p["flag"] and (any(n in text for n in NEVER) or (kind == "news" and YOUTH.search(p["title"]))): p["flag"] = "youth-names"
    if p["flag"]: files = []
    body = [] if p["flag"] else blocks_of(p, files)
    if youthful(p, tg): body = [b for b in body if b["type"] != "image"]; files = [f for f in files if f["kind"] != "image"]
    old = by_post.get(pid)
    if old:  # already in the demo: keep its translated title, story text and tags; fill in what was missing
        for k in ("teams", "competitions", "topics"):
            old["tags"][k] = list(dict.fromkeys(old["tags"][k] + tg[k]))
        if not old["body"]["zh"] and not p["flag"]: old["body"]["zh"] = body
        if not old["attachments"]: old["attachments"] = files
        old["legacy"] = old.get("legacy", {}) | legacy
        if p["flag"]: old["withheld"] = p["flag"]
        rec = old
    else:
        rec = {"id": pid, "kind": kind, "date": p["date"], "title": T(p["title"]), "body": {"zh": body, "en": None}, "gallery": [], "attachments": files,
               "tags": tg, "featured": False, "translation": "none", "origin": "real", "legacy": legacy}
        rec["category" if kind == "news" else "notice_type"] = sub
        if kind == "news" and not p["flag"]:
            first = next((b for b in body if b["type"] == "image"), None)
            if first:
                rec["image"] = first["image"]; body.remove(first)
        if p["flag"]: rec["withheld"] = p["flag"]
        posts.append(rec); by_post[pid] = rec
    report[f"{rec['kind']}:{rec.get('notice_type') or rec.get('category')}"] = report.get(f"{rec['kind']}:{rec.get('notice_type') or rec.get('category')}", 0) + 1
    if p["flag"]: report[f"withheld:{p['flag']}"] = report.get(f"withheld:{p['flag']}", 0) + 1

posts.sort(key=lambda p: (p["date"], p["id"]), reverse=True)
for name, data in (("posts.json", posts), ("documents.json", documents), ("competitions.json", competitions)):
    (C / name).write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n")
(SCRAPED / "posts-left-out.txt").write_text("Left out: about the former president, or a person named in the title (PLAN.md)\n" + "\n".join(left_out) + "\n")
print(f"{len(parsed)} copied posts read; content now has {len(posts)} posts and {len(documents)} documents")
for k, v in sorted(report.items()): print(f"  {k:32} {v}")
print(f"  left out (former president, or named in title): {len(left_out)}  → scraped-data/posts-left-out.txt")
if UNKNOWN: print("  sections with no rule (filed as general notices):", ", ".join(sorted(UNKNOWN)))
