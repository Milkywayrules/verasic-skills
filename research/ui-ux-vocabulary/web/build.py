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
DEMOS = {"spring-animation", "bottom-sheet", "focus-indicator"}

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
def inline(s, e, href):
    s = esc(s)
    s = re.sub(r"`([^`]+)`", r"<code>\1</code>", s)
    s = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", s)
    s = re.sub(r"\[([^\]]+)\]\((https?://[^)]+)\)", r'<a href="\2">\1</a>', s)
    def cite(m):
        n = [x["id"] for x in e["sources"]].index(m[1]) + 1
        who = esc(e["sources"][n - 1]["author"])
        return f'<a class="cite" href="#{e["id"]}-{m[1]}" aria-label="Source {n}, {who}">{n}</a>'
    return re.sub(r"\s*\[(s\d+)\]", cite, s)

def blocks(text, e, href):
    out, items = [], []
    def flush():
        if items: out.append("<ul>" + "".join(f"<li>{inline(i, e, href)}</li>" for i in items) + "</ul>"); items.clear()
    for line in text.strip().splitlines():
        if line.startswith("- "): items.append(line[2:])
        elif line.startswith("  ") and items: items[-1] += " " + line.strip()
        elif line.strip(): flush(); out.append(f"<p>{inline(line, e, href)}</p>")
        else: flush()
    flush()
    return "\n".join(out)

def sections(body):
    parts = re.split(r"^## (.+)$", body, flags=re.M)
    return {parts[i].strip(): parts[i + 1] for i in range(1, len(parts), 2)}

# ---------- pages. href(kind, id) hides the difference between many pages and one ----------
def entry_view(e, href):
    i, sec = e["id"], sections(e["body"])
    nav, body = [], []
    def add(key, title, content):
        nav.append(f'<li><a href="#{i}-{key}">{title}</a></li>')
        body.append(f'<section id="{i}-{key}"><h2>{title}</h2>{content}</section>')
    link = lambda x: href("term", x) if x in entries else href("browse", x)
    add("which", "Is this the one you mean?", '<dl class="picks">' + "".join(
        f'<div><dt><a href="{link(n["id"])}">{esc(by_id[n["id"]]["term"])}</a></dt><dd>{inline(n["pick"], e, href)}</dd></div>' for n in e["not_this"]) + "</dl>")
    add("prompt", "Ask your agent for it", f'<div class="prompt"><p id="{i}-prompt-text">{esc(e["agent_prompt"])}</p><button type="button" data-copy="{i}-prompt-text">Copy prompt</button></div>')
    for key, name, title in [("when", "When to use it", "When to use it"), ("best", "Best practices", "Best practices"), ("cost", "Trade-offs", "Trade-offs"), ("wrong", "Common mistakes", "Common mistakes")]:
        add(key, title, blocks(sec[name], e, href))
    labels = {"web": "Web", "ios": "iOS and iPadOS", "android": "Android", "desktop": "Desktop"}
    add("platforms", "On each platform", '<dl class="platforms">' + "".join(f"<div><dt>{labels[k]}</dt><dd>{inline(' '.join(str(v).split()), e, href)}</dd></div>" for k, v in e["platforms"].items()) + "</dl>")
    add("examples", "Examples", blocks(sec["Examples"], e, href))
    add("debate", "Where professionals disagree", blocks(sec["Where professionals disagree"], e, href))
    add("gaps", "What we could not confirm", blocks(sec["Gaps"], e, href))
    add("sources", "Sources", f'<ol class="sources">' + "".join(f'<li id="{i}-{s["id"]}"><a href="{esc(s["url"])}">{esc(s["title"])}</a>, {esc(s["author"])}<br><span>{esc(s["supports"])}</span></li>' for s in e["sources"]) + "</ol>")
    words = lambda key, lang: f'<ul class="says" lang="{lang}">' + "".join(f"<li>{esc(w)}</li>" for w in e[key]) + "</ul>"
    related = "".join(f'<li><a href="{link(r)}">{esc(by_id[r]["term"])}</a></li>' for r in e["related"])
    checked = f'Checked {e["checked"]:%-d %B %Y}. Confidence: {e["confidence"]}.' if hasattr(e["checked"], "strftime") else f'Checked {e["checked"]}. Confidence: {e["confidence"]}.'
    return f'''<article class="entry">
<header class="field"><div class="wrap">
<p class="crumb"><a href="{href("browse")}#{slug(e["category"]) if href("browse") != "#browse" else ""}">{esc(e["category"])}</a>, {esc(e["subcategory"].lower())}</p>
<h1>{esc(e["term"])}</h1>
<p class="aka">Also called {esc(", ".join(e["aliases"]))}</p>
<p class="meaning">{esc(" ".join(e["meaning"].split()))}</p>
<div class="demo" data-demo="{i}"><noscript>This demo needs JavaScript. Everything below works without it.</noscript></div>
</div></header>
<div class="wrap cols">
<nav class="toc" aria-label="On this page"><ul>{"".join(nav)}</ul></nav>
<div class="prose">{"".join(body)}</div>
<aside><h2>People describe it as</h2>{words("search_en", "en")}<h2>In Indonesian</h2>{words("search_id", "id")}
<h2>Related terms</h2><ul class="related">{related}</ul><p class="meta">{checked}</p></aside>
</div></article>'''.replace(f'{href("browse")}#"', f'{href("browse")}"')

slug = lambda s: re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")

def home_view(href):
    full = [entries[i] for i in entries]
    cards = "".join(f'<li><a href="{href("term", e["id"])}"><span class="mini" data-mini="{e["id"]}" aria-hidden="true"></span><strong>{esc(e["term"])}</strong><span>{esc(e["meaning"].split(". ")[0].rstrip("."))}.</span></a></li>' for e in full)
    cats = dict.fromkeys(t["category"] for t in terms)
    catl = "".join(f'<li><a href="{href("browse")}{"" if href("browse") == "#browse" else "#" + slug(c)}" data-cat="{slug(c)}">{esc(c)}</a> <span>{sum(t["category"] == c for t in terms)}</span></li>' for c in cats)
    return f'''<div class="home">
<section class="field ask"><div class="wrap">
<form role="search" id="ask"><label for="q">What do you call the thing that…</label>
<div class="line"><input id="q" name="q" type="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="slides up from the bottom?" aria-describedby="tries"></div>
<p id="tries" class="tries"><span>Describe it in English or Indonesian. For example:</span>
<button type="button" lang="id">animasinya mantul-mantul</button> <button type="button">panel that slides up from the bottom</button> <button type="button" lang="id">kok fokus keyboardnya gak keliatan</button></p></form>
<p id="count" role="status" class="sr"></p>
<div id="answer"></div>
</div></section>
<section class="wrap"><h2>Full entries with a live demo</h2><ul class="cards">{cards}</ul>
<p class="meta">{len(entries)} of {len(terms)} terms have a full entry so far. The rest have a name, other names and a short meaning.</p></section>
<section class="wrap"><h2>Browse by category</h2><ul class="cats">{catl}</ul></section></div>'''

def browse_view(href):
    out = []
    for c in dict.fromkeys(t["category"] for t in terms):
        rows = []
        for u in dict.fromkeys(t["subcategory"] for t in terms if t["category"] == c):
            rows.append(f"<h3>{esc(u)}</h3><dl>")
            for t in terms:
                if (t["category"], t["subcategory"]) != (c, u): continue
                n = f'<a href="{href("term", t["id"])}">{esc(t["term"])}</a> <span class="tag">Full entry</span>' if t["id"] in entries else esc(t["term"])
                aka = f' <span class="aka">Also {esc(", ".join(t["aliases"]))}.</span>' if t["aliases"] else ""
                rows.append(f'<div id="t-{t["id"]}"><dt>{n}</dt><dd>{esc(t["meaning"])}{aka}</dd></div>')
            rows.append("</dl>")
        out.append(f'<section id="{slug(c)}"><h2>{esc(c)}</h2>{"".join(rows)}</section>')
    nav = "".join(f'<li><a href="#{slug(c)}">{esc(c)}</a></li>' for c in dict.fromkeys(t["category"] for t in terms))
    return f'''<div class="browse"><header class="field"><div class="wrap"><h1>All {len(terms)} terms</h1><p class="meaning">Terms without a full entry show a short meaning that has not been checked yet.</p></div></header>
<div class="wrap cols two"><nav class="toc" aria-label="Categories"><ul>{nav}</ul></nav><div class="list">{"".join(out)}</div></div></div>'''

AI_FILES = [("llms.txt", "Start here. It says what the site holds and which file to open next."),
    ("index.txt", "Every term on one line: id, name, other names, category, meaning and search words. Made for searching with grep."),
    ("index.json", "The same index as JSON, with a line on when to pick each alternative."),
    ("terms/spring-animation.md", "One full entry as Markdown. Every full entry has one, named after its id.")]
def ai_view(href, linked=True):
    rows = "".join(f'<div><dt>{f"<a href={chr(34)}{p}{chr(34)}><code>{p}</code></a>" if linked else f"<code>{p}</code>"}</dt><dd>{d}</dd></div>' for p, d in AI_FILES)
    note = "" if linked else "<p>This preview is a single page, so these files are listed but not linked. They are in the project's branch.</p>"
    return f'''<div class="ai"><header class="field"><div class="wrap"><h1>For AI agents</h1><p class="meaning">The same content as plain files. Search the small index first, then open only the entry you need.</p></div></header>
<div class="wrap prose"><section><h2>Files</h2>{note}<dl class="platforms">{rows}</dl></section>
<section><h2>How to answer a vague request</h2><ol><li>Search <code>index.txt</code> for the person's words, in English or Indonesian.</li><li>Open the entry for the best match.</li><li>Answer with the best term, two or three alternatives from <code>not_this</code>, and one line on when to pick each.</li><li>If the index marks a term as <code>short</code>, say that its meaning has not been checked.</li></ol></section></div></div>'''

def shell(title, desc, main, base, href, css, scripts, single=False):
    nav = f'<a href="{href("browse")}">All terms</a><a href="{href("ai")}">For AI agents</a>'
    return f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>{esc(title)}</title>
<meta name="{"claude:search" if single else "description"}" content="{esc(desc)}">
<meta name="viewport" content="width=device-width,initial-scale=1">
{css}</head><body data-base="{base}">
<a class="skip" href="#main">Skip to content</a>
<header class="top"><div class="wrap"><a class="brand" href="{href("home")}">{NAME}</a><nav aria-label="Site">{nav}</nav></div></header>
<main id="main" tabindex="-1">{main}</main>
<footer><div class="wrap"><p>Verasic UI Dictionary, early version. Demos of phone patterns are web imitations, not the real iOS or Android components.</p></div></footer>
{scripts}</body></html>
'''

DESC = "A dictionary of interface design terms. Describe what you see in everyday English or Indonesian and get the professional name, a live demo, the alternatives and when to pick each."
def multi(base):
    def href(kind, i=None):
        return base + {"home": "index.html", "browse": "browse.html" + (f"#t-{i}" if i else ""), "ai": "ai.html", "term": f"terms/{i}.html"}[kind]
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
        def h(kind, i=None): return {"home": "#home", "browse": f"#t-{i}" if i else "#browse", "ai": "#for-ai", "term": f"#{i}"}[kind]
        views = [("home", home_view(h)), ("browse", browse_view(h)), ("for-ai", ai_view(h, False))] + [(i, entry_view(e, h)) for i, e in entries.items()]
        import base64
        font = "data:font/woff2;base64," + base64.b64encode((src / "fonts/atkinson.woff2").read_bytes()).decode()
        css = "<style>" + (src / "style.css").read_text().replace("fonts/atkinson.woff2", font) + "</style>"
        js = "<script>" + (dist / "index-data.js").read_text().replace("</", "<\\/") + "</script>" + "".join(f"<script>{(src / s).read_text()}</script>" for s in ("search.js", "demos.js", "app.js"))
        body = "".join(f'<div id="{i}" class="view" data-view{"" if i == "home" else " hidden"}>{v}</div>' for i, v in views)
        (out / "index.html").write_text(shell(NAME, DESC, body, "", h, css, js, True))
    print(f"{len(entries)} full entries, {len(terms)} terms, {len(list(dist.rglob('*')))} files")
main()
