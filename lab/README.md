# Lab diary

One unlisted page at `/lab/` holds dated entries, newest first (descending chapter number). The public site navigation does not link here. The page requests `noindex`; it is accessible without authentication.

Each entry pairs a frozen interactive snapshot on the left with a walkthrough on the right. Both expand independently inside the browser viewport, without entering browser fullscreen. Escape, the collapse arrow or the backdrop closes the expanded panel; the prototype and video stay mounted. Narrow screens stack them. The hosted preview omits the optional lab-note query parameter, since the diary supplies its context. Use a descriptive chapter title, with the date and source link in a quiet metadata row below it. Add future entries at the top of `index.html`, with distinct topic-and-date anchors; the page also sorts entries by their stable chapter numbers, highest first. Keep earlier snapshot assets unchanged so the diary records what was explored at that time.

Implementation PRs are linked separately below the media. They are reviewable code changes, not completed-issue checkboxes; follow their GitHub link for draft, open, closed or merged status. Existing issue links remain independent.

## Chapter numbers and status

Assign each new article a stable `data-chapter` number and use the same number in its heading. Numbers increase from oldest to newest; do not renumber earlier chapters. Same-day chapters have distinct numbers. Regenerate all chapter pages after changing shared diary markup or styling.

The header lists each linked issue once. Open issues show a short editorial
note, and closed issues start collapsed. The generator reads the canonical
links from the chapter lists. Put a short `data-note` on one occurrence of
each link, with the verified `data-recorded` state, `data-checked` date
and optional `data-reason` for the offline view. One GitHub request per
unique issue updates both the header and local checklists.

Link follow-up issues using `li[data-issue]` with a canonical public GitHub issue URL. `issue-status.js` reads GitHub's public API with GET requests only. The local checklists distinguish closures marked not planned. Session caching lasts five minutes. Refresh bypasses it. If GitHub is unavailable, the header shows a saved status or a dated snapshot. Links without either appear under Status unavailable. With JavaScript disabled, the dated links still work.

Issue completion does not mean a sketch is superseded. Only after an explicit editorial decision, add `data-superseded-by="later-chapter-slug"` to the older article and regenerate the pages. The generator inserts a visible successor link in the diary and the standalone page and rejects missing or earlier targets. No chapters have been marked superseded yet. Closed issues remain visible in superseded chapters.

Validation: `node --test lab/tests/issue-status.test.mjs`. Generate each chapter with `python3 lab/build_chapter.py <slug>`.

## 26 December 2026 — Tracing the roots of spinouts

[Chapter 13](https://openalice.org/lab/tracing-the-roots-of-spinouts-2026-12-26/)
compares two editions of the map in [chapter 9 of the Qstreams report](https://prenovation.org/qstreams-report/#section9).
**Before** preserves the original map and its 35 organisations. **After**
opens the revised map. Under Connections, follow QET Sweden and
Intermodulation Products to the 34 papers that Per Delsing and
David B. Haviland published together.

The [standalone comparison](assets/tracing-the-roots-of-spinouts-2026-12-26/index.html)
contains both snapshots and their assets. Add `?view=before` to open the
earlier map first. The [walkthrough](assets/tracing-the-roots-of-spinouts-walkthrough-2026-12-26.mp4)
keeps the full 2:52 recording and original audio, with optional English
[captions](assets/tracing-the-roots-of-spinouts-walkthrough-2026-12-26.vtt).

## 20 December 2026 — Follow the Money

[Chapter 12](https://openalice.org/lab/follow-the-money-2026-12-20/) follows
research funding from the Quantum map to individual projects. **Current** is
the frozen Sketch from chapter 11. **Sketch** adds a funding layer, a treemap
and project timelines. [Application draft #43](https://github.com/openalice-org/open-alice/pull/43)
builds on #38. The live map stays unchanged.

In Sweden, look up **The European PILOT** in both sources. KTH receives a
share of the CORDIS grant and administers a separate Swecris award. For
CORDIS, publication links and author affiliations let us follow papers
and citations. [Issue #42](https://github.com/openalice-org/open-alice/issues/42)
tracks the missing grant-to-paper evidence for Swecris. Photonics and
Nanofabrication still use simulated data.

The [interaction walkthrough](assets/follow-the-money-walkthrough-2026-12-20.mp4)
keeps the full 2:55 recording and original AAC audio, cropped to the
2096 × 1602 application viewport. The [backend and data film](assets/follow-the-money-companion-2026-12-20.mp4)
runs 4:49 with English AI narration. Both have optional English captions.

The [source archive](assets/follow-the-money-source-2026-12-20.tar.gz)
contains the comparison, frozen baseline and data notes.
The [manifest](assets/follow-the-money-manifest-2026-12-20.json)
records file checksums and the application commit.

## 19 December 2026 — Deep Ontology

[Chapter 11](https://openalice.org/lab/deep-ontology-2026-12-19/) pairs the finished
Sketch from chapter 10 with a new comparison of subjects, time and cross-field
layers. The separate [application draft #38](https://github.com/openalice-org/open-alice/pull/38)
is stacked on #37. Publishing this chapter leaves the live map unchanged.

The Quantum layers use dated title matches. Photonics, Nanofabrication,
overlaps and Sensing subdomains are simulated. The recording predates the
demo labels and aliases used for shared profiles in the published Sketch.

The full 5:23 walkthrough keeps the application viewport at 2144 × 1950
and the original AAC audio. The browser tabs and surrounding margins are
outside the crop. The source archive includes the comparison and frozen
Current build. File checksums are in `assets/deep-ontology-manifest-2026-12-19.json`.

[Two kinds of zero](assets/deep-ontology-companion-2026-12-19.mp4) is the
1:22 companion film beneath the walkthrough. It uses English AI narration
and optional captions to explain the country counts and field overlaps.

## 18 December 2026 — Blink of an Eye

Chapter 10: `https://openalice.org/lab/blink-of-an-eye-2026-12-18/`.
The frozen Current / Sketch comparison explores full panel hide/restore, the
blinking eye, contextual gear/sliders controls, stacked checkbox options and
patent-holder selection across all five views. The application handoff is
[draft PR #37](https://github.com/openalice-org/open-alice/pull/37), stacked on
PR #33. The application diff excludes the comparison shell and retains Geo startup;
the exact lab source archive retains its independent preview preferences.

The full 2:25 recording is preserved as 1600 × 1306, 30fps H.264/AAC MP4 with
fast-start metadata and audio. No trim or crop was applied. The original remains
on its owner's Desktop. Source and snapshot SHA-256 hashes, plus the video hash,
are in `assets/blink-of-an-eye-manifest-2026-12-18.json`. The public source archive
contains the exact working source/data and frozen Current build, with dependency
installation instructions and integration notes; no node_modules or Git metadata.

The current export has counts but no individual patent arrays: 3,084 is not a
verified distinct patent count. Periods select researchers, not patent dates.
Motion hardening, data semantics and integration with current main remain draft
work. Publication does not merge or deploy PR #37; earlier chapters remain intact.

## 12–13 December 2026 — Five Kinds of Failure

Chapter 9: `https://openalice.org/lab/five-kinds-of-failure-2026-12-13/`.
Current and A–F remain selectable, including all five E styles. F opens first.
No sketch is a chosen direction; the chapter documents unresolved exploration.
The private source archive preserves source/data, portable preview, baseline and
historical checkpoints. Earlier snapshots are unchanged.

The complete 4:01 walkthrough is a 1600px-wide, 30fps H.264/AAC MP4 with audio
and fast-start metadata. The original recording remains on the local Desktop.
Publication does not merge or deploy the application PR.

## 11 December 2026 — Coherent Chrome

Chapter 8: `https://openalice.org/lab/less-chrome-2026-12-11/`. The reviewed Sketch opens at New Nordics, with Current available for comparison. One geographic panel spans the graphical views, sorting stays in the panel, and the footer picker owns parent navigation. Icon-only view choices, scope-driven box/density representations and two domain-view checkboxes reduce the controls. Grouping by primary domain fades out the triangle and moves labels to the groups; patent filtering and panel transitions animate in stages.

The 6:05 walkthrough is a 1600-pixel-wide, 30 fps H.264/AAC MP4 with fast-start metadata. The runnable snapshot, reviewed source, baseline archive and checksums are retained behind the source-code link. The MP4 is the retained walkthrough; no additional original is archived. Baseline: `86278492c055ffa1792e25b6425e968584fb39f2`. Build: `npm run build -- --base ./`. Only the packaged title and relative favicon reference differ from the working source. Earlier snapshot assets remain unchanged. The implementation is tracked in [PR #33](https://github.com/openalice-org/open-alice/pull/33). Publishing the diary does not deploy the application.

The current export has aggregate patent counts but no individual records. Years filter researchers, not patent application dates, and aggregate totals are not verified distinct patent counts. The source archive records this limitation and the remaining regression checks.

## 6 December 2026 — Alternative Death Star Dynamics

Chapter 7: `https://openalice.org/lab/alternative-death-star-dynamics-2026-12-06/`. The reviewed Sketch opens at New Nordics, with Current available for comparison. The wheel keeps its total size and taxonomy order while fields and blocks reshape with the chosen entity and period. The final arrival is Grow + turn followed by an overlapping clockwise label wave; no test controls remain.

Splinter previews, geographic navigation, panel transitions and metadata highlights animate coherently. A pinned subject survives same-level comparisons and period changes, but clears when moving between region, country and university. Profile captions follow the previewed entity and remain independent of period. Field size means researcher share; block size means period-specific quantum-paper weight within a field; continuous colour bands show whole-profile classification scores. Detailed definitions, validation and open questions are in the source-code archive's DESIGN.md.

The 3:16 walkthrough is a 1600-pixel-wide, 30 fps H.264/AAC MP4 with fast-start metadata. The complete original recording, exact working source, portable build, baseline source and checksums are retained privately. Shared-journey baseline: `86a3750a7c5159f01f7ea1f011daffe24fbc93b0`. Build: TypeScript app check, then `vite build --configLoader runner --base ./`. Earlier chapter snapshots and the integration branch are unchanged; this publication does not deploy to the live application.

## 3 December 2026 — Calmer death star

Share this chapter at `https://openalice.org/lab/calmer-death-star-2026-12-03/`. Current opens first. Sketch keeps the discipline mosaic while exploring quieter labels, country-to-university navigation, animated lists and a staged, raised researcher focus. The meaning of block area and sampled colours remains an explicit design/data question in the archive notes.

The 4:19 walkthrough is a 1600-pixel-wide, 30fps H.264/AAC MP4 with fast-start metadata. Source, portable build, exact baseline and original recording are retained with the source-code link. Baseline: `e72263d0f968808434d2f4411e1b50c061615475`. Build command: `npm run build -- --base ./`. Earlier chapters and snapshots remain unchanged; this publication does not change the live application.

Implementation and investigation follow-up: [navigation and roster #22](https://github.com/openalice-org/open-alice/issues/22), [labels and metadata #23](https://github.com/openalice-org/open-alice/issues/23), [researcher focus #24](https://github.com/openalice-org/open-alice/issues/24), and [area/colour semantics #21](https://github.com/openalice-org/open-alice/issues/21). These are linked from the diary entry and its generated chapter page.

## 2 December 2026 — Calmer country view

Share this chapter at `https://openalice.org/lab/calmer-country-view-2026-12-02/`. Current opens first. Sketch explores Sweden with institution logos outside the country, coordinated arrivals and leader lines, outward-facing information cards and full domain rankings. Country points and research data are unchanged.

The 2:00 walkthrough is a 1600-pixel-wide, 30fps H.264/AAC MP4 with fast-start metadata. Source, portable build, exact baseline and original recording are retained with the source-code link. Baseline: `e72263d0f968808434d2f4411e1b50c061615475`. Build command: `npm run build -- --base ./`. Earlier chapters and snapshots remain unchanged; this publication does not change the live application.

## 29 November 2026 — Cleaner landing page

Share this chapter at `https://openalice.org/lab/cleaner-landing-page-2026-11-29/`. Current opens first; Sketch explores a brief arrival, domain totals, People/Papers selection and animated eight-country rankings. Source data and country outlines are preserved; the Norway marker is repositioned just north of Oslo.

The 1:52 walkthrough is a 1600-pixel-wide H.264/AAC MP4 with fast-start metadata. Source, a runnable build, original recording and design/integration notes are retained with the source-code link. Build command: `npm run build -- --base ./`. Earlier chapter articles and snapshot files are unchanged; no live-app code is altered.

Follow-up: [country selection and reduced motion #25](https://github.com/openalice-org/open-alice/issues/25), [domain/People/Papers exploration #26](https://github.com/openalice-org/open-alice/issues/26), [ranking and period motion #27](https://github.com/openalice-org/open-alice/issues/27).

## 29 November 2026 — Researcher list

Share this chapter at `https://openalice.org/lab/researcher-list-2026-11-29/`. Its static Open Graph description is the chapter's one-line caption. The page shows the same prototype and recording, with Current selected by default, and links back to the full diary. The existing fragment link still works, but fragments are not sent in HTTP requests and cannot select chapter-specific preview metadata. Messaging apps control preview rendering and caching; existing messages may retain their earlier preview.

After editing this chapter's diary presentation, regenerate its share page with `python3 lab/build_chapter.py researcher-list-2026-11-29`. For a future chapter, use its article ID. Diary headings link to their own fragment on the diary page, with native smooth scrolling and a small top margin. Reduced-motion preferences retain immediate scrolling; the generated chapter URL is available separately for sharing. The generator reuses the diary layout, caption and frozen asset URLs; it does not copy or modify snapshot assets. Do not replace this page with a redirect or metadata added only by JavaScript: the description must be present in the initial HTML response.

Explore a researcher in place, then follow collaborators through the list and back.

The frozen comparison under `assets/researcher-list-2026-11-29/` opens Current by default. Current is the existing list snapshot; Sketch unfolds the full researcher view directly within the row and supports same-tab collaborator navigation with Back/Forward. Design choices and the data/integration handoff remain in the private archive behind the source-code link; the public chapter keeps the prototype and recording in focus. Topics remains a clearly labelled mock for Kersti pending verified OpenAlex JSON.

The 3:17 walkthrough is a 1600-pixel-wide H.264/AAC MP4 with fast-start metadata. The original recording and runnable source/build archive are private release attachments. The recording precedes the final removal of the extra “show all” line and the unified paper/year pop with soft glow and corrected overlap. Build command: `npm run build -- --base ./`. The 22 and 28 November assets and article blocks are unchanged; no live-app source is altered.

## 28 November 2026 — Researcher view

The static comparison under `assets/researcher-view-2026-11-28/` opens Current by default and offers Sketch as a second tab. Current preserves application revision `4980e70a7c1f33d4e4c5173b1df80709d0c6e4b4`, with only a researcher deep link and relative asset paths added. Sketch uses the dataset's UMAP topic positions and an optional chronological line through each year's most-cited paper. Neither the current application nor the earlier diary snapshot is replaced.

Built with `npm run build -- --base ./`; the application, comparison baseline and data are served together. Hosted HTML requests no indexing. The 4:44 MP4 is a 1600-pixel-wide H.264/AAC viewing copy with fast-start metadata. The original recording is retained separately.

## 22 November 2026 — Researcher view

The static application under `assets/researcher-view-2026-11-22/` contains the Current, Simplified and Embedding-based sketches. Embedding positions are simulated from titles. The application and its data are served together; no build or API service is needed for playback. Local fonts retain their licence notices.

The application was built from the unchanged 22 November snapshot source, with Vite’s base URL set to `/lab/assets/researcher-view-2026-11-22/`. The HTML title and indexing metadata were adjusted for this hosted copy. The MP4 walkthrough is a compressed viewing copy.
