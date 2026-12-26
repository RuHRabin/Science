#!/usr/bin/env python3
"""Checks run on every pull request.

1. Every inline <script> in every HTML page parses (node --check).
2. Every local link and asset (href/src) points to a file that exists.
3. Every module folder (<Subject>/<module>/index.html) is listed on its subject page,
   on the home page and in assets/catalog.js.
4. offline.json, the list of files that the site can save for offline use, is complete.
   Run this script with --write-offline to bring the list up to date.

Standard library only. Exit code 1 if anything fails.
"""
import json
import os
import re
import subprocess
import sys
import tempfile
from html.parser import HTMLParser
from urllib.parse import unquote, urlparse

WRITE_OFFLINE = "--write-offline" in sys.argv
ARGS = [a for a in sys.argv[1:] if not a.startswith("--")]
ROOT = os.path.abspath(ARGS[0] if ARGS else ".")
SUBJECTS = ["Physics", "Chemistry", "Biology", "Math", "Art"]
SKIP_DIRS = {".git", "node_modules", "templates"}
# The site is served from ruhrbin.site/Science/, so "/Science/x" means "<repo>/x".
SITE_PREFIX = "/" + os.environ.get("SITE_BASE", "Science").strip("/") + "/"
EXTERNAL = ("http:", "https:", "mailto:", "tel:", "data:", "blob:", "javascript:", "#", "//")

errors = []


class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.refs = []
        self.scripts = []
        self._in_script = False
        self._script_type = None
        self._buf = []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        for key in ("href", "src"):
            if a.get(key):
                self.refs.append((tag, key, a[key], self.getpos()[0]))
        if tag == "script" and not a.get("src"):
            self._in_script = True
            self._script_type = (a.get("type") or "").lower()
            self._buf = []

    def handle_data(self, data):
        if self._in_script:
            self._buf.append(data)

    def handle_endtag(self, tag):
        if tag == "script" and self._in_script:
            self._in_script = False
            if self._script_type in ("", "text/javascript", "module", "application/javascript"):
                self.scripts.append(("".join(self._buf), self._script_type == "module", self.getpos()[0]))


def html_files():
    for dirpath, dirnames, filenames in os.walk(ROOT):
        dirnames[:] = [d for d in dirnames if d not in SKIP_DIRS]
        for name in filenames:
            if name.endswith(".html"):
                yield os.path.join(dirpath, name)


def rel(path):
    return os.path.relpath(path, ROOT)


def check_scripts(path, page):
    for code, is_module, line in page.scripts:
        if not code.strip():
            continue
        suffix = ".mjs" if is_module else ".js"
        with tempfile.NamedTemporaryFile("w", suffix=suffix, delete=False, encoding="utf-8") as f:
            f.write(code)
            tmp = f.name
        try:
            res = subprocess.run(["node", "--check", tmp], capture_output=True, text=True)
            if res.returncode != 0:
                msg = res.stderr.strip().splitlines()
                detail = next((m for m in msg if "Error" in m), msg[-1] if msg else "syntax error")
                errors.append(f"{rel(path)}:{line}: inline script does not parse: {detail}")
        finally:
            os.unlink(tmp)


def check_refs(path, page):
    base = os.path.dirname(path)
    for tag, key, value, line in page.refs:
        v = value.strip()
        if not v or v.lower().startswith(EXTERNAL):
            continue
        p = unquote(urlparse(v).path)
        if not p:
            continue
        if p.startswith(SITE_PREFIX) or p == SITE_PREFIX.rstrip("/"):
            target = os.path.join(ROOT, p[len(SITE_PREFIX):])
        elif p.startswith("/"):
            target = os.path.join(ROOT, p.lstrip("/"))
        else:
            target = os.path.join(base, p)
        target = os.path.normpath(target)
        if os.path.isdir(target):
            target = os.path.join(target, "index.html")
        if not os.path.exists(target):
            errors.append(f'{rel(path)}:{line}: <{tag} {key}="{value}"> points to a missing file')


def read(*parts):
    with open(os.path.join(ROOT, *parts), encoding="utf-8") as f:
        return f.read()


def check_listing():
    has_catalog = os.path.isfile(os.path.join(ROOT, "assets", "catalog.js"))
    catalog = read("assets", "catalog.js") if has_catalog else ""
    home = read("index.html") if has_catalog else ""
    for subject in SUBJECTS:
        subject_dir = os.path.join(ROOT, subject)
        index = os.path.join(subject_dir, "index.html")
        if not os.path.isfile(index):
            continue
        with open(index, encoding="utf-8") as f:
            listing = f.read()
        for name in sorted(os.listdir(subject_dir)):
            module = os.path.join(subject_dir, name, "index.html")
            if os.path.isfile(module) and 'http-equiv="refresh"' in read(subject, name, "index.html"):
                continue  # a page that only sends visitors to its new address
            if os.path.isfile(module) and f'href="{name}/"' not in listing:
                errors.append(f"{subject}/{name}/ is not listed on {subject}/index.html")
            if os.path.isfile(module) and has_catalog:
                if f'"{subject}/{name}": {{' not in catalog:
                    errors.append(f"{subject}/{name}/ is not listed in assets/catalog.js")
                if f'href="{subject}/{name}/"' not in home:
                    errors.append(f"{subject}/{name}/ is not listed on index.html")


def offline_files():
    """Everything a visitor needs. Share images, README pictures, documents and tools are left out."""
    wanted = (".html", ".js", ".css", ".json", ".webmanifest", ".webp", ".jpg", ".png", ".ico", ".glb", ".bin", ".woff2")
    skip = {"404.html", "sw.js", "offline.json"}
    found = []
    for dirpath, dirnames, filenames in os.walk(ROOT):
        dirnames[:] = sorted(d for d in dirnames if not d.startswith(".") and d not in SKIP_DIRS)
        for name in filenames:
            path = rel(os.path.join(dirpath, name)).replace(os.sep, "/")
            if name.endswith(wanted) and path not in skip and not path.startswith(("assets/og/", "assets/preview/")):
                found.append(path)
    return sorted(found)


def check_offline():
    path = os.path.join(ROOT, "offline.json")
    if not os.path.isfile(os.path.join(ROOT, "sw.js")):
        return
    files = offline_files()
    if WRITE_OFFLINE:
        with open(path, "w", encoding="utf-8") as f:
            json.dump(files, f, indent=0)
            f.write("\n")
    listed = json.loads(read("offline.json")) if os.path.isfile(path) else []
    for name in sorted(set(files) - set(listed)):
        errors.append(f"offline.json: {name} is missing (run check_site.py --write-offline)")
    for name in sorted(set(listed) - set(files)):
        errors.append(f"offline.json: {name} does not exist any more (run check_site.py --write-offline)")


def main():
    count = 0
    for path in html_files():
        count += 1
        with open(path, encoding="utf-8") as f:
            page = Page()
            page.feed(f.read())
        check_scripts(path, page)
        check_refs(path, page)
    check_listing()
    check_offline()
    print(f"Checked {count} HTML files.")
    if errors:
        print()
        print(f"{len(errors)} problem(s) found:")
        for e in errors:
            print(f"  - {e}")
            if os.environ.get("GITHUB_ACTIONS"):
                print(f"::error::{e}")
        sys.exit(1)
    print("All checks passed.")


if __name__ == "__main__":
    main()
