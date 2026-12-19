# Content model

Every kind of content on the site and what it holds. 19 December 2026.

- **Now:** each collection is a JSON file in `content/`, and the mockup reads only those.
- **Later:** each becomes a collection in the CMS with the same fields, and the CMS's editing screens are built from them. If the design changes during CTFA's review, only this model changes, and the back end hasn't been built yet.

| File | What it is |
|---|---|
| [src/content-model/schema.ts](src/content-model/schema.ts) | The exact rules, in code. Every record is checked against them |
| [content/](content/) | **The content itself**, one file per collection. Edit these to change what the site shows |
| [src/lib/data.ts](src/lib/data.ts) | The only file pages get content from. When the CMS arrives, only its top part changes |
| `npm run check:content` | Checks every record and every link between records, and refreshes [the examples](src/content-model/examples/) |

## Rules for every collection

- **Two languages.** Chinese is required; English can be empty until it's translated. `translation` says where the English came from: `none`, `machine`, `checked` (a person read it) or `official` (CTFA's own spelling).
- **`origin`**: `real` or `sample`. Every `sample` record must be gone before launch.
- **`legacy`**: the old site's id and address. Used to check the migration and set up redirects. Never shown.
- **Nothing is stored twice.** League tables, a team's record, "next match", a club's list of matches: the site works these out from matches and seasons. Staff can't type a table that disagrees with the results.
- **Times** carry their time zone (`2026-12-07T19:00+08:00` in Taiwan; a match in Bangkok is `+07:00`), so they show correctly everywhere.
- **Players of any age** may be stored, since CTFA allows anything public on its site (19 December 2026). Whether the real site shows under-18 names is CTFA's decision.

## The 18 collections

### Site-wide
| Collection | Holds | Was (before 19 Dec) |
|---|---|---|
| **settings** (one record) | Name, contact details, social accounts, Registration System, tickets and CTFA TV links | `site.json`, and the social links coded into `Social.astro` |
| **heroSlides** | Homepage slides: kind (next match, story, custom), order, on/off, start and end dates, photo, headline, button | The 3 stories coded into `Hero.astro` |
| **partners** | Name, logo, link, tier, order, on/off | `partners.json` |

### News and documents
| Collection | Holds | Was (before 19 Dec) |
|---|---|---|
| **posts** | **Every dated post**: news stories and all notice types (general, competition, course, squad, tender, election, discipline, job, finance, safeguarding). Title, summary, body, photo, gallery, attachments, tags, the match it reports on | `news.json`, `notices.json`, `safety.json`, the `updates` lists in `other-teams.json` and `tournament.json`. On the old site these were about 40 separate lists |
| **documents** | Official files: statutes, regulations, competition rules, Laws of the Game, FIFA and AFC rules, finance reports, minutes, forms, manuals, calendars, policies. Type, year, files, whether it's the current version | `documents.json`, `document-types.json` |
| **pages** | Pages staff edit as a whole: profile, safety, anti-doping, medical, certificates. Body, contacts, last updated, who reviewed it | Text written into the page files today |

**Withheld** (`withheld`) lets a post show its title only. The mockup doesn't use it now that CTFA allows everything public on its site; the CMS keeps it as an option. Posts about the former president are left out (list in `scraped-data/posts-left-out.txt`).

**Tags** are how one post shows up in the right places. A post tagged `teams: ["women"]` appears on the women's team page. A post tagged `competitions: ["premier-league"]` appears on the league page. Staff write a post once.

**Body** is a list of blocks: paragraph, heading, list, table, image, file, YouTube video, quote. Each language has its own list. The CMS's text editor saves the same blocks.

### Clubs, teams and people
| Collection | Holds | Was (before 19 Dec) |
|---|---|---|
| **clubs** | League clubs: names, three-letter code, city, crest, colours, home ground, website | `clubs.json`, codes in `data.ts` |
| **teams** | Every other side: schools and counties in the cups, other countries (FIFA code and flag) | Opponent names typed into each match today, `CODES` in `data.ts` |
| **venues** | Name, city, address, map link, capacity, surface | `venues.json`, `tournament.json` venues |
| **people** | Anyone the site names: leaders, staff, coaches, referees, adult players. Their roles with dates, position and club for players, grade for referees | `leaders.json`, `referees.json`, squad lists in `national-teams.json` |
| **nationalTeams** | All 11 teams: group, age, coach, staff, the latest squad (adults only), FIFA ranking | `national-teams.json`, `other-teams.json` |

### Competitions and matches
| Collection | Holds | Was (before 19 Dec) |
|---|---|---|
| **competitions** | Every league, cup and international tournament: kind, organiser, gender, age, 11-a-side or futsal | `competitions.json`, `cups.json` |
| **seasons** | One edition of a competition: dates, teams, stages and groups, **table rules** (points, tie-breaks), point deductions, regulations, tickets | Hard-coded in the league pages today |
| **matches** | **Every match**: league, cup and national team. Kickoff, venue, teams, state, score, half-time, penalties, the match-day report (line-ups, goals, cards, subs), broadcast, recording, tickets, the story about it | `matches.json`, `national-matches.json`, `tournament.json` matches, `sample-match.ts` |

A match's **state** is one of: `scheduled`, `postponed`, `finished`, `abandoned`, `cancelled`, `awarded` (result given by CTFA). The match-day form will fill in `report`. If it's empty, the page shows the score only.

### English
| Collection | Holds |
|---|---|
| **glossary** | The English every translation must use: official names (from the other collections) and recurring terms, each with where it came from and whether CTFA has confirmed it. The CMS's "Translate" button will follow it |

Translations live in `translations/` (headlines, summaries, document titles) and are applied with `python3 scripts/apply-translations.py`, which also checks every name against the glossary.

### Coaches, referees and grassroots
| Collection | Holds | Was (before 19 Dec) |
|---|---|---|
| **courses** | Licence courses, CPD, fitness tests: role, level, city, dates, deadline, seats, fee, entry rules, sign-up link, the notice with the details | `courses.json`, `cpd.json` |
| **committees** | The board, standing committees (with members) and local county committees (with contacts) | `committees.json` |
| **events** | Season calendar items that aren't matches: FIFA windows, cup dates, meetings, festivals, deadlines | Calendar files posted on the old site |
| **placesToPlay** | The county finder: clubs, schools, committees and festivals by city and age | `committees.json` and the county list in `taiwan.ts` |

## How the old site's sections map

| Old site section | Goes to |
|---|---|
| 足協新聞, 賽事新聞, 最新消息 | posts, `kind: news` |
| 足協公告 and its sub-lists | posts, `kind: notice`, with the matching `notice_type` |
| 紀律處分公告, 人才招募 | posts, `notice_type: discipline` / `job` |
| National team sections (男子成人, 女子U-17 …) | posts, tagged with the team |
| 教練講習, 裁判講習, 增能教育課程 | posts (`notice_type: course`), plus a **courses** record for each course |
| Cup sections (全國學童盃 …) | posts, tagged with the cup; finals also as **matches** |
| League sections and JoomLeague | **seasons** and **matches**; league notices as posts tagged with the league |
| 財務報告/會議記錄, 足協規章, 各級賽事規則, 下載區 | **documents** |
| 足協簡介, 組織架構, 安全保障, 性騷擾防治 | **pages** (and **committees**, **people**) |
| 國際裁判 | **people** with a referee grade |
| 足協行事曆 | **events** |

## Not in the mockup (CMS only)

These exist only once the admin is built, so they aren't modelled yet:
- staff accounts and roles
- change history
- form submissions (certificate requests, newsletter)
- the media library's resized copies
