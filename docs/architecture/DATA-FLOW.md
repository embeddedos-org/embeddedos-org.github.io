# embeddedos-org.github.io: data flow

- Status: Proposed
- Last verified against: master at 9bf97aa
- Organisation design: EoS v10.2.1 (`.github/docs/ecosystem/`)

## Data objects and formats

| Object | Format | Where it lives | Cross-repository contract |
| --- | --- | --- | --- |
| Page content | HTML with inline JSON-LD (schema.org `WebSite`, `Organization`, `TechArticle`, `CollectionPage` and others) and Open Graph and Twitter meta tags | `*.html`, `docs/*.html`, `stacks/*.html`, `eApps/index.html`, `downloads/index.html` | None today. Target: generated from EC08 and EC06 data (EI11b) |
| Board and target lists | Hand-written HTML | `index.html` ("Supported Hardware", line 885), `hardware-lab.html` (six board guides), `flow.html` ("Hardware Targets") | None today. Target: EC02 records (EB:B06); the portal use of hardware facts has no contract row yet (EI29) |
| Stack descriptions and pins | Hand-written HTML quoting an eFab manifest; eNI, eIPC and eAI pinned at `v0.1.0` | `stacks/index.html`, `stacks/eai-edge.html` lines 119-134 | None today. Target: EC08 stack lock and release record; pin authority is OD-2 |
| Component reference text | Hand-written HTML with typed version labels | `docs/*.html` | None today. Target: register F12 and S2-29 (versioned, evidence-derived) |
| Search index | JavaScript array of `{t, u, d, k}` objects (22 entries) plus 16 inline arrays of `{t, u, d}` | `js/search.js` (`pages`); inline `EosSearch` in `docs/`, `eApps/`, `downloads/` pages | None |
| eBot answers | JavaScript array of `{q: [keywords], a: markdown}` (22 entries) | `js/ebot-chat.js` (`KB`) | None |
| Navigation and footer | JavaScript array `NAV_LINKS` and HTML string `FOOTER_INNER_HTML` | `js/site-chrome.js` | None |
| Sitemap | XML sitemap, 34 `<loc>` entries | `sitemap.xml` | None |
| Build-chain manifest | JSON with `$schema` `https://embeddedos.org/manifest-schema/v1.json`, `version` `1.2.0`, nine `buildChain.stages` | `docs/manifest.json` (no consumer found) | None; not in the [contract index][contracts] |
| Long-form guide | Markdown with YAML front matter | `docs/embeddedos-ecosystem-guide.md` | None |
| Book covers | PNG, 1600 x 2400 px | Written to `<ORG_DIR>/<repo>/docs/book/cover.png` by `scripts/generate-covers*.py` (`ORG_DIR` is the parent directory, or a hard-coded absolute path in `generate-covers-pro.py`); read by `books.html` from `raw.githubusercontent.com/embeddedos-org/<repo>/master/docs/book/cover.png` | None |
| Social preview image | PNG, 1200 x 630 px | `og-image.png` (written by `scripts/generate-og-image.py`) | None |
| Recent searches | JSON string array (at most 5) in browser `localStorage`, key `eos_recent_searches` | Visitor's browser only (`js/search.js`) | None |
| Pages artifact | Tarball made by `actions/upload-pages-artifact` from the repository root | GitHub Pages (`deploy.yml`) | None |
| Minified tree | Copy of the publishable files with comments and inter-token whitespace removed | `dist/` (git-ignored; `scripts/build-deploy.py`) | None |
| Release tarball | `embeddedos-org-web-<tag>-web.tar.gz` of `dist/` | GitHub release asset (`ci.yml` job `release`) | None; EC07 lists no producer here |
| Release pointer | Git branch `release` set to the commit of the latest `vX.Y.Z` or `vX.Y.Z-rc.N` tag | `sync-release-branch.yml` | None |
| Test and audit outputs | Playwright HTML report and `test-results/`, linkinator JSON (`link-report.json`), `broken-links.txt`, `test-output.txt`, `.lighthouseci/` | Workflow artifacts (`nightly.yml`, 30 days; `deploy.yml` and `pr-check.yml` on failure; `ci.yml` build artifact `embeddedos-org-web-build`, 30 days) | None; these are not EC06 receipts |
| Simulation screenshots | PNG | `test-screenshots/` and `test-screenshots/mobile/` created by `tests/simulation/*.py` (not tracked) | None |
| Broken-link and test-failure reports | GitHub issues labelled `ci-automated` (and `links`) | This repository's issue tracker (`nightly.yml`) | None |
| Media | PNG screenshots, MP4 videos | `docs/screenshots/`, `docs/videos/` (one MP4 is about 15 MB) | None |

## Flow diagram

```mermaid
flowchart LR
  AUTH["Maintainer edits"] --> SRC["HTML, JS, CSS, JSON in repository"]
  COMP["Component READMEs"] -.->|"copied by hand"| AUTH
  COVERGEN["scripts/generate-covers*.py"] -->|"cover.png"| SIBL["Sibling checkouts"]
  SIBL -->|"pushed by each repository"| RAW["raw.githubusercontent.com master"]
  SRC --> DEP["deploy.yml: Playwright, then upload"]
  DEP --> PAGES["GitHub Pages"]
  PAGES --> BR["Visitor browser"]
  RAW -->|"books.html images"| BR
  BR --> LS["localStorage: recent searches"]
  SRC --> NIGHT["nightly.yml audit"]
  NIGHT --> ART["Workflow artifacts (30 days)"]
  NIGHT --> ISS["GitHub issues (ci-automated)"]
  SRC --> BUILD["scripts/build-deploy.py"]
  BUILD --> DIST["dist/ (git-ignored)"]
  DIST -->|"ci.yml on tag v*"| REL["GitHub release tarball"]
```

Caption: current state.

```mermaid
flowchart LR
  LOCK["embeddedos-stack: EC08 stack lock and release"] --> GEN["github.io generator"]
  REC["EC06 test receipts"] --> GEN
  CAP["EC02 target capability records"] --> GEN
  INV["Single org inventory (OD-1)"] --> GEN
  GEN --> PAGESRC["Generated pages with source commit and receipt digests"]
  PAGESRC --> CHECK["ci.yml: generation, scope and support-term checks"]
  CHECK --> PUB["Publish"]
```

Caption: target (v10.2.1), from [ADR-203][adr-203], [ADR-204][adr-204],
[ADR-210][adr-210], EI11b and EB:B06.

## Flow-matrix rows

The [flow matrix][flows] (flows F01 to F34 between zones Z0 to Z6) is a
runtime and engineering matrix. The design places the portal in no zone
(EI30); this set reads its CI and publishing as Z5 engineering and CI (see
[SECURITY-ARCHITECTURE.md](SECURITY-ARCHITECTURE.md#trust-boundaries-and-zones)).
Under that reading the repository takes part in these rows:

| Flow | Source to destination | Required authority or constraint | Negative acceptance | This repository today |
| --- | --- | --- | --- | --- |
| flow F24 | Z5 CI to Z5 independent signer (candidate and evidence) | Source digest, tests, role separation | Unapproved candidate rejected; no key export | Not implemented. `ci.yml` job `release` publishes a GitHub release from the CI job itself. Whether the portal is a release producer at all is undecided (gap) |
| flow F25 | Z5 independent signer to Z6 artifact service (release) | Signed manifest and actual artifact digest | Consumer verification failure | Not applicable: no signed artifact exists |
| flow F31 | Z5 coding agent or CI identity to Z5 production signing key (forbidden) | DENY | Self-sign or self-approve attempt rejected | Deny holds because no workflow reads a repository secret or holds a key (`rg -n "secrets\." .github/workflows/` finds none); no negative test |
| flow F32 | Z6 cloud or fleet to Z0 actuator (forbidden) | DENY | Remote command bypass fails | Not applicable: the portal has no runtime path; `js/` makes no network request |

Rows F01 to F23 and F26 to F30, F33 and F34 do not apply: they connect
device, gateway, maintenance, model-worker, broker and fleet roles, and this
repository has none of them. No row covers the data the design asks the
portal to consume (EC08, EC06, EC02 from embeddedos-stack, EoSim and target
owners) or its public publication, so the authority (pinned composer commit,
receipt digests) and the negative acceptance (catalog-only record never
shown as supported; stale or unpinned data rejected) of those flows are not
defined. This is recorded as a design-package gap.

## Persistence

- All page content persists in Git on `master`; no database or server-side
  store exists (`.github/workflows/deploy.yml` publishes files as stored).
- `dist/` is a local build output and is git-ignored (`.gitignore`).
- Workflow artifacts expire: `nightly.yml` and `ci.yml` set
  `retention-days: 30`; failure artifacts in `deploy.yml` and
  `pr-check.yml` use the platform default.
- GitHub releases persist: ten releases (`v0.1.0`, `v1.0.0` to `v1.4.0`,
  `v1.0.0-ecosystem-guide`, `v3.0.0`, `v3.0.1`), all authored by a
  maintainer account rather than the Actions bot; seven have no asset
  (`gh release list` and `gh release view`, 2026-12-16).
- The only browser-side persistence is the recent-search list in
  `localStorage` (`js/search.js`, `RECENT_KEY`).
- Book covers persist in the component repositories, not here, except this
  repository's own `docs/book/cover.png`.

## Provenance and evidence records produced

The repository produces no provenance or evidence record in the sense of
[ADR-205][adr-205] or [ADR-208][adr-208]. Playwright, linkinator and
Lighthouse outputs are kept as workflow artifacts and are not typed receipts
with pass, fail, blocked or not-run results (EC06). Page text does not record
which component commit, manifest or receipt a statement came from. The
`release` branch records which commit a tag points at
(`sync-release-branch.yml` step summary) and is the only provenance-like
record.

Target: each generated page records the embeddedos-stack commit and the
receipt digests it was built from, and shows the evidence dimension of every
status it displays ([ADR-208][adr-208] clauses 1 and 6; [ADR-209][adr-209];
EI11b).

## Current state

| Statement | Evidence |
| --- | --- |
| No page reads EC02, EC06 or EC08 data; all catalogue content is typed into HTML | `stacks/`, `index.html`, `docs/*.html`; no generator in `scripts/` |
| `books.html` reads images from component repositories at run time | `books.html` (`raw.githubusercontent.com` URLs) |
| Test outputs are workflow artifacts only | `.github/workflows/nightly.yml`, `deploy.yml`, `pr-check.yml`, `ci.yml` |
| Large media files are committed to Git | `docs/videos/embeddedos-org_github_io_marketing.mp4` (about 15 MB) |
| `docs/manifest.json` defines a manifest format that the contract index does not list | `docs/manifest.json` line 2 |

## Target state (v10.2.1)

| Requirement | Source |
| --- | --- |
| Portal status pages are generated from embeddedos-stack manifests and receipts | EI11b; [ADR-203][adr-203] |
| Support status is generated from scope-bound receipts, never from catalogue records | EI11b; EB:B06; [ADR-208][adr-208] clause 8 |
| Each release shown carries its journey and scope | [ADR-204][adr-204]; EI11b |
| The repository names its evidence store, retention and owner, and large media are not committed to Git | [ADR-208][adr-208] clause 7; EI18 |
| Any cross-repository format the portal reads has a contract row | [ADR-203][adr-203]; EI29 |

## Gaps

| Gap | Evidence | Tracked by |
| --- | --- | --- |
| No consumer of EC08 or EC06 data; stack and status content is hand-typed | `stacks/index.html`, `stacks/eai-edge.html`; no generator in `scripts/` | EI11b ([EoStudio#150][ei11b]) |
| No consumer of EC02 records for board and target lists | `index.html` line 885; `hardware-lab.html` | EB:B06 ([ebuild#561][b06]); EI29 ([embeddedos-stack#71][ei29]) |
| No named evidence store; large media committed | `docs/videos/` MP4 files; no evidence-store statement in the repository | EI18 ([.github#58][ei18]) |
| No flow-matrix row for portal consumption and publication | [flow matrix][flows] | tracked in [embeddedos-org.github.io#180](https://github.com/embeddedos-org/embeddedos-org.github.io/issues/180) |
| `docs/manifest.json` is an uncontracted build-chain manifest | `docs/manifest.json` | tracked in [embeddedos-org.github.io#180](https://github.com/embeddedos-org/embeddedos-org.github.io/issues/180) (in-repository design conflict, see [README.md](README.md#gaps)) |

[contracts]: https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/contracts/contract-index.csv
[flows]: https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/baseline/flow-matrix.csv
[adr-203]: https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-203-one-composer-one-contract-index-domain-owned-schemas.md
[adr-204]: https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-204-two-entry-journeys-and-three-release-scopes.md
[adr-205]: https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-205-separate-draft-evidence-generation-signing-and-field-authority.md
[adr-208]: https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-208-typed-evidence-per-target-operation-and-artifact.md
[adr-209]: https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-209-envirosense-first-reference-product.md
[adr-210]: https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-210-maintenance-records-now-support-declaration-later.md
[ei11b]: https://github.com/embeddedos-org/EoStudio/issues/150
[b06]: https://github.com/embeddedos-org/ebuild/issues/561
[ei18]: https://github.com/embeddedos-org/.github/issues/58
[ei29]: https://github.com/embeddedos-org/embeddedos-stack/issues/71
