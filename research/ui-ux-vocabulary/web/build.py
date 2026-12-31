#!/usr/bin/env python3
"""Build the dictionary site from data/terms.json and entries/*.md.

python3 web/build.py            writes web/dist (one page per term, plus files for AI)
python3 web/build.py --preview  also writes web/preview, the same content as a single page
"""
import html, json, pathlib, re, shutil, sys
import yaml

web = pathlib.Path(__file__).resolve().parent
root, src, dist = web.parent, web / "src", web / "dist"
NAME = "Verasic UI Dictionary"
esc = lambda s: html.escape(str(s), quote=True)
terms = json.loads((root / "data/terms.json").read_text())
by_id = {t["id"]: t for t in terms}

# ---------- read and validate entries ----------
entries, errors = {}, []
for f in sorted((root / "entries").glob("*.md")):
    _, head, body = f.read_text().split("---\n", 2)
    e = yaml.safe_load(head)
    e["body"], e["raw"] = body, f.read_text()
    known = {s["id"] for s in e["sources"]}
    text = body + json.dumps({k: e[k] for k in ("not_this", "platforms", "meaning")})
    used = set(re.findall(r"\[(s\d+)\]", text))
    if e["id"] != f.stem or e["id"] not in by_id: errors.append(f"{f.name}: unknown id")
    errors += [f"{f.name}: source {s} is cited but not listed" for s in used - known]
    errors += [f"{f.name}: source {s} is listed but not cited" for s in known - used]
    errors += [f"{f.name}: source {s['id']} has no {k}" for s in e["sources"] for k in ("title", "publisher", "site", "type", "accessed", "url") if not s.get(k)]
    errors += [f"{f.name}: unknown term {r}" for r in e["related"] + [n["id"] for n in e["not_this"]] if r not in by_id]
    entries[e["id"]] = e
if errors: sys.exit("\n".join(errors))

strip_ids = lambda s: re.sub(r"\s*\[s\d+\]", "", str(s))
def index_row(t):
    e = entries.get(t["id"])
    r = {"id": t["id"], "term": t["term"], "aliases": t["aliases"], "category": t["category"], "subcategory": t["subcategory"], "meaning": t["meaning"], "full": bool(e)}
    if e:
        r.update(aliases=e["aliases"], meaning=" ".join(e["meaning"].split()), en=e["search_en"], id_words=e["search_id"],
                 not_this=[{"id": n["id"], "pick": strip_ids(n["pick"])} for n in e["not_this"]])
    return r
index = [index_row(t) for t in terms]

# ---------- small Markdown subset used by the entries ----------
def inline(s, e):
    s = esc(s)
    s = re.sub(r"`([^`]+)`", r"<code>\1</code>", s)
    s = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", s)
    s = re.sub(r"\[([^\]]+)\]\((https?://[^)]+)\)", r'<a href="\2">\1</a>', s)
    def cite(m):
        n = [x["id"] for x in e["sources"]].index(m[1]) + 1
        uses = e.setdefault("uses", {}).setdefault(m[1], [])
        uses.append(f'{e["id"]}-cite-{m[1]}-{len(uses) + 1}')
        return f'<a class="cite" id="{uses[-1]}" href="#{e["id"]}-{m[1]}" data-src="{e["id"]}-{m[1]}" aria-label="Source {n}, {esc(e["sources"][n - 1]["site"])}">{n}</a>'
    return re.sub(r"\s*\[(s\d+)\]", cite, s)

def bullets(text):
    out = []
    for line in text.strip().splitlines():
        if line.startswith("- "): out.append(line[2:])
        elif line.startswith("  ") and out: out[-1] += " " + line.strip()
        elif line.strip(): out.append(line)
    return out
ul = lambda items, e, cls="": f'<ul class="{cls}">' + "".join(f"<li>{inline(i, e)}</li>" for i in items) + "</ul>"
def loose(text, e):
    items = bullets(text)
    return ul(items, e) if text.strip().startswith("- ") else "".join(f"<p>{inline(i, e)}</p>" for i in items)

def sections(body):
    parts = re.split(r"^## (.+)$", body, flags=re.M)
    return {parts[i].strip(): parts[i + 1] for i in range(1, len(parts), 2)}

# ---------- citations, in APA order ----------
MONTHS = "January February March April May June July August September October November December".split()
def when(d, year_first=False):
    if not d: return None
    y, *r = str(d).split("-")
    m = MONTHS[int(r[0]) - 1] if r else ""
    day = str(int(r[1])) if len(r) > 1 else ""
    return (f"{y}, {m} {day}" if m else y).strip() if year_first else f"{day} {m} {y}".strip()
def people(names):
    def one(n):
        *first, last = n.split()
        return f"{last}, " + " ".join(f"{x[0]}." for x in first) if first else n
    return " & ".join(one(n) for n in names)
def citation(s):
    """Author. (Date). Title. Site. Retrieved date, from URL"""
    who = people(s["authors"]) or s["publisher"]
    date = when(s["published"] or s["updated"], True) or "n.d."
    site = "" if s["site"] == who else f' {s["site"]}.'
    y, m, d = s["accessed"].split("-")
    return who.rstrip("."), date, s["title"], site, f"Retrieved {MONTHS[int(m) - 1]} {int(d)}, {y}, from"
def source_item(s, e):
    i = f'{e["id"]}-{s["id"]}'
    who, date, title, site, got = citation(s)
    facts = [("Type", s["type"].capitalize() + (f', {s["version"]}' if s["version"] else "")), ("Published", when(s["published"]) or "Not stated"), ("Last updated", when(s["updated"]) or "Not stated"), ("Accessed", when(s["accessed"]))]
    back = " ".join(f'<a href="#{u}" aria-label="Back to use {n} of this source">{n}</a>' for n, u in enumerate(e["uses"].get(s["id"], []), 1))
    return f"""<li id="{i}"><p class="ref">{esc(who)}. ({date}). <a href="{esc(s["url"])}"><cite>{esc(title)}</cite></a>.{esc(site)} {got} <span class="url">{esc(s["url"])}</span></p>
<dl>{"".join(f"<div><dt>{k}</dt><dd>{esc(v)}</dd></div>" for k, v in facts)}</dl>
<p class="sup"><b>Used for:</b> {esc(s["supports"])}</p><p class="back">Cited at {back} <button type="button" data-cite="{i}">Copy citation</button></p></li>"""

# ---------- small drawings of the alternatives. The part being named is tangerine ----------
def path(f, n=60): return "M" + "L".join(f"{12 + 136 * i / n:.1f} {82 - 56 * f(i / n):.1f}" for i in range(n + 1))
def bounce(t):
    n, d = 7.5625, 2.75
    for lim, off, add in ((1, 0, 0), (2, 1.5, .75), (2.5, 2.25, .9375), (9, 2.625, .984375)):
        if t < lim / d: return n * (t - off / d) ** 2 + add
    return 1
graph = lambda f: f'<path class="g" d="M8 26H152M8 82H152"/><path class="n" d="{path(f)}"/>'
phone = lambda inner: f'<rect class="f" x="46" y="4" width="68" height="100" rx="10"/>{inner}'
btn = lambda x, y=40: f'<rect class="f" x="{x}" y="{y}" width="34" height="22" rx="4"/>'
FIG = {"bounce-easing": graph(bounce), "overshoot": graph(lambda t: 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2),
    "cubic-bezier-curve": '<path class="g" d="M20 92H140M20 92V14"/><path class="g d" d="M20 92L62 92M140 14L74 14"/><path class="n" d="M20 92C62 92 74 14 140 14"/><circle class="k" cx="62" cy="92" r="5"/><circle class="k" cx="74" cy="14" r="5"/>',
    "modal-dialog": phone('<rect class="p" x="54" y="34" width="52" height="38" rx="5"/>'), "side-sheet": phone('<path class="p" d="M76 5.500H104Q112.500 5.500 112.500 14V94Q112.500 102.500 104 102.500H76Z"/>'),
    "popover": phone('<rect class="f" x="56" y="14" width="26" height="12" rx="3"/><path class="p" d="M56 38H64L69 31L74 38H102V74H56Z"/>'),
    "action-sheet": phone('<rect class="p" x="52" y="54" width="56" height="13" rx="4"/><rect class="p" x="52" y="69" width="56" height="13" rx="4"/><rect class="p" x="52" y="86" width="56" height="13" rx="4"/>'),
    "focus-order": btn(8) + btn(63) + btn(118) + '<path class="n" d="M42 51H57M97 51H112"/><path class="k" d="M57 46L64 51L57 56ZM112 46L119 51L112 56Z"/>',
    "focus-trap": '<rect class="f" x="30" y="10" width="100" height="88" rx="8"/>' + btn(42, 24) + btn(84, 62) + '<path class="n" d="M80 35H101V56M80 73H59V52"/><path class="k" d="M96 54L101 61L106 54ZM54 54L59 47L64 54Z"/>',
    "non-text-contrast": '<rect class="p" x="20" y="34" width="54" height="36" rx="6"/><rect class="w" x="88" y="34" width="54" height="36" rx="6"/>',
    "interactive-states": btn(8) + '<rect class="p" x="63" y="40" width="34" height="22" rx="4"/>' + '<rect class="w" x="118" y="40" width="34" height="22" rx="4"/>'}
fig = lambda i: f'<svg class="fig" viewBox="0 0 160 108" aria-hidden="true">{FIG[i]}</svg>' if i in FIG else ""

slug = lambda s: re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")
def dock(items, label):
    """Floating section navbar. The script moves the indicator and marks the current section."""
    return f'<nav class="dock" aria-label="{label}" data-part="scrollspy"><div class="rail"><ul>{"".join(f"<li><a href={chr(34)}#{i}{chr(34)}>{t}</a></li>" for i, t in items)}</ul><i class="ind" data-part="sliding-indicator"></i></div><button type="button" class="find" data-open-search aria-label="Search all terms"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21"/></svg></button></nav>'

# ---------- pages. href(kind, id) hides the difference between many pages and one ----------
def entry_view(e, href):
    i, sec, nav, body = e["id"], sections(e["body"]), [(f'{e["id"]}-try', "Try it")], []
    e["uses"] = {}
    link = lambda x: href("term", x) if x in entries else href("browse", x)
    def add(key, short, title, content, cls=""):
        nav.append((f"{i}-{key}", short))
        body.append(f'<section id="{i}-{key}" class="sec {cls}"><div class="wrap"><h2>{title}</h2>{content}</div></section>')
    chips = lambda key, lang: "".join(f'<li lang="{lang}">{esc(w)}</li>' for w in e[key])
    add("compare", "Compare", "Is this the one you mean?", '<ul class="alts2">' + "".join(
        f'<li data-part="card">{fig(n["id"])}<h3><a href="{link(n["id"])}">{esc(by_id[n["id"]]["term"])}</a></h3><p>{inline(n["pick"], e)}</p></li>' for n in e["not_this"]) + f'</ul><div class="says"><h3>People describe it as</h3><ul data-part="chip">{chips("search_en", "en")}{chips("search_id", "id")}</ul></div>')
    add("prompt", "Prompt", "Ask your agent for it", f'<p class="big" id="{i}-prompt-text">{esc(e["agent_prompt"])}</p><button type="button" data-copy="{i}-prompt-text" data-part="clipboard-feedback">Copy prompt</button>', "band")
    add("use", "Guidance", "Using it well", f'<div class="split"><div class="stick"><h3>When to use it</h3>{ul(bullets(sec["When to use it"]), e)}</div><div><h3>Best practices</h3>{ul(bullets(sec["Best practices"]), e, "rules")}</div></div>')
    gains, costs = [], []
    for b in bullets(sec["Trade-offs"]):
        for part in re.split(r"(?=Cost(?: on \w+)?: )", b):
            part = part.strip()
            if part.startswith("Gain: "): gains.append(part[6:])
            elif part.startswith("Cost: "): costs.append(part[6:])
            elif part: costs.append(part)
    up = lambda xs: [x[0].upper() + x[1:] for x in xs]
    add("cost", "Trade-offs", "What it gives, and what it costs", f'<div class="scale"><div class="gain"><h3>You gain</h3>{ul(up(gains), e)}</div><div class="loss"><h3>It costs</h3>{ul(up(costs), e)}</div></div>')
    rows = []
    for b in bullets(sec["Common mistakes"]):
        bad, _, fix = re.sub(r"^Mistake: ", "", b).partition("Fix: ")
        rows.append(f'<li><p class="bad"><b>Mistake</b>{inline(bad[0].upper() + bad[1:].strip(), e)}</p><p class="fix"><b>Fix</b>{inline(fix[0].upper() + fix[1:], e)}</p></li>')
    add("wrong", "Mistakes", "Common mistakes", f'<ul class="fixes">{"".join(rows)}</ul>')
    labels = {"web": "Web", "ios": "iOS and iPadOS", "android": "Android", "desktop": "Desktop"}
    tabs = "".join(f'<button type="button" role="tab" id="{i}-tab-{k}" aria-controls="{i}-pf-{k}" aria-selected="{str(n == 0).lower()}">{labels[k]}</button>' for n, k in enumerate(e["platforms"]))
    panes = "".join(f'<div role="tabpanel" id="{i}-pf-{k}" aria-labelledby="{i}-tab-{k}" tabindex="0"><h3 class="nojs">{labels[k]}</h3><p>{inline(" ".join(str(v).split()), e)}</p></div>' for k, v in e["platforms"].items())
    add("platforms", "Platforms", "On each platform", f'<div class="ptabs" data-tabs><div class="tabs" role="tablist" aria-label="Platform" data-part="tabs">{tabs}</div>{panes}</div>')
    add("evidence", "Evidence", "How solid is this?", f'<p class="conf">Checked on {when(e["checked"])}. Confidence is <strong>{e["confidence"]}</strong>.</p><div class="three"><div><h3>Seen in</h3>{loose(sec["Examples"], e)}</div><div><h3>Where professionals disagree</h3>{loose(sec["Where professionals disagree"], e)}</div><div><h3>What we could not confirm</h3>{loose(sec["Gaps"], e)}</div></div>')
    refs = "".join(source_item(s, e) for s in e["sources"])
    add("sources", "Sources", f'{len(e["sources"])} sources', f'<p class="conf">Dates are the ones each page states. “n.d.” means that the page gives no date.</p><ol class="refs">{refs}</ol>')
    rel = "".join(f'<li><a href="{link(r)}"><strong>{esc(by_id[r]["term"])}</strong><span>{esc(by_id[r]["meaning"])}</span></a></li>' for r in e["related"])
    body.append(f'<section class="sec rel"><div class="wrap"><h2>Keep going</h2><ul>{rel}</ul></div></section>')
    crumb = href("cat", slug(e["category"]))
    return f"""<article class="entry">
<header class="field" id="{i}-try"><div class="wrap">
<p class="crumb" data-part="breadcrumbs"><a href="{href("browse")}">All terms</a> / <a href="{crumb}">{esc(e["category"])}</a> / {esc(e["subcategory"])}</p>
<div class="head"><h1>{esc(e["term"])}</h1><div><p class="meaning">{esc(" ".join(e["meaning"].split()))}</p><p class="aka">Also called {esc(", ".join(e["aliases"]))}</p></div></div>
<div data-demo="{i}"><noscript>The playground needs JavaScript. Everything below works without it.</noscript></div>
</div></header>
{"".join(body)}</article>{dock(nav, "Sections of this entry")}"""

def treemap(items, x, y, w, h):
    """Squarified enough: split the list in two halves of similar weight, along the longer side."""
    if len(items) == 1: return [(items[0], x, y, w, h)]
    total, run, k = sum(n for _, n in items), 0, 0
    while k < len(items) - 1 and run + items[k][1] / 2 < total / 2: run += items[k][1]; k += 1
    k = max(k, 1); run = sum(n for _, n in items[:k]); r = run / total
    if w >= h: return treemap(items[:k], x, y, w * r, h) + treemap(items[k:], x + w * r, y, w * (1 - r), h)
    return treemap(items[:k], x, y, w, h * r) + treemap(items[k:], x, y + h * r, w, h * (1 - r))

def home_view(href):
    count = {c: sum(t["category"] == c for t in terms) for c in dict.fromkeys(t["category"] for t in terms)}
    order = sorted(count.items(), key=lambda c: -c[1])
    boxes = "".join(f'<li style="--x:{x:.2f}%;--y:{y:.2f}%;--w:{w:.2f}%;--h:{h:.2f}%"{" class=has" if any(e["category"] == c for e in entries.values()) else ""}><a href="{href("cat", slug(c))}"><strong>{esc(c)}</strong><span>{n}</span></a></li>' for (c, n), x, y, w, h in treemap(order, 0, 0, 100, 56) for y, h in [(y / .56, h / .56)])
    def tile(i, cls, stage):
        e = entries[i]
        return f'<li class="{cls}">{stage}<div class="cap"><h3><a href="{href("term", i)}">{esc(e["term"])}</a></h3><p>{esc(e["meaning"].split(". ")[0].rstrip("."))}.</p></div></li>'
    line = next(r for r in index if r["id"] == "bottom-sheet")
    plain = f'bottom-sheet | Bottom sheet | {", ".join(line["aliases"])} | Components\n{line["meaning"]}\n\nnot_this:\n' + "\n".join(f'  {n["id"]}: {n["pick"]}' for n in line["not_this"][:2])
    nav = [("ask-top", "Ask"), ("play", "Play"), ("map", "Map"), ("agents", "For AI")]
    return f"""<div class="home">
<section class="field ask" id="ask-top"><div class="wrap">
<div class="q"><form role="search" id="ask"><h1><label for="q">What do you call the thing that…</label></h1>
<div class="line"><input id="q" name="q" type="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="mantul-mantul?" aria-describedby="tries" data-part="search-suggestions"></div>
<div id="tries" class="tries"><p>Describe it in English or Indonesian. Try one of these:</p>
<div data-part="chip"><button type="button" lang="id">animasinya mantul-mantul</button> <button type="button">slides up from the bottom</button> <button type="button" lang="id">fokus keyboardnya gak keliatan</button> <button type="button">grey boxes while loading</button></div></div></form></div>
<div id="figure" class="apart" data-demo="apart"></div>
<p id="count" role="status" class="sr"></p><div id="answer" hidden></div>
</div></section>
<section class="sec" id="play"><div class="wrap"><h2>Play with a term</h2><p class="lead">{len(entries)} of {len(terms)} terms have a full entry with a playground so far. The rest have a name, other names and a short meaning.</p><ul class="bento" data-part="bento-grid">
{tile("spring-animation", "t1", '<div class="coil" data-demo="coil"></div>')}{tile("bottom-sheet", "t2", '<div class="mini" data-mini="bottom-sheet" aria-hidden="true"></div>')}{tile("focus-indicator", "t3", '<div class="mini" data-mini="focus-indicator" aria-hidden="true"></div>')}</ul></div></section>
<section class="sec" id="map"><div class="wrap"><h2>{len(terms)} terms in {len(count)} categories</h2><p class="lead">A bigger box holds more terms. The orange ones have a full entry inside.</p><ul class="map">{boxes}</ul></div></section>
<section class="sec band" id="agents"><div class="wrap split"><div><h2>Your AI agent reads the same dictionary</h2><p class="big2">It searches one small index, then opens only the entry it needs. No account, no server, just plain files.</p><p><a class="btn" href="{href("ai")}">See the files</a></p></div><pre tabindex="0" aria-label="The bottom sheet entry as an agent reads it"><code>{esc(plain)}</code></pre></div></section></div>{dock(nav, "Sections of this page")}"""

def browse_view(href):
    out, cats = [], list(dict.fromkeys(t["category"] for t in terms))
    for c in cats:
        rows = []
        for u in dict.fromkeys(t["subcategory"] for t in terms if t["category"] == c):
            rows.append(f'<div class="sub"><h3>{esc(u)}</h3><dl>')
            for t in terms:
                if (t["category"], t["subcategory"]) != (c, u): continue
                full = t["id"] in entries
                n = f'<a href="{href("term", t["id"])}">{esc(t["term"])}</a>' if full else esc(t["term"])
                aka = f' <span class="aka">Also {esc(", ".join(t["aliases"]))}.</span>' if t["aliases"] else ""
                rows.append(f'<div id="t-{t["id"]}" class="row{" full" if full else ""}"><dt>{n}</dt><dd>{esc(t["meaning"])}{aka}</dd></div>')
            rows.append("</dl></div>")
        out.append(f'<section id="{slug(c)}" class="cat"><div class="wrap"><div class="ch"><h2>{esc(c)}</h2><p>{sum(t["category"] == c for t in terms)} terms</p></div><div class="subs">{"".join(rows)}</div></div></section>')
    return f"""<div class="browse"><header class="field"><div class="wrap head"><h1>All {len(terms)} terms</h1><div><label for="filter">Filter this list</label><input id="filter" type="search" autocomplete="off" placeholder="easing, scroll, contrast…"><label class="ck"><input type="checkbox" id="only"><span>Full entries only</span></label><p id="left" role="status">Terms without a full entry have a short meaning that has not been checked yet.</p></div></div></header>
{"".join(out)}</div>{dock([(slug(c), esc(c)) for c in cats], "Categories")}"""

AI_FILES = [("llms.txt", "Start here. It says what the site holds and which file to open next."),
    ("index.txt", "Every term on one line: id, name, other names, category, meaning and search words. Made for searching with grep."),
    ("index.json", "The same index as JSON, with a line on when to pick each alternative."),
    ("terms/spring-animation.md", "One full entry as Markdown. Every full entry has one, named after its id.")]
def ai_view(href, linked=True):
    rows = "".join(f'<li><h3>{f"<a href={chr(34)}{p}{chr(34)}><code>{p}</code></a>" if linked else f"<code>{p}</code>"}</h3><p>{d}</p></li>' for p, d in AI_FILES)
    note = "" if linked else '<p class="lead">This preview is a single page, so these files are listed but not linked. They are in the project’s branch.</p>'
    return f"""<div class="ai"><header class="field"><div class="wrap head"><h1>For AI agents</h1><p class="meaning">The same content as plain files. Search the small index first, then open only the entry you need.</p></div></header>
<section class="sec" id="ai-files"><div class="wrap"><h2>Files</h2>{note}<ul class="files">{rows}</ul></div></section>
<section class="sec band" id="ai-how"><div class="wrap"><h2>Answering a vague request</h2><ol class="steps"><li>Search <code>index.txt</code> for the person’s words, in English or Indonesian.</li><li>Open the entry for the best match.</li><li>Give the best term, two or three alternatives from <code>not_this</code>, and when to pick each.</li><li>If the index marks a term as <code>short</code>, say that its meaning has not been checked.</li></ol></div></section></div>{dock([("ai-files", "Files"), ("ai-how", "How to answer")], "Sections of this page")}"""

def shell(title, desc, main, base, href, css, scripts, single=False):
    return f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>{esc(title)}</title>
<meta name="{"claude:search" if single else "description"}" content="{esc(desc)}">
<meta name="viewport" content="width=device-width,initial-scale=1">
{css}</head><body data-base="{base}">
<a class="skip" href="#main" data-part="skip-link">Skip to content</a>
<header class="top"><div class="wrap"><a class="brand" href="{href("home")}">{NAME}</a><nav aria-label="Site"><a href="{href("browse")}">All terms</a><a href="{href("ai")}">For AI</a><button type="button" id="xray" aria-pressed="false">Name the parts</button><button type="button" class="ghost" data-open-search data-part="keyboard-shortcut">Search <kbd>Ctrl K</kbd></button></nav></div></header>
<main id="main" tabindex="-1">{main}</main>
<footer><div class="wrap"><p>Verasic UI Dictionary, early version. Playgrounds of phone patterns are web imitations, not the real iOS or Android components.</p></div></footer>
<dialog id="palette" aria-label="Search all terms"><div class="pal"><div class="pal-top"><input id="pq" type="search" role="combobox" aria-expanded="true" aria-controls="plist" aria-autocomplete="list" aria-label="Describe what you mean" placeholder="Describe it, in English or Indonesian" autocomplete="off" spellcheck="false"><button type="button" id="pclose">Close</button></div><div class="pal-body"><ul id="plist" role="listbox" aria-label="Matches"></ul><div id="ppre" aria-hidden="true"></div></div><p class="sr" role="status" id="pcount"></p></div></dialog>
<div id="srcpop" popover role="group" aria-label="Source"></div>
{scripts}</body></html>
"""

DESC = "A dictionary of interface design terms. Describe what you see in everyday English or Indonesian and get the professional name, a live demo, the alternatives and when to pick each."
def multi(base):
    def href(kind, i=None):
        return base + {"home": "index.html", "browse": "browse.html" + (f"#t-{i}" if i else ""), "cat": f"browse.html#{i}", "ai": "ai.html", "term": f"terms/{i}.html"}[kind]
    return href

def main():
    if dist.exists(): shutil.rmtree(dist)
    (dist / "terms").mkdir(parents=True)
    shutil.copytree(src / "fonts", dist / "fonts")
    for f in ("style.css", "search.js", "demos.js", "app.js"): shutil.copy(src / f, dist / f)
    (dist / "index-data.js").write_text("window.VUI_INDEX = [\n" + ",\n".join(json.dumps(r, ensure_ascii=False, separators=(",", ":")) for r in index) + "\n];\n")
    def write(path, title, desc, view, base=""):
        css = f'<link rel="stylesheet" href="{base}style.css">'
        extra = f'<link rel="alternate" type="text/markdown" href="{path.split("/")[-1][:-5]}.md">' if base else ""
        js = "".join(f'<script src="{base}{s}"></script>' for s in ("index-data.js", "search.js", "demos.js", "app.js"))
        h = multi(base)
        (dist / path).write_text(shell(title, desc, view(h), base, h, css + extra, js))
    write("index.html", NAME, DESC, home_view)
    write("browse.html", f"All terms, {NAME}", f"All {len(terms)} terms by category.", browse_view)
    write("ai.html", f"For AI agents, {NAME}", "Plain files for AI agents.", ai_view)
    for i, e in entries.items():
        write(f"terms/{i}.html", f'{e["term"]}, {NAME}', " ".join(e["meaning"].split()), lambda h: entry_view(e, h), "../")
        (dist / f"terms/{i}.md").write_text(e["raw"])
    (dist / "index.json").write_text("[\n" + ",\n".join(json.dumps(r, ensure_ascii=False) for r in index) + "\n]\n")
    (dist / "index.txt").write_text("# id | term | other names | category | meaning | search words (en, id) | full or short entry\n" + "\n".join(
        " | ".join([r["id"], r["term"], ", ".join(r["aliases"]), r["category"], r["meaning"], ", ".join(r.get("en", []) + r.get("id_words", [])), "full" if r["full"] else "short"]) for r in index) + "\n")
    (dist / "llms.txt").write_text(f"# {NAME}\n\n> {DESC}\n\n{len(entries)} of {len(terms)} terms have a full, source-checked entry. The others have a name, other names and an unchecked short meaning.\n\n## How to use it\n\nSearch index.txt for the person's words, then open terms/<id>.md for the best match. Answer with the best term, two or three alternatives from its `not_this` list, and when to pick each.\n\n## Files\n\n- [index.txt](index.txt): every term on one line\n- [index.json](index.json): the same index as JSON\n\n## Full entries\n\n" + "\n".join(f'- [{e["term"]}](terms/{i}.md): {" ".join(e["meaning"].split())}' for i, e in entries.items()) + "\n")
    if "--preview" in sys.argv:
        out = web / "preview"; out.mkdir(exist_ok=True)
        def h(kind, i=None): return {"home": "#home", "browse": f"#t-{i}" if i else "#browse", "cat": f"#{i}", "ai": "#for-ai", "term": f"#{i}"}[kind]
        views = [("home", home_view(h)), ("browse", browse_view(h)), ("for-ai", ai_view(h, False))] + [(i, entry_view(e, h)) for i, e in entries.items()]
        import base64
        font = "data:font/woff2;base64," + base64.b64encode((src / "fonts/atkinson.woff2").read_bytes()).decode()
        css = "<style>" + (src / "style.css").read_text().replace("fonts/atkinson.woff2", font) + "</style>"
        js = "<script>" + (dist / "index-data.js").read_text().replace("</", "<\\/") + "</script>" + "".join(f"<script>{(src / s).read_text()}</script>" for s in ("search.js", "demos.js", "app.js"))
        body = "".join(f'<div id="{i}" class="view" data-view{"" if i == "home" else " hidden"}>{v}</div>' for i, v in views)
        (out / "index.html").write_text(shell(NAME, DESC, body, "", h, css, js, True))
    print(f"{len(entries)} full entries, {len(terms)} terms, {len(list(dist.rglob('*')))} files")
main()
