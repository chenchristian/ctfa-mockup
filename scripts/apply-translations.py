"""
Applies the English in translations/ to content/, and checks it against the glossary.

    translations/headlines-*.json   {post id: English headline}
    translations/summaries-*.json   {post id: English summary}
    translations/documents-*.json   {document id: English title}

    python3 scripts/apply-translations.py

Records that were "none" become "machine": written by a translation tool (here, Claude) and not yet checked by a person.
The check: every glossary name found in the Chinese (club, competition, country, venue, county, team) must appear in the English as the glossary has it.
"""
import json, re
from pathlib import Path

HERE = Path(__file__).resolve().parent.parent
C, T = HERE / "content", HERE / "translations"
load = lambda f: json.loads((C / f).read_text())
posts, docs, glossary = load("posts.json"), load("documents.json"), load("glossary.json")
by_post, by_doc = {str(p["id"]): p for p in posts}, {d["id"]: d for d in docs}
# Names that are also everyday phrases (亞洲盃資格賽 is the men's competition but also part of the U17 women's one) aren't checked.
GENERIC = {"亞洲盃資格賽", "亞足聯女子亞洲盃"}
NAMES = [g for g in glossary if g["kind"] in ("club", "competition", "nation", "venue", "place", "team") and g["zh"] not in GENERIC]

def gather(prefix):
    out = {}
    for f in sorted(T.glob(f"{prefix}-*.json")): out.update(json.loads(f.read_text()))
    return out

def check(zh, en, where, problems):
    text = zh
    for g in NAMES:  # longest first, as the glossary is sorted
        if g["zh"] in text:
            text = text.replace(g["zh"], "\0")
            if g["en"].lower() not in en.lower():
                problems.append(f"{where}: 「{g['zh']}」 should be “{g['en']}” in: {en}")

problems, n = [], {"headlines": 0, "summaries": 0, "documents": 0}
for pid, en in gather("headlines").items():
    p = by_post.get(pid)
    if not p: problems.append(f"post {pid}: not in content"); continue
    p["title"]["en"] = en; n["headlines"] += 1
    if p["translation"] == "none": p["translation"] = "machine"
    check(p["title"]["zh"], en, f"post {pid}", problems)
for pid, en in gather("summaries").items():
    p = by_post.get(pid)
    if not p: problems.append(f"post {pid}: not in content"); continue
    p["summary"] = {"zh": (p.get("summary") or {}).get("zh") or p["title"]["zh"], "en": en}; n["summaries"] += 1
for did, en in gather("documents").items():
    d = by_doc.get(did)
    if not d: problems.append(f"document {did}: not in content"); continue
    d["title"]["en"] = en; n["documents"] += 1
    if d["translation"] == "none": d["translation"] = "machine"
    check(d["title"]["zh"], en, f"document {did}", problems)

(C / "posts.json").write_text(json.dumps(posts, ensure_ascii=False, indent=1) + "\n")
(C / "documents.json").write_text(json.dumps(docs, ensure_ascii=False, indent=1) + "\n")
left = {"headlines": sum(p["title"]["en"] is None for p in posts), "summaries": sum(p["kind"] == "news" and not p["body"]["en"] and not p.get("summary") for p in posts), "documents": sum(d["title"]["en"] is None for d in docs)}
print("applied:", ", ".join(f"{v} {k}" for k, v in n.items()), "| still without English:", ", ".join(f"{v} {k}" for k, v in left.items()))
print(f"glossary check: {len(problems)} to look at" + ("".join(f"\n  {x}" for x in problems[:60])))
