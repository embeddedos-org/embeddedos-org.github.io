# embeddedos-org.github.io: data flow

- Status: Proposed
- Last verified against: master at 9bf97aa
- Organisation design: EoS v10.2.1 (`.github/docs/ecosystem/`)

## Data objects and formats

| Object | Format | Where it lives | Cross-repository contract |
| --- | --- | --- | --- |
| Page content | HTML with inline JSON-LD and meta tags | `*.html`, `docs/*.html`, `stacks/*.html`, `eApps/index.html`, `downloads/index.html` | None today. Target: generated from EC08 and EC06 data (EI11b) |
| Board and target lists | Hand-written HTML | `index.html` ("Supported Hardware", line 885), `hardware-lab.html` | None today. Target: EC02 records (EB:B06) |
| Stack descriptions | Hand-written HTML quoting an eFab manifest | `stacks/index.html`, `stacks/eai-edge.html` | None today. Target: EC08 stack lock and release record |
| Search index | JavaScript array of page title, URL, description, keywords | `js/search.js` (`pages`) | None |
| eBot answers | JavaScript array of keyword lists and answer text | `js/ebot-chat.js` (`KB`) | None |
| Sitemap | XML sitemap | `sitemap.xml` | None |
| Build manifest data | JSON | `docs/manifest.json` (no consumer found) | None |
| Long-form guide | Markdown | `docs/embeddedos-ecosystem-guide.md` | None |
| Recent searches | JSON string in browser `localStorage`, key `eos_recent_searches` | Visitor's browser only | None |
| Pages artifact | Tarball made by `actions/upload-pages-artifact` from the repository root | GitHub Pages | None |
| Test and audit outputs | Playwright reports, `link-report.json`, `broken-links.txt`, `.lighthouseci/` | Workflow artifacts (`nightly.yml`, 30-day retention; `deploy.yml` and `pr-check.yml` on failure) | None; these are not EC06 receipts |
| Broken-link and test-failure reports | GitHub issues labelled `ci-automated` | This repository's issue tracker (`nightly.yml`) | None |
| Media | PNG screenshots, MP4 videos | `docs/screenshots/`, `docs/videos/` (one MP4 is about 15 MB) | None |

## Flow diagram

```mermaid
flowchart LR
  AUTH["Maintainer edits"] --> SRC["HTML, JS, CSS in repository"]
  COMP["Component READMEs"] -.->|"copied by hand"| AUTH
  SRC --> DEP["deploy.yml: Playwright, then upload"]
  DEP --> PAGES["GitHub Pages"]
  PAGES --> BR["Visitor browser"]
  BR --> LS["localStorage: recent searches"]
  SRC --> NIGHT["nightly.yml audit"]
  NIGHT --> ART["Workflow artifacts (30 days)"]
  NIGHT --> ISS["GitHub issues (ci-automated)"]
  SRC --> BUILD["scripts/build-deploy.py"]
  BUILD --> DIST["dist/ (local, git-ignored)"]
```

Caption: current state.

```mermaid
flowchart LR
  LOCK["embeddedos-stack: EC08 stack lock and release"] --> GEN["github.io generator"]
  REC["EC06 test receipts"] --> GEN
  CAP["EC02 target capability records"] --> GEN
  INV["Single org inventory (OD-1)"] --> GEN
  GEN --> PAGESRC["Generated pages with source commit"]
  PAGESRC --> CHECK["ci.yml: generation and claim checks"]
  CHECK --> PUB["Publish"]
```

Caption: target (v10.2.1), from [ADR-203][adr-203], EI11b and EB:B06.

## Persistence

- All page content persists in Git on `master`; no database or server-side
  store exists (`.github/workflows/deploy.yml` publishes files as stored).
- `dist/` is a local build output and is git-ignored (`.gitignore`).
- Workflow artifacts expire: `nightly.yml` and `ci.yml` set
  `retention-days: 30`.
- The only browser-side persistence is the recent-search list in
  `localStorage` (`js/search.js`, `RECENT_KEY`).

## Provenance and evidence records produced

The repository produces no provenance or evidence record in the sense of
[ADR-205][adr-205] or [ADR-208][adr-208]. Playwright, linkinator and
Lighthouse outputs are kept as workflow artifacts and are not typed receipts
with pass, fail, blocked or not-run results (EC06). Page text does not record
which component commit, manifest or receipt a statement came from.

Target: each generated page records the embeddedos-stack commit and the
receipt digests it was built from, and shows the evidence dimension of every
status it displays ([ADR-208][adr-208] clauses 1 and 6; [ADR-209][adr-209];
EI11b).

## Current state

| Statement | Evidence |
| --- | --- |
| No page reads EC02, EC06 or EC08 data; all catalogue content is typed into HTML | `stacks/`, `index.html`, `docs/*.html`; no generator in `scripts/` |
| Test outputs are workflow artifacts only | `.github/workflows/nightly.yml`, `deploy.yml`, `pr-check.yml` |
| Large media files are committed to Git | `docs/videos/embeddedos-org_github_io_marketing.mp4` (about 15 MB) |

## Target state (v10.2.1)

| Requirement | Source |
| --- | --- |
| Portal status pages are generated from embeddedos-stack manifests and receipts | EI11b; [ADR-203][adr-203] |
| Support status is generated from scope-bound receipts, never from catalogue records | EI11b; EB:B06; [ADR-208][adr-208] clause 8 |
| The repository names its evidence store, retention and owner, and large media are not committed to Git | [ADR-208][adr-208] clause 7; EI18 |

## Gaps

| Gap | Evidence | Tracked by |
| --- | --- | --- |
| No consumer of EC08 or EC06 data; stack and status content is hand-typed | `stacks/index.html`, `stacks/eai-edge.html`; no generator in `scripts/` | EI11b ([EoStudio#150][ei11b]) |
| No consumer of EC02 records for board and target lists | `index.html` line 885; `hardware-lab.html` | EB:B06 ([ebuild#561][b06]) |
| No named evidence store; large media committed | `docs/videos/` MP4 files; no evidence-store statement in the repository | EI18 ([.github#58][ei18]) |

[adr-203]: https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-203-one-composer-one-contract-index-domain-owned-schemas.md
[adr-205]: https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-205-separate-draft-evidence-generation-signing-and-field-authority.md
[adr-208]: https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-208-typed-evidence-per-target-operation-and-artifact.md
[adr-209]: https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-209-envirosense-first-reference-product.md
[ei11b]: https://github.com/embeddedos-org/EoStudio/issues/150
[b06]: https://github.com/embeddedos-org/ebuild/issues/561
[ei18]: https://github.com/embeddedos-org/.github/issues/58
