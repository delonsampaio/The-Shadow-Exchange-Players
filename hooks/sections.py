"""Build hook: give the menu every page's sections.

The theme only knows the open page's sections. This hook records each page's
## and ### headings while the site builds and writes them to
assets/sections.json; the menu script (docs/javascripts/toc-toggle.js) uses it
to show any page's sections in the menu without opening that page.
"""
import json
import os
import re

_SECTIONS = {}      # page url -> its sections (filled while pages render)
_HAS = set()        # page urls with sections (known before any page renders)
_FENCE = re.compile(r"^```.*?^```", re.S | re.M)
_H2 = re.compile(r"^#{2,3}\s+\S", re.M)


def _items(toc_items, depth=0):
    out = []
    for item in toc_items:
        if item.level == 1:              # the page title: use its children
            out.extend(_items(item.children, depth))
            continue
        if item.level > 3:
            continue
        entry = {"t": item.title, "id": item.id}
        kids = _items(item.children, depth + 1)
        if kids:
            entry["c"] = kids
        out.append(entry)
    return out


def on_pre_build(config):
    _SECTIONS.clear()


def on_nav(nav, config, files):
    _HAS.clear()
    for page in nav.pages:
        try:
            with open(page.file.abs_src_path, encoding="utf-8") as fh:
                text = _FENCE.sub("", fh.read())
        except OSError:
            continue
        if _H2.search(text):
            _HAS.add(page.file.url or "./")
    return nav


def on_post_page(output, page, config):
    # Which pages have sections, inline, so the menu can draw its arrows at once.
    tag = "<script>window.SE_SECTIONS=%s;</script>" % json.dumps(sorted(_HAS))
    return output.replace("</head>", tag + "</head>", 1)


def on_page_content(html, page, config, files):
    items = _items(page.toc)
    if items:
        _SECTIONS[page.url or "./"] = items
    return html


def on_post_build(config):
    path = os.path.join(config["site_dir"], "assets", "sections.json")
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as fh:
        json.dump(_SECTIONS, fh, ensure_ascii=False, separators=(",", ":"))
