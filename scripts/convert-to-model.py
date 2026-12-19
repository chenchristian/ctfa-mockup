"""
One-time move (19 December 2026): rewrote the mockup's old data files (src/data/) as the content model's collections (content/).
After this, content/ is the only source of the site's content, the way the CMS will be later.
Run from the repository root: python3 scripts/convert-to-model.py   then   node scripts/check-content.ts
"""
import json, re
from pathlib import Path

import subprocess
# The old files were removed after the move; they're read from the last commit that had them.
OLD = "e7b003c"
OUT = Path("content")
OUT.mkdir(exist_ok=True)
L = lambda f: json.loads(subprocess.run(["git", "show", f"{OLD}:src/data/{f}"], capture_output=True, check=True).stdout)

def slug(s):
    s = s.lower().replace("’", "").replace("'", "")
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")

def T(zh, en=None):
    return {"zh": zh, "en": en}

def post_id(url):
    return int(re.search(r"/(\d+)-[^/]*\.html", url).group(1))

def p_blocks(paras):
    return [{"type": "p", "text": t} for t in paras]

# ---------- settings ----------
site = L("site.json")
SOCIAL = [  # from Social.astro
    ("facebook", "https://www.facebook.com/ChineseTaipeiFootballAssociation/", "Facebook"),
    ("instagram", "https://www.instagram.com/ctfa.football/", "Instagram"),
    ("youtube", "https://www.youtube.com/channel/UCkwIUUfDMVdF2gkWzu8Ashw", "YouTube"),
]
settings = {
    "name": site["name"] | {},
    "short": site["short"],
    "contact": {"address": T(site["contact"]["address_zh"]), "phone": site["contact"]["phone"], "email": site["contact"]["email"]},
    "snapshot": site["snapshot"],
    "social": [{"network": n, "url": u, "label": T(f"中華足協 {name}", f"CTFA on {name}")} for n, u, name in SOCIAL],
    "links": {"registration": site["links"]["registration"], "tickets": site["links"]["tickets"], "tv": "https://www.youtube.com/@CTFATV/streams"},
    "demo_now": site["demo_now"],
}

# ---------- posts ----------
news, notices = L("news.json"), L("notices.json")
REPORT_OF = {8491: "women-2026-09-21", 8479: "women-2026-09-17", 8471: "women-2026-09-14", 8426: "women-2026-11-28", 8200: "men-2026-03-31", 8192: "men-2026-03-31", 8185: "women-2026-03-19", 8169: "women-2026-03-14", 8164: "women-2026-03-10", 8159: "women-2026-03-07", 8156: "women-2026-03-04"}
posts, by_id = [], {}
HELD = [8479, 8491]  # from the old scripts/sync-data.mjs

def tags(**kw):
    return {"teams": kw.get("teams", []), "competitions": kw.get("competitions", []), "clubs": [], "topics": []}

for n in news:
    p = {"id": n["id"], "kind": "news", "category": n["category"], "date": n["date"], "title": n["title"],
         "body": {"zh": p_blocks(n["body"]["zh"]), "en": p_blocks(n["body"]["en"]) if n["body"]["en"] else None},
         "gallery": [], "attachments": [], "tags": tags(), "featured": False, "translation": "machine", "origin": n["status"],
         "legacy": {"id": n["id"]} | ({"url": n["source"]} if n["source"] else {})}
    if n.get("image"):
        p["image"] = {"src": n["image"]} | ({"width": n["width"], "height": n["height"]} if n.get("width") else {})
    if n["id"] in HELD:  # marked ©AINAGOC (Asian Games organisers): kept off the site until CTFA confirms it may be used
        p["image"] = {"src": f"photos/{n['id']}.webp", "credit": "©AINAGOC", "held": True}
    if n["id"] in REPORT_OF:
        p["match"] = REPORT_OF[n["id"]]
    posts.append(p); by_id[n["id"]] = p

for n in notices:
    p = {"id": n["id"], "kind": "notice", "notice_type": n["type"], "date": n["date"], "title": n["title"], "body": {"zh": [], "en": None},
         "gallery": [], "attachments": [], "tags": tags(), "featured": False, "translation": "machine", "origin": n["status"],
         "legacy": {"id": n["id"]} | ({"url": n["source"]} if n["source"] else {})}
    posts.append(p); by_id[n["id"]] = p

others = L("other-teams.json")
for o in others:
    for u in o["updates"]:
        pid = post_id(u["source"])
        if pid in by_id:
            by_id[pid]["tags"]["teams"].append(o["id"])
            continue
        p = {"id": pid, "kind": "notice", "notice_type": "squad", "date": u["date"], "title": u["title"], "body": {"zh": [], "en": None},
             "gallery": [], "attachments": [], "tags": tags(teams=[o["id"]]), "featured": False, "translation": "machine", "origin": "real",
             "legacy": {"id": pid, "url": u["source"]}}
        posts.append(p); by_id[pid] = p

cup = L("tournament.json")
CUP = "schoolchildrens-cup"
for u in cup["updates"]:
    assert u["id"] not in by_id, u["id"]
    p = {"id": u["id"], "kind": "notice", "notice_type": u["type"], "date": u["date"], "title": u["title"], "body": {"zh": [], "en": None},
         "gallery": [], "attachments": [], "tags": tags(competitions=[CUP]), "featured": False, "translation": "machine", "origin": "real",
         "legacy": {"id": u["id"], "url": u["source"]}}
    posts.append(p); by_id[u["id"]] = p

# ---------- documents ----------
documents = []
for d in L("documents.json"):
    documents.append({"id": d["id"], "type": d["type"], "title": d["title"], "date": d["date"], **({"year": int(d["date"][:4])} if d["date"] else {}),
                      "files": [], "current": True, "tags": tags(), "translation": "machine", "origin": d["status"], "legacy": {"url": d["source"]}})
for s in L("safety.json"):
    documents.append({"id": str(s["id"]), "type": f"safety-{s['kind']}", "title": s["title"], "date": s["date"], "files": [], "current": True,
                      "tags": tags(), "translation": "machine", "origin": "real", "legacy": {"id": s["id"], "url": s["source"]}})

# ---------- venues ----------
venues = [{"id": v["id"], "name": v["name"], "origin": "real"} for v in L("venues.json")]
cup_venues = []
for v in cup["venues"]:
    vid = slug(v["name"]["en"])
    venues.append({"id": vid, "name": v["name"], "address": T(v["address"]), "origin": "real"})
    cup_venues.append(vid)

# ---------- clubs ----------
CLUB_CODES = {"Attackers": "ATK", "Hang Yuan": "HYU", "AC Taipei": "ACT", "Tainan TSG": "TSG", "Leopard Cat": "LEO", "Futuro": "FUT", "Taipower": "TPC", "Rock": "ROC", "Blue Whale": "BWH", "Sakura": "SAK", "Bravo": "BRV", "Hualien": "HUA", "Valkyrie": "VAL"}
clubs_raw = L("clubs.json")
clubs = []
for c in clubs_raw:
    rec = {"id": c["id"], "name": c["name"], "short": c["short"], "code": CLUB_CODES.get(c["short"]["en"], c["short"]["en"][:3].upper()), "city": c["city"],
           "social": [], "translation": "machine", "origin": c["status"]}
    if c["crest"]:
        rec["crest"] = {"src": c["crest"]}
    clubs.append(rec)

# ---------- teams (nations, schools, others) ----------
CODES = {"Sri Lanka": "SRI", "Vietnam": "VIE", "Kyrgyzstan": "KGZ", "Japan": "JPN", "India": "IND", "China": "CHN", "North Korea": "PRK", "Thailand": "THA", "South Africa": "RSA", "Papua New Guinea": "PNG", "Ecuador": "ECU", "South Korea": "KOR", "Northern Mariana Islands": "NMI", "Macau": "MAC", "Bhutan": "BHU", "Singapore": "SGP", "Cambodia": "CAM", "Laos": "LAO", "Uzbekistan": "UZB", "Iran": "IRN", "Australia": "AUS"}
teams, team_by_zh = [], {}

def team_ref(name, kind, flag=None):
    key = (kind, name["zh"])
    if key in team_by_zh:
        t = team_by_zh[key]
        if flag and "flag" not in t: t["flag"] = flag
        return t["id"]
    base = slug(name["en"]) + ("-es" if kind == "school" else "")
    tid, i = base, 2
    while any(t["id"] == tid for t in teams):
        tid, i = f"{base}-{i}", i + 1
    t = {"id": tid, "kind": kind, "name": name, "origin": "real"}
    if kind == "nation" and name["en"] in CODES: t["code"] = CODES[name["en"]]
    if flag: t["flag"] = flag
    teams.append(t); team_by_zh[key] = t
    return tid

# ---------- people ----------
people = []
def person(pid, name, **kw):
    base, i = pid, 2
    while any(p["id"] == pid for p in people):
        pid, i = f"{base}-{i}", i + 1
    rec = {"id": pid, "name": name, "name_confirmed": kw.pop("name_confirmed", False), "roles": kw.pop("roles"), "translation": kw.pop("translation", "machine"), "origin": kw.pop("origin", "real")} | kw
    people.append(rec)
    return pid

for li, l in enumerate(L("leaders.json")):
    for n in l["names"]:
        person(f"leader-{len([p for p in people if p['id'].startswith('leader-')]) + 1:02d}", T(n), name_confirmed=True, translation="none",
               roles=[{"role": "leader", "title": l["role"], "group": "board"}])

refs = L("referees.json")
for g in refs["groups"]:
    for n in g["people"]:
        person(slug(n["en"]), n, name_confirmed=True, translation="official", roles=[{"role": "referee", "title": g["name"]}],
               referee={"grade": g["name"]}, legacy={"sources": [refs["source"]]})

# ---------- national teams ----------
national_raw = L("national-teams.json")
national_teams = []
order = 0
for t in national_raw:
    order += 1
    coach = person(slug(t["coach"]), T(t["coach"], t["coach"]), translation="official", roles=[{"role": "coach", "title": T("總教練", "Head coach"), "group": t["id"]}])
    players = []
    for pl in t["squad"]:
        pid = person(slug(pl["name"]["en"]), pl["name"], name_confirmed=pl["zh_confirmed"], translation="checked", origin=pl["status"],
                     roles=[{"role": "player", "group": t["id"]}], player={k: v for k, v in {"position": pl["position"], "club": pl["club"]}.items() if v})
        players.append({"person": pid, "number": pl["number"]})
    national_teams.append({"id": t["id"], "order": order, "group": "senior", "gender": t["id"], "name": t["name"], "coach": coach, "staff": [],
                           "squad": {"name": t["squad_note"], "players": players}, "origin": "real", "legacy": {"sources": t["sources"]}})
for o in others:
    order += 1
    gender = "women" if o["id"].startswith("women") else "men"
    rec = {"id": o["id"], "order": order, "group": "futsal" if o["group"] == "futsal" else "youth", "gender": gender, "name": o["name"], "staff": [], "origin": o["status"]}
    age = re.search(r"u\d+", o["id"])
    if age: rec["age"] = age.group(0).upper()
    if o["coach"]:
        rec["coach"] = person(slug(o["coach"]["en"]), o["coach"], translation="official", roles=[{"role": "coach", "title": T("總教練", "Head coach"), "group": o["id"]}])
    national_teams.append(rec)

# ---------- competitions ----------
comps_raw = L("competitions.json")
LEAGUE = {"men": ("premier-league", "men"), "mulan": ("mulan-league", "women")}
competitions = []
for c in comps_raw:
    cid, gender = LEAGUE[c["id"]]
    competitions.append({"id": cid, "kind": "league", "organiser": "ctfa", "gender": gender, "format": "11", "name": c["name"], "origin": "real", "legacy": {"url": c["source"]}})
for c in L("cups.json"):
    cid = slug(c["name"]["en"].replace("National ", "", 1))
    competitions.append({"id": cid, "kind": "cup", "organiser": "ctfa", "gender": "mixed", "age": c["age"], "format": "11", "name": c["name"], "origin": "real", "legacy": {"url": c["source"]}})
assert any(c["id"] == CUP for c in competitions)

intl = {}
def intl_comp(name, gender):
    cid = slug(name["en"])
    if cid in intl:
        if intl[cid]["gender"] != gender: intl[cid]["gender"] = "mixed"
        return cid
    en = name["en"]
    org = "afc" if "AFC" in en or "Asian" in en else "fifa" if "FIFA" in en or "World Cup" in en else "eaff" if "EAFF" in en or "E-1" in en else "other"
    intl[cid] = {"id": cid, "kind": "international", "organiser": org, "gender": gender, "format": "futsal" if "futsal" in en.lower() else "11", "name": name, "origin": "real"}
    return cid

# ---------- seasons and matches ----------
seasons, matches = [], []
for c in comps_raw:
    cid, _ = LEAGUE[c["id"]]
    seasons.append({"id": f"{cid}-2026-27", "competition": cid, "name": T(c["season"], c["season"]), "current": True,
                    "teams": [x["id"] for x in clubs_raw if x["competition"] == c["id"]], "stages": [{"id": "regular", "name": T("例行賽", "Regular season"), "kind": "league"}],
                    "divisions": [], "days": [], "venues": [],
                    "rules": {"win": 3, "draw": 1, "loss": 0, "tiebreak": ["points", "head-to-head-points", "head-to-head-gd", "gd", "goals"]}, "deductions": [], "origin": "real", "legacy": {"url": c["source"]}})

for m in L("matches.json"):
    cid, _ = LEAGUE[m["competition"]]
    rec = {"id": str(m["id"]), "competition": cid, "season": f"{cid}-2026-27", "number": m["number"], "kickoff": m["kickoff"], "time_confirmed": m["time_confirmed"],
           "date_precision": "time", "home": {"kind": "club", "id": m["home"]}, "away": {"kind": "club", "id": m["away"]}, "state": m["state"], "score": m["score"],
           "watch": [], "origin": m["status"], "legacy": {"id": m["id"]}}
    if m["venue"]: rec["venue"] = m["venue"]
    if m["video"]: rec["video"] = m["video"]
    matches.append(rec)

for m in L("national-matches.json"):
    opp = team_ref(m["opponent"]["name"], "nation", m["opponent"].get("flag"))
    us, them = {"kind": "national", "id": m["team"]}, {"kind": "team", "id": opp}
    home = m["side"] == "home"
    score = m["score"] and (m["score"] if home else [m["score"][1], m["score"][0]])
    rec = {"id": m["id"], "competition": intl_comp(m["competition"], m["team"]), "kickoff": m["kickoff"], "time_confirmed": True, "date_precision": "time",
           "city": m["city"], "home": us if home else them, "away": them if home else us, "state": m["state"], "score": score,
           "watch": [{"label": T(w["name"], w["name"]), "url": w["url"]} for w in m["watch"]], "origin": m["status"], "legacy": {"sources": m["sources"]}}
    if m["note"] == "aet": rec["after_extra_time"] = True
    elif m["note"]: raise SystemExit(f"unexpected note {m['note']}")
    if m["id"] in REPORT_OF.values():
        rec["story"] = next(k for k, v in REPORT_OF.items() if v == m["id"])
    matches.append(rec)

for o in others:
    gender = "women" if o["id"].startswith("women") else "men"
    for i, r in enumerate(o["results"]):
        opp = team_ref(r["opponent"], "nation" if r["opponent"]["en"] in CODES else "other")
        matches.append({"id": f"{o['id']}-{r['month']}-{i + 1}", "competition": intl_comp(r["competition"], gender), "kickoff": f"{r['month']}-01T00:00+08:00",
                        "time_confirmed": False, "date_precision": "month", "home": {"kind": "national", "id": o["id"]}, "away": {"kind": "team", "id": opp},
                        "state": "finished", "score": r["score"], "watch": [], "origin": "real"})

# Schoolchildren's Cup finals
divisions = []
for d in cup["divisions"]:
    groups = [{"id": g["name"], "teams": [team_ref(t, "school") for t in g["teams"]]} for g in d["groups"]]
    divisions.append({"id": d["id"], "name": d["name"], "groups": groups})
    names = {json.dumps(t, ensure_ascii=False) for g in d["groups"] for t in g["teams"]}
    for m in d["matches"]:
        side = lambda t: {"kind": "team", "id": team_ref(t, "school")} if json.dumps(t, ensure_ascii=False) in names else {"kind": "placeholder", "label": t}
        rec = {"id": f"{CUP}-2026-{d['id']}-{m['no']}", "competition": CUP, "season": f"{CUP}-2026", "division": d["id"], "stage": m["stage"], "number": m["no"],
               "kickoff": f"{m['date']}T{m['time']}+08:00", "time_confirmed": True, "date_precision": "time", "pitch": m["pitch"],
               "home": side(m["home"]), "away": side(m["away"]), "state": "scheduled", "score": None, "watch": [], "origin": cup["status"]}
        if m["group"]: rec["group"] = m["group"]
        matches.append(rec)
seasons.append({"id": f"{CUP}-2026", "competition": CUP, "name": cup["name"], "current": True, "teams": sorted({t for d in divisions for g in d["groups"] for t in g["teams"]}),
                "stages": [], "divisions": divisions, "days": cup["days"], "venues": cup_venues, "deductions": [], "origin": cup["status"], "legacy": {"url": cup["source"]}})

# The sample match (invented; see the old src/lib/sample-match.ts)
EVENTS = [(23, 1, "goal", 9, None), (41, 0, "card", 6, None), (58, 0, "goal", 10, None), (66, 1, "sub", 11, 17), (70, 0, "sub", 8, 14), (74, 1, "card", 4, None), (83, 0, "goal", 7, None)]
LINEUPS = [("4-3-3", [1, 2, 5, 4, 3, 6, 8, 10, 7, 9, 11], [12, 13, 14, 15, 16, 18, 19]), ("4-4-2", [1, 2, 4, 5, 3, 7, 6, 8, 11, 9, 10], [12, 13, 14, 15, 17, 20, 21])]
sides = ["home", "away"]
report = {s: {"formation": f, "starting": [{"player": f"#{n}", "number": n} for n in start], "bench": [{"player": f"#{n}", "number": n} for n in bench]} for s, (f, start, bench) in zip(sides, LINEUPS)}
report["events"] = []
for m_, s, k, no, on in EVENTS:
    e = {"minute": m_, "side": sides[s], "type": {"goal": "goal", "card": "yellow", "sub": "sub"}[k], "player": f"#{on if k == 'sub' else no}"}
    if k == "sub": e["off"] = f"#{no}"
    report["events"].append(e)
score = [sum(1 for e in EVENTS if e[2] == "goal" and e[1] == s) for s in (0, 1)]
matches.append({"id": "sample", "competition": "premier-league", "season": "premier-league-2026-27", "kickoff": "2026-11-28T19:00+08:00", "time_confirmed": True,
                "date_precision": "time", "venue": "fu-jen", "home": {"kind": "club", "id": "hang-yuan"}, "away": {"kind": "club", "id": "leopard-cat"},
                "state": "finished", "score": score, "report": report, "watch": [], "origin": "sample"})
competitions += list(intl.values())

# ---------- courses ----------
# INVENTED (was in LearnPage.astro), so an open course can be shown: every real licence course had stopped taking entries on the demo date.
courses = [{"id": 0, "role": "coach", "kind": "licence", "level": T("CTFA D級", "CTFA D License"), "title": T("CTFA D級教練講習", "Coach, CTFA D License"),
            "city": T("新北市", "New Taipei"), "venue": T("示範場地", "Sample venue"), "start": "2027-01-15", "end": "2027-01-17", "deadline": "2026-12-31",
            "seats": 24, "fee": 1500, "who": T("年滿20歲，高中以上畢業", "Aged 20 or over, high school graduate"), "signup": "https://ctfaid.ctfa.com.tw/",
            "cancelled": False, "origin": "sample"}]
for c in L("courses.json"):
    rec = {"id": c["id"], "role": c["role"], "kind": "licence", "level": c["level"], "title": T(c["title_zh"]), "cancelled": c["cancelled"], "posted": c["posted"],
           "notice": c["id"], "origin": c["status"], "legacy": {"url": c["source"]}}
    if c["city"].get("zh"): rec["city"] = c["city"]
    for k in ("venue", "who", "start", "end", "deadline", "seats", "fee"):
        if c.get(k) is not None: rec[k] = c[k]
    courses.append(rec)
for c in L("cpd.json"):
    rec = {"id": c["id"], "role": c["role"], "kind": "cpd", "title": c["title"], "city": c["city"], "cancelled": c["cancelled"], "notice": c["id"],
           "origin": c["status"], "legacy": {"url": c["source"]}}
    for k in ("venue", "who", "start", "end", "deadline", "seats", "fee", "hours"):
        if c.get(k) is not None: rec[k] = c[k]
    courses.append(rec)

# ---------- committees, homepage ----------
committees = [{"id": c["id"], "kind": "local", "name": c["name"], "city": c["city"], "members": [], "origin": c["status"]} for c in L("committees.json")]

photo8156 = by_id[8156]["image"]
hero = [{"id": "next-match", "order": 1, "active": True, "kind": "next-match",
         "image": {"src": photo8156["src"], "alt": T("中華女足於女子亞洲盃與日本隊爭頂", "Chinese Taipei’s goalkeeper punches clear against Japan at the Women’s Asian Cup")}}]
for i, sid in enumerate([8426, 8366, 8326]):
    hero.append({"id": f"story-{sid}", "order": i + 2, "active": True, "kind": "story", "story": sid})

partners = [{"id": p["id"], "name": p["name"], "url": p["url"], "logo": {"src": p["image"], "width": p["width"], "height": p["height"]}, "order": i + 1, "active": True}
            for i, p in enumerate(L("partners.json"))]

files = {"settings": settings, "hero-slides": hero, "partners": partners, "posts": posts, "documents": documents, "pages": [], "venues": venues, "clubs": clubs,
         "teams": teams, "people": people, "national-teams": national_teams, "competitions": competitions, "seasons": seasons, "matches": matches,
         "courses": courses, "committees": committees, "events": [], "places-to-play": []}
for name, data in files.items():
    (OUT / f"{name}.json").write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n")
    print(f"{name:16} {1 if isinstance(data, dict) else len(data)}")
