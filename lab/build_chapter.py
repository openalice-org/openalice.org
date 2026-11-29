#!/usr/bin/env python3
"""Generate a shareable chapter with static preview metadata from the diary."""

import argparse
from html import escape, unescape
from pathlib import Path
import re


def build_chapter(slug):
    if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", slug):
        raise ValueError("Use an existing chapter ID as the slug")
    lab = Path(__file__).resolve().parent
    diary = (lab / "index.html").read_text()
    articles = re.findall(r'  <article id="([^"]+)"[^>]*>.*?  </article>', diary, re.S)
    if articles.count(slug) != 1:
        raise ValueError(f"Expected exactly one chapter named {slug}")
    article = re.search(r'  <article id="' + re.escape(slug) + r'"[^>]*>.*?  </article>', diary, re.S).group()

    def text(pattern):
        match = re.search(pattern, article, re.S)
        if not match:
            raise ValueError("Chapter must have a title, date and description")
        return unescape(re.sub(r"<[^>]+>", "", match.group(1))).strip()

    text(r'<time\b[^>]*>(.*?)</time>')  # Validate the date independently of the heading.
    heading = text(r'<h2\b[^>]*>(.*?)</h2>')
    caption = text(r'<article\b[^>]*\bdata-description="([^"]*)"')
    title = f"{heading} · Lab diary · OpenAlice"
    url = f"https://openalice.org/lab/{slug}/"
    metadata = f'''  <base href="/lab/">
  <link rel="canonical" href="{url}">
  <meta name="description" content="{escape(caption, quote=True)}">
  <meta property="og:type" content="article">
  <meta property="og:site_name" content="OpenAlice">
  <meta property="og:title" content="{escape(title, quote=True)}">
  <meta property="og:description" content="{escape(caption, quote=True)}">
  <meta property="og:url" content="{url}">
  <meta property="og:image" content="https://openalice.org/alice.png">
  <meta property="og:image:alt" content="Alice illustration">
  <meta name="twitter:card" content="summary">
  <meta name="twitter:title" content="{escape(title, quote=True)}">
  <meta name="twitter:description" content="{escape(caption, quote=True)}">
  <meta name="twitter:image" content="https://openalice.org/alice.png">'''
    page = re.sub(r"<main>.*?</main>", lambda _: f"<main>\n{article}\n</main>", diary, count=1, flags=re.S)
    page = page.replace("  <title>Lab diary · OpenAlice</title>", f"  <title>{escape(title)}</title>\n{metadata}")
    page = page.replace('class="brand" href="../"', 'class="brand" href="/lab/"')
    page = page.replace('<footer>OpenAlice · Lab diary</footer>', f'<footer><a href="/lab/#{slug}">Back to lab diary</a> · OpenAlice</footer>')
    destination = lab / slug / "index.html"
    destination.parent.mkdir(exist_ok=True)
    destination.write_text(page)
    print(url)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("chapter", help="Existing article ID in lab/index.html")
    build_chapter(parser.parse_args().chapter)
