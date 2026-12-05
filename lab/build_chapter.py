#!/usr/bin/env python3
"""Generate a shareable chapter with static preview metadata from the diary."""

import argparse
from html import escape, unescape
from pathlib import Path
import re


def sync_chapter_metadata(diary):
    """Keep stable numbering and explicit supersession links in static HTML."""
    articles = list(re.finditer(r'  <article id="([^"]+)"[^>]*>.*?  </article>', diary, re.S))
    chapters = {}
    numbers = set()
    for match in articles:
        article = match.group()
        number_match = re.search(r'data-chapter="([1-9][0-9]*)"', article)
        if not number_match:
            raise ValueError(f"Missing stable chapter number: {match.group(1)}")
        number = int(number_match.group(1))
        if number in numbers:
            raise ValueError(f"Duplicate chapter number: {number}")
        numbers.add(number)
        chapters[match.group(1)] = number
    for match in reversed(articles):
        article = re.sub(r'\n      <p class="chapter-superseded">.*?</p>', '', match.group(), flags=re.S)
        successor = re.search(r'data-superseded-by="([^"]+)"', article)
        if successor:
            target = successor.group(1)
            if target not in chapters or chapters[target] <= chapters[match.group(1)]:
                raise ValueError("A superseding chapter must exist and have a later number")
            note = f'\n      <p class="chapter-superseded">Superseded by <a href="/lab/{target}/">chapter {chapters[target]}</a>.</p>'
            article = re.sub(r'(<p class="chapter-status"[^>]*>.*?</p>)', lambda m: m.group() + note, article, count=1, flags=re.S)
        diary = diary[:match.start()] + article + diary[match.end():]
    return diary


def sync_issue_overview(diary):
    """Derive the header overview from chapter lists, never a second issue registry."""
    articles = re.findall(r'  <article id="([^"]+)"[^>]*>.*?  </article>', diary, re.S)
    blocks = [re.search(r'  <article id="' + re.escape(slug) + r'"[^>]*>.*?  </article>', diary, re.S).group() for slug in articles]
    blocks.sort(key=lambda block: int(re.search(r'data-chapter="(\d+)"', block).group(1)), reverse=True)
    groups = []
    urls = set()
    for block in blocks:
        slug = re.search(r'<article id="([^"]+)"', block).group(1)
        heading = re.search(r'<h2><a[^>]*>(.*?)</a></h2>', block, re.S).group(1)
        rows = re.findall(r'<li data-issue="[^"]+">.*?</li>', block, re.S)
        urls.update(re.findall(r'data-issue="([^"]+)"', ''.join(rows)))
        status = f'{len(rows)} linked issues · status not checked' if rows else 'No linked issues'
        content = '<ul>\n' + '\n'.join(rows) + '\n</ul>' if rows else ''
        successor = re.search(r'<p class="chapter-superseded">.*?</p>', block, re.S)
        groups.append(f'''      <section class="issue-overview-group entry-issues">
        <h3><a href="/lab/#{slug}">{heading}</a></h3>
        <p class="chapter-status" aria-live="polite">{status}</p>
        {successor.group() if successor else ''}
        {content}
      </section>''')
    overview = f'''  <!-- issue-overview:start -->
  <details class="issue-overview">
    <summary>Issues by chapter <span class="overview-status" aria-live="polite">{len(urls)} linked issues · status not checked</span></summary>
    <div class="issue-overview-body">
      <p class="issue-sync">Open and closed issues, read from GitHub. <button type="button" class="issue-refresh" hidden>Refresh status</button></p>
{chr(10).join(groups)}
    </div>
  </details>
  <!-- issue-overview:end -->'''
    overview = '\n'.join(line.rstrip() for line in overview.splitlines())
    pattern = r'  <!-- issue-overview:start -->.*?  <!-- issue-overview:end -->'
    if re.search(pattern, diary, re.S):
        return re.sub(pattern, lambda _: overview, diary, count=1, flags=re.S)
    return diary.replace('</header>', overview + '\n</header>', 1)


def build_chapter(slug):
    if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", slug):
        raise ValueError("Use an existing chapter ID as the slug")
    lab = Path(__file__).resolve().parent
    source = lab / "index.html"
    original = source.read_text()
    diary = sync_issue_overview(sync_chapter_metadata(original))
    if diary != original:
        source.write_text(diary)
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
