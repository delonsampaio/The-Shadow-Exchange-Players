"""Build hook: tell the left menu which pages have sections (## headings).

The theme only knows the open page's sections, so the menu script
(docs/javascripts/toc-toggle.js) reads window.SE_SECTIONS to put a fold
arrow on every page that has them.
"""
import json
import re

_SECTIONS = set()
_FENCE = re.compile(r"^```.*?^```", re.S | re.M)
_H2 = re.compile(r"^#{2,3}\s+\S", re.M)


def on_nav(nav, config, files):
    _SECTIONS.clear()
    for page in nav.pages:
        try:
            with open(page.file.abs_src_path, encoding="utf-8") as fh:
                text = _FENCE.sub("", fh.read())
        except OSError:
            continue
        if _H2.search(text):
            _SECTIONS.add(page.file.url)
    return nav


def on_post_page(output, page, config):
    tag = "<script>window.SE_SECTIONS=%s;</script>" % json.dumps(sorted(_SECTIONS))
    return output.replace("</head>", tag + "</head>", 1)
