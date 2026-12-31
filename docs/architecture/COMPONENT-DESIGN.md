# embeddedos-org.github.io: component design

- Status: Proposed
- Last verified against: master at 9bf97aa
- Organisation design: EoS v10.2.1 (`.github/docs/ecosystem/`)

## Component table

Owner for every path is the default rule (`*`) in `CODEOWNERS`, which names
four maintainers. No path has a narrower owner rule. The table lists every
top-level subsystem found with `git ls-files` at `9bf97aa`; each one has a
subsection under [Subsystems](#subsystems).

| # | Component | Path | Responsibility | Owner |
| --- | --- | --- | --- | --- |
| 1 | Top-level pages | `index.html`, `getting-started.html`, `get-involved.html`, `hardware-lab.html`, `books.html`, `flow.html`, `kids.html`, `404.html` | Landing, onboarding, contribution, hardware guide, book library, platform flow, beginner guide, not-found page | `CODEOWNERS` `*` |
| 2 | Stack pages | `stacks/index.html`, `stacks/eai-edge.html` | Describe stack bundles and the eai-edge profile (hand-written) | `CODEOWNERS` `*` |
| 3 | Component reference pages | `docs/index.html` and 13 `docs/*.html` | Per-component descriptions (hand-written) | `CODEOWNERS` `*` |
| 4 | eApps catalogue | `eApps/index.html`, `eApps/icons/` (7 files) | App catalogue page: EoSim Play and browser extensions | `CODEOWNERS` `*` |
| 5 | Downloads page | `downloads/index.html` | Placeholder for a consolidated release index | `CODEOWNERS` `*` |
| 6 | Site chrome | `js/site-chrome.js` | Builds the shared navbar and footer from `NAV_LINKS` and `FOOTER_INNER_HTML` | `CODEOWNERS` `*` |
| 7 | Search | `js/search.js`; inline copies in 16 pages | Client-side search over a fixed page list; recent searches in browser `localStorage` | `CODEOWNERS` `*` |
| 8 | eBot helper | `js/ebot-chat.js` | Matches keywords against a built-in answer list (`KB`, 22 entries) in the browser | `CODEOWNERS` `*` |
| 9 | Animations | `js/animations.js` | Scroll reveal, scroll-to-top, active-link marking, grid stagger | `CODEOWNERS` `*` |
| 10 | Styles | `style.css` | Global stylesheet (1121 lines) | `CODEOWNERS` `*` |
| 11 | Discovery and hosting metadata | `sitemap.xml`, `robots.txt`, `_headers`, `favicon.svg`, `og-image.png` | Search-engine and social metadata; header file for CDN mirrors | `CODEOWNERS` `*` |
| 12 | Markdown document collection | `docs/embeddedos-ecosystem-guide.md`, `docs/merge-proposal.md`, `docs/wiki/`, `docs/book/cover.png`, `docs/.FullName`, `docs/.gitignore` | Long-form guide source, merge proposal, wiki mirror, this repository's book cover | `CODEOWNERS` `*` |
| 13 | Media | `docs/screenshots/` (10 PNG), `docs/videos/` (2 MP4) | Screenshots and marketing videos | `CODEOWNERS` `*` |
| 14 | Build-chain manifest | `docs/manifest.json` | JSON "unified build chain manifest"; no page or script reads it | `CODEOWNERS` `*` |
| 15 | Minified build | `scripts/build-deploy.py` | Copies publishable files to `dist/` and minifies them; never writes outside `dist/` | `CODEOWNERS` `*` |
| 16 | Canon check | `scripts/check-product-canon.py` | Fails when tracked `.html` or `.md` files contain a forbidden name or count | `CODEOWNERS` `*` |
| 17 | Image generators | `scripts/generate-covers.py`, `scripts/generate-covers-pro.py`, `scripts/generate-og-image.py` | Produce book covers (written into sibling checkouts) and the social preview image | `CODEOWNERS` `*` |
| 18 | Browser tests | `tests/*.spec.js`, `playwright.config.js` | Six Playwright specs, 35 `test()` declarations, four browser projects | `CODEOWNERS` `*` |
| 19 | Python test suites | `tests/<suite>/test_*.py` (13 files, 343 `def test_` functions), `run_all_tests.py`, `tests/run_all_tests.py`, `.coveragerc`, `codecov.yml` | File-reading checks, build-script tests, browser simulations | `CODEOWNERS` `*` |
| 20 | Workflows | `.github/workflows/` (12 files) | Deploy, scans, link checks, lint, canon check, PR policy, release | `CODEOWNERS` `*` |
| 21 | GitHub intake configuration | `.github/ISSUE_TEMPLATE/`, `.github/PULL_REQUEST_TEMPLATE.md`, `.github/dependabot.yml`, `CODEOWNERS` | Issue and PR forms, Dependabot schedule, review ownership | `CODEOWNERS` `*` |
| 22 | Community and release documents | `README.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, `CHANGELOG.md`, `CITATION.cff`, `LICENSE` | Project entry, contribution, disclosure, history, citation, licence | `CODEOWNERS` `*` |
| 23 | Agent scaffold | `.ai/` (10 role files), `AGENTS.md`, `CLAUDE.md`, `MEMORY.md`, `TASKS.md`, `HANDOFF.md`, `MODES.md`, `ORCHESTRATION.md`, `QUALITY.md`, `TESTING.md`, `VERIFY.md`, `SECURITY-STANDARDS.md` | Agent working rules, mostly generated from the organisation scaffold | `CODEOWNERS` `*` |
| 24 | Tooling configuration | `package.json`, `package-lock.json`, `lychee.toml`, `.markdownlint.yml`, `.gitignore` | npm scripts and pins, link and Markdown lint settings | `CODEOWNERS` `*` |
| 25 | Architecture set | `docs/architecture/` | This document set | `CODEOWNERS` `*` |

## Public interfaces

| Interface | Form | Evidence |
| --- | --- | --- |
| Public URLs | Paths of the 26 HTML files under `https://embeddedos-org.github.io/`; `sitemap.xml` lists 34 URLs, 11 of which (for example `/eos/` and `/eBoot/`) are paths this repository does not contain | `sitemap.xml`; open issue [#169][i169] |
| Navigation model | `NAV_LINKS` (12 entries) and `FOOTER_INNER_HTML` in `js/site-chrome.js`; `SITE_VERSION` shown in the navbar | `js/site-chrome.js` lines 7-22 |
| Search API | Global `EosSearch` with `open`, `close`, `filter`, `saveRecent` and `pages` | `js/search.js` (return statement at the end of the module) |
| npm scripts | `serve`, `test`, `test:headed`, `test:chromium`, `test:links`, `test:seo`, `test:perf`, `test:a11y`, `test:responsive`, `check:links`, `lint:html`, `lighthouse`, `audit`, `build` | `package.json` |
| Canon check CLI | `python3 scripts/check-product-canon.py`; exit 0 means no violation, 1 means at least one | `scripts/check-product-canon.py` (docstring, `main`) |
| Build CLI | `python3 scripts/build-deploy.py` writes `dist/` | `scripts/build-deploy.py` (`build`) |
| Cover generator CLIs | `python3 scripts/generate-covers.py` and `generate-covers-pro.py` write `docs/book/cover.png` into `<ORG_DIR>/<repo>/` for each entry of `PRODUCTS` (`ORG_DIR` is the parent directory in `generate-covers.py` and a hard-coded absolute path in `generate-covers-pro.py`) | `scripts/generate-covers.py` (`main`), `scripts/generate-covers-pro.py` (`main`) |
| Build-chain manifest | `docs/manifest.json` with `$schema` `https://embeddedos.org/manifest-schema/v1.json` | `docs/manifest.json` line 2 |

Every page body is stored in this repository. The one run-time read from
other repositories is `books.html`, which loads 14 cover images (the
hero cover from eos and one per `book-card` entry, 13 repositories in all
besides eos, this repository included) from
`raw.githubusercontent.com/embeddedos-org/<repo>/master/docs/book/cover.png`
and links each component's `docs/book` directory (`books.html`). No script
in `js/` makes a network request (`rg -n "fetch\(|XMLHttpRequest" js/`
finds nothing).

## Component diagram

```mermaid
flowchart LR
  subgraph SITE["Published site (repository root)"]
    HTML["26 HTML pages"]
    CSS["style.css"]
    CHROME["js/site-chrome.js"]
    SEARCH["js/search.js"]
    INLINE["inline EosSearch (docs/, eApps/, downloads/)"]
    EBOT["js/ebot-chat.js"]
    ANIM["js/animations.js"]
    META["sitemap.xml, robots.txt, _headers"]
    MAN["docs/manifest.json (no reader)"]
  end
  subgraph TOOLS["Repository tooling"]
    BUILD["scripts/build-deploy.py"]
    CANON["scripts/check-product-canon.py"]
    COVERS["scripts/generate-covers*.py"]
    SPEC["tests/*.spec.js"]
    PY["tests/ Python suites"]
    WF[".github/workflows/"]
  end
  SIB["Sibling checkouts: ../repo/docs/book/"]
  RAW["raw.githubusercontent.com covers"]
  HTML --> CSS
  HTML --> CHROME
  HTML --> SEARCH
  HTML --> INLINE
  HTML --> EBOT
  HTML --> ANIM
  HTML -->|"books.html img src"| RAW
  COVERS -->|"writes cover.png"| SIB
  SIB -.->|"pushed by each repo"| RAW
  BUILD -->|"reads"| SITE
  BUILD --> DIST["dist/ (git-ignored)"]
  CANON -->|"scans .html and .md"| HTML
  SPEC -->|"HTTP on port 8080"| SITE
  PY -->|"reads files"| SITE
  WF --> SPEC
  WF --> CANON
```

Caption: current state. `deploy.yml` uploads the whole repository root
(`path: .`), so the tooling paths are served as well.

## Subsystems

### 1. Top-level pages

- **Path.** `index.html` (1018 lines), `getting-started.html`,
  `get-involved.html`, `hardware-lab.html`, `books.html` (727 lines),
  `flow.html`, `kids.html`, `404.html`.
- **Responsibility.** The Stage 1 entry surface of the portal: landing,
  onboarding paths, contribution, board guides, book library, platform flow,
  beginner guide and the not-found page.
- **Public interface.** The page URLs and their in-page anchors, for example
  `index.html#health-devices`, which `NAV_LINKS` targets
  (`js/site-chrome.js` line 20).
- **Internal structure.** Each page is self-contained HTML with a
  Content-Security-Policy `<meta>` tag, Open Graph and Twitter meta tags
  and, on `index.html`, three JSON-LD blocks (lines 63, 83, 98).
  `index.html` sections: hero, ecosystem, `#health-devices`, why, users,
  quick start, "System Architecture" (line 667), book, product reference
  library, "Supported Hardware" (line 885), try-it. `hardware-lab.html` has
  six board guides (Raspberry Pi, BeagleBone, STM32, NXP, ESP32, SiFive)
  and a comparison table. `flow.html` has three sections: "Runtime
  Architecture", "CI/CD Pipeline" and "Hardware Targets". `books.html` has
  13 `book-card` entries. `getting-started.html` offers five paths (no
  hardware, Raspberry Pi, STM32, apps, design). A Google Analytics block in
  `index.html` lines 52-61 is commented out and not active.
- **Dependencies.** `style.css`; `js/site-chrome.js` (deferred) and
  `js/search.js`, `js/animations.js`, `js/ebot-chat.js` on all eight
  pages; the Google Fonts stylesheet on every top-level page except
  `404.html` (`rg -l fonts.googleapis`).
- **Tests.** `tests/links.spec.js`, `tests/seo.spec.js`,
  `tests/responsive.spec.js`, `tests/accessibility.spec.js`,
  `tests/performance.spec.js`, `tests/not-found.spec.js`; Python
  `tests/smoke/test_smoke.py`, `tests/functional/test_functional_e2e.py`,
  `tests/acceptance/test_acceptance.py`.

### 2. Stack pages

- **Path.** `stacks/index.html`, `stacks/eai-edge.html`.
- **Responsibility.** Present stack bundles. `stacks/index.html` lists one
  shipped profile (`eai-edge v0.1.0`) and two planned ones
  (`embedded-core v0.2`, `smart-edge v0.3`), lines 120-146.
  `stacks/eai-edge.html` shows the pipeline eNI to eIPC to eAI and a pinned
  version table: eNI, eIPC and eAI at `v0.1.0` (lines 119-134).
- **Public interface.** Page URLs; outbound links to
  `eFab/blob/main/manifests/eai-edge.yml` and the CMake superproject
  (`stacks/eai-edge.html` lines 90-91; `stacks/index.html` line 129).
- **Internal structure.** Hand-written HTML with JSON-LD
  (`stacks/index.html` line 46) and a quick-start block that clones the
  eFab repository (`stacks/index.html` line 160).
- **Dependencies.** Site chrome, search, eBot, animations. No data input:
  the pinned versions are typed into the page.
- **Tests.** Only the generic page lists of the Playwright specs where the
  page is listed (for example `PAGES` in `tests/links.spec.js`) and the
  Python structure suites.

### 3. Component reference pages

- **Path.** `docs/index.html` and 13 pages: `docs/eos.html` (1186 lines),
  `docs/eboot.html`, `docs/ebuild.html`, `docs/eai.html`, `docs/eipc.html`,
  `docs/eni.html`, `docs/edb.html` (893 lines), `docs/ebrowser.html`,
  `docs/eoffice.html`, `docs/eosim.html`, `docs/eostudio.html`,
  `docs/eosuite.html`, `docs/eserviceapps.html`.
- **Responsibility.** Per-component reference text. This is the portal's
  share of register entries F12 and S2-29 (eDocs); see
  [README.md](README.md#design-flow-traceability).
- **Public interface.** Page URLs. Titles carry version labels typed by
  hand, for example "EAI API Reference v0.1.0" (`docs/eai.html`) and "ENI
  API Reference v1.0.0" (`docs/eni.html`).
- **Internal structure.** Each page embeds its own `EosSearch` object in an
  inline `<script>` instead of loading `js/search.js` (for example
  `docs/index.html` line 163). Navbar and footer come from
  `js/site-chrome.js`.
- **Dependencies.** None on the component repositories at build or run
  time; text is copied by hand ([README](../../README.md), "Status").
- **Tests.** `tests/unit/test_unit_core.py` (`TestHTMLStructure`),
  `tests/integration/test_integration.py` (`TestMultiPageConsistency`),
  `tests/seo.spec.js`.

### 4. eApps catalogue

- **Path.** `eApps/index.html` (537 lines), `eApps/icons/` (7 files).
- **Responsibility.** Present the app catalogue (title "eApps - EoSim Play
  and Browser Extensions").
- **Public interface.** `https://embeddedos-org.github.io/eApps/`, which
  `NAV_LINKS` uses as an absolute URL (`js/site-chrome.js` line 13).
- **Internal structure.** Hand-written cards and an inline `EosSearch`
  object (`eApps/index.html` lines 504-526).
- **Dependencies.** Site chrome. No application catalog record is read;
  the contract index has no row for the application catalog entry yet
  (EI29).
- **Tests.** Python structure suites only.

### 5. Downloads page

- **Path.** `downloads/index.html` (125 lines).
- **Responsibility.** Intended as a consolidated index of the latest tagged
  release of each organisation repository (JSON-LD `description`).
- **Public interface.** `https://embeddedos-org.github.io/downloads/`.
- **Internal structure.** Static text "No releases recorded yet" and "Last
  updated: never", with an inline `EosSearch` object (line 102). The page
  says it is "Auto-generated by the release pipeline"; no workflow in
  `.github/workflows/` writes this file (see Gaps).
- **Dependencies.** Site chrome.
- **Tests.** None specific.

### 6. Site chrome

- **Path.** `js/site-chrome.js` (230 lines).
- **Responsibility.** Single source for the navbar and footer of all 26
  pages (`rg -l site-chrome.js` finds 26 files).
- **Public interface.** No exported symbol. It writes into `nav.navbar` and
  `footer.footer` and calls `EosSearch.open()` when the search button is
  pressed.
- **Internal structure.** An IIFE with `SITE_VERSION` (`v1.0.0`, line 7),
  `NAV_LINKS`, `escAttr`, `buildNavInner(activeKey)`, `FOOTER_INNER_HTML`,
  `detectActive()` (path-to-key rules) and `inject()`, which also wires
  the hamburger toggle, outside-click and Escape closing. `inject()` is
  wrapped in `try` and keeps the baked-in HTML on any exception
  (lines 220-222).
- **Dependencies.** `EosSearch` when present; nothing else.
- **Tests.** `tests/responsive.spec.js` ("HTML Structure", "Mobile
  Navigation"); `tests/regression/test_regression.py`
  (`TestNavRegressions`).

### 7. Search

- **Path.** `js/search.js` (168 lines) on 10 pages; inline copies in the 14
  `docs/` pages, `eApps/index.html` and `downloads/index.html`.
- **Responsibility.** Find pages by title, description and keywords.
- **Public interface.** `EosSearch.open`, `close`, `filter`, `saveRecent`
  and `pages`; the `/` key opens it and Escape closes it.
- **Internal structure.** `pages` (22 entries of `t`, `u`, `d`, `k`),
  `fuzzyMatch`, `filter`, `render`, `renderRecent`, `handleKeyboard`,
  `getRecent` and `saveRecent`, with `RECENT_KEY = 'eos_recent_searches'`
  and `MAX_RECENT = 5`. The inline copies have their own `pages` lists and
  no recent-search store (for example `eApps/index.html` lines 505-526).
- **Dependencies.** The overlay elements `eos-search-overlay`,
  `eos-search-input` and `eos-search-results` in each page.
- **Tests.** `tests/simulation/test_mobile_full_simulation.py`
  (`test_mobile_search`); `tests/integration/test_integration.py`
  (`TestJSHTMLIntegration`).

### 8. eBot helper

- **Path.** `js/ebot-chat.js` (153 lines) on 10 pages.
- **Responsibility.** Answer common questions from a fixed answer list in
  the browser. It calls no AI service ([README](../../README.md)).
- **Public interface.** A floating widget; no exported symbol.
- **Internal structure.** `KB` (22 entries of keyword list `q` and answer
  `a`), `findAnswer(msg)` (phrase match, then token overlap),
  `createWidget()` for the floating panel, and helpers that format and
  append the conversation messages.
- **Dependencies.** None.
- **Tests.** `tests/simulation/test_mobile_full_simulation.py`
  (`test_mobile_ebot_chat`).

### 9. Animations

- **Path.** `js/animations.js` (87 lines).
- **Responsibility.** Visual effects only.
- **Internal structure.** `initScrollReveal` (IntersectionObserver),
  `initScrollTop`, `initActiveNav`, `initStagger`, `init`.
- **Tests.** `tests/performance.spec.js` ("JavaScript Loading").

### 10. Styles

- **Path.** `style.css` (1121 lines).
- **Responsibility.** Global layout, theme variables (for example
  `--bg-card` and `--border-color`, which `downloads/index.html` uses) and
  the navbar, footer, search and eBot styles.
- **Tests.** `tests/unit/test_unit_core.py` (`TestCSSUnit`),
  `tests/regression/test_regression.py` (`TestCSSRegressions`),
  `tests/performance/test_performance_benchmarks.py` (`TestCSSComplexity`).

### 11. Discovery and hosting metadata

- **Path.** `sitemap.xml` (34 URLs), `robots.txt` (allow all, sitemap
  link), `_headers`, `favicon.svg`, `og-image.png`.
- **Responsibility.** Search-engine and social metadata; `_headers` carries
  response headers for CDN mirrors and states that GitHub Pages ignores it
  (comment at the top of the file).
- **Tests.** `tests/unit/test_unit_core.py` (`TestSitemapUnit`),
  `tests/integration/test_integration.py`
  (`TestSitemapPagesIntegration`).

### 12. Markdown document collection

- **Path.** `docs/embeddedos-ecosystem-guide.md` (2360 lines, front matter
  version `1.0.0`), `docs/merge-proposal.md`, `docs/wiki/` (five pages and
  `_Sidebar.md`), `docs/book/cover.png`, `docs/.gitignore` (`*.pdf`),
  `docs/.FullName`.
- **Responsibility.** Source of the long-form guide, the merge proposal,
  a reviewed copy of the published wiki (inspected commit `2899ddc`, stated
  in `docs/wiki/Home.md`) and this repository's own book cover.
- **Internal structure.** The guide has six parts and 20 chapters; chapter
  20 describes this repository. The canon check excludes the guide as an
  archival source (`EXCLUDE_PATH_FRAGMENTS` in
  `scripts/check-product-canon.py`).
- **Tests.** `lint-readme.yml` runs markdownlint and offline lychee on all
  Markdown files except `docs/wiki/`.
- **Reconciliation.** Each document is reconciled in
  [README.md](README.md#repository-local-adrs-and-design-documents).

### 13. Media

- **Path.** `docs/screenshots/` (10 PNG files, 39 KB to 357 KB),
  `docs/videos/` (two MP4 files of about 15 MB and 1.2 MB).
- **Responsibility.** Marketing screenshots and videos.
- **Tests.** `tests/performance/test_performance_benchmarks.py`
  (`TestImageOptimization`) covers images; nothing covers the videos.

### 14. Build-chain manifest

- **Path.** `docs/manifest.json`.
- **Responsibility.** Declares a "unified build chain manifest" with
  top-level keys `$schema`, `buildChain`, `description`, `gpsRuntime`,
  `grants`, `license`, `name`, `nonprofit`, `organization`, `projects`,
  `releaseDate`, `taxId`, `unifiedChangelog` and `version` (`1.2.0`).
  `buildChain.stages` has nine stages, from `stage-1-build` (ebuild) to
  `stage-9-web` (the three web repositories).
- **Consumers.** None: `rg -n "manifest.json"` outside `package-lock.json`
  finds no reference.
- **Tests.** None.

### 15. Minified build

- **Path.** `scripts/build-deploy.py` (341 lines).
- **Responsibility.** Produce a minified copy in `dist/`. Its module
  docstring fixes two rules: it never writes outside `dist/`, and it never
  guesses at syntax.
- **Public interface.** `python3 scripts/build-deploy.py`; functions
  `build`, `stage_tree`, `minify_tree`, `minify_js`, `minify_css`,
  `minify_html`.
- **Internal structure.** `stage_tree` deletes `dist/` and copies the root
  with `SOURCE_ONLY` (`tests`, `test-screenshots`, `.github`, `scripts`,
  `dist`, `.git`, `node_modules`) ignored; `minify_tree` applies
  `MINIFIERS` by suffix and keeps a result only when it is shorter. The
  JavaScript minifier is a single-pass scanner that tracks strings,
  comments and regex literals (`_REGEX_OK_AFTER_CHARS`,
  `_REGEX_OK_AFTER_WORDS`).
- **Dependencies.** Python standard library.
- **Tests.** `tests/unit/test_build_deploy.py`: 19 tests in
  `TestSourceTreeIsNeverModified`,
  `TestJavaScriptMinificationPreservesMeaning`,
  `TestCssMinificationPreservesMeaning` and
  `TestHtmlMinificationPreservesMeaning`.

### 16. Canon check

- **Path.** `scripts/check-product-canon.py` (153 lines).
- **Responsibility.** Lock a product and book roster: it fails on any
  pattern in `FORBIDDEN` (13 patterns: two dropped product names, one
  renamed-away name, two former hardware repository names and eight count
  phrases).
- **Public interface.** CLI with exit codes 0 and 1; `main`, `iter_files`,
  `is_excluded`.
- **Internal structure.** Scans `SCAN_EXTS = {'.html', '.md'}` under the
  repository root, skipping `EXCLUDE_DIR_NAMES` and
  `EXCLUDE_PATH_FRAGMENTS`; `EXPECTED_AT_LEAST_ONCE` is empty. This set is
  in scope of the scan.
- **Dependencies.** Python standard library.
- **Tests.** No test file covers it; `check-canon.yml` runs it.

### 17. Image generators

- **Path.** `scripts/generate-covers.py` (533 lines),
  `scripts/generate-covers-pro.py` (656 lines),
  `scripts/generate-og-image.py` (100 lines).
- **Responsibility.** Book covers (1600 x 2400 px) and the 1200 x 630 px
  social preview image.
- **Internal structure.** The cover scripts iterate `PRODUCTS` and write
  `<ORG_DIR>/<repo>/docs/book/cover.png`, skipping repositories that are
  not checked out (`main` in both files). `generate-covers.py` sets
  `ORG_DIR` to the parent of this checkout; `generate-covers-pro.py`
  hard-codes `ORG_DIR` to an absolute path on a maintainer's machine, so
  it finds no repository on any other host. `generate-og-image.py` writes
  `og-image.png` at the repository root.
- **Dependencies.** Pillow; `generate-covers-pro.py` also imports `cairo`
  (PyCairo).
- **Tests.** None.

### 18. Browser tests

- **Path.** `tests/links.spec.js`, `tests/seo.spec.js`,
  `tests/responsive.spec.js`, `tests/accessibility.spec.js`,
  `tests/performance.spec.js`, `tests/not-found.spec.js`;
  `playwright.config.js`.
- **Responsibility.** Check links, SEO tags, layout, accessibility,
  performance budgets and the nested 404 page against a served copy.
- **Internal structure.** `playwright.config.js`: `testMatch`
  `**/*.spec.js`, timeout 30 000 ms, retries 2 in CI and 1 locally,
  `baseURL` from `BASE_URL` or `http://localhost:8080`, projects
  `chromium`, `firefox`, `webkit` and `mobile-chrome`. Each spec has its
  own `PAGES` list of four to eight pages.
- **Dependencies.** `@playwright/test` and a server on port 8080.
- **Run by.** `deploy.yml` (Chromium project), `pr-check.yml` (all
  projects), `nightly.yml` (Chromium).

### 19. Python test suites

- **Path.** `tests/unit/` (`test_unit_core.py`, 67 tests;
  `test_build_deploy.py`, 19), `tests/functional/` (50),
  `tests/ui_ux/` (46), `tests/integration/` (38), `tests/acceptance/`
  (36), `tests/smoke/` (22), `tests/regression/` (20),
  `tests/performance/` (19), `tests/security/` (16), `tests/simulation/`
  (three files); runners `run_all_tests.py` and `tests/run_all_tests.py`;
  `.coveragerc`, `codecov.yml`.
- **Responsibility.** Static checks that read files from disk, plus three
  browser simulations.
- **Internal structure.** The static suites use `unittest` and `pathlib`.
  The simulations use the Python Playwright package against their own
  servers: `test_playwright_simulation.py` expects port 8765 and
  `test_mobile_full_simulation.py` port 8777 (seven device profiles).
  `run_all_tests.py` runs pytest over `tests/unit`, `tests/functional`,
  `tests/performance` and `tests/simulation`; `tests/run_all_tests.py`
  runs nine `CATEGORIES` with `unittest` and lists
  `tests.functional.test_functional_e2e` twice.
- **Dependencies.** Python standard library for the static suites;
  `pytest` and `playwright` for the runners and simulations.
- **Run by.** No workflow (see [EXECUTION-FLOW.md](EXECUTION-FLOW.md)).

### 20. Workflows

Twelve files in `.github/workflows/`; jobs, triggers and allowlist status
are listed in
[EXECUTION-FLOW.md](EXECUTION-FLOW.md#build-test-and-release-flow-through-the-workflows).

```mermaid
flowchart LR
  PUSHM["push to master"] --> DEPLOY["deploy.yml: test, deploy"]
  PUSHM --> CODEQL["codeql.yml"]
  PUSHM --> SCORE["scorecard.yml"]
  PR["pull request to master"] --> PRC["pr-check.yml"]
  PR --> CODEQL
  PRT["pull_request_target"] --> LINK["linked-issue.yml"]
  LINK --> ORGWF[".github linked-issue-policy.yml at e6661a8"]
  PRO["PR opened"] --> AUTO["auto-assign.yml"]
  MD["push or PR touching .md or .html"] --> CANONWF["check-canon.yml"]
  MD --> LINT["lint-readme.yml"]
  TAG["tag v*"] --> CI["ci.yml: test, release"]
  TAG --> SYNC["sync-release-branch.yml"]
  CRON["schedule"] --> NIGHT["nightly.yml"]
  CRON --> HEALTH["health-check.yml"]
  CRON --> CODEQL
  CRON --> SCORE
  DEPLOY --> PAGES["GitHub Pages"]
  CI --> REL["GitHub release"]
  NIGHT --> ISS["ci-automated issues"]
```

Caption: current state, trigger groups simplified. `ci.yml` branch pushes
match only `main` and `develop`.

### 21. GitHub intake configuration

- **Path.** `.github/ISSUE_TEMPLATE/` (`broken-link-report.md`,
  `performance-regression.md`, `seo-issue-report.md`, `config.yml`),
  `.github/PULL_REQUEST_TEMPLATE.md`, `.github/dependabot.yml`,
  `CODEOWNERS`.
- **Responsibility.** Issue forms for automated reports, the PR form that
  asks for a same-repository closing keyword, weekly Dependabot updates for
  GitHub Actions only (the npm and pip entries are commented out) and
  review ownership. `config.yml` points the Discussions contact link at
  the `eos` repository.

### 22. Community and release documents

- **Path.** `README.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`,
  `SECURITY.md`, `CHANGELOG.md`, `CITATION.cff`, `LICENSE`.
- **Responsibility.** Entry point, contribution steps, disclosure policy,
  release history (entries 0.1.0, 3.0.0 and 3.0.1), citation metadata
  (version 3.0.0) and the MIT licence.

### 23. Agent scaffold

- **Path.** `.ai/` (`architect.md`, `backend.md`, `docs.md`,
  `frontend.md`, `performance.md`, `planner.md`, `release.md`,
  `reviewer.md`, `security.md`, `testing.md`), `AGENTS.md`, `CLAUDE.md`,
  `MEMORY.md`, `TASKS.md`, `HANDOFF.md`, `MODES.md`, `ORCHESTRATION.md`,
  `QUALITY.md`, `TESTING.md`, `VERIFY.md`, `SECURITY-STANDARDS.md`.
- **Responsibility.** Rules for agents working in this repository.
  `AGENTS.md` is repository-specific. The other ten root files and the ten
  `.ai/` role files carry the organisation scaffold generator marker in
  their first line. `VERIFY.md` defines the result states `PASS`, `FAIL`,
  `NOT RUN` and `UNKNOWN`.
- **Design relation.** [architecture.md §14][arch-14] keeps one canonical
  standards set in `.github`; the duplication is tracked in [#180][i180].

### 24. Tooling configuration

- **Path.** `package.json` (name `embeddedos-website`, version `3.0.1`,
  no `license` field), `package-lock.json` (lockfile version 3),
  `lychee.toml` (root-relative paths excluded for the offline check),
  `.markdownlint.yml` (80-column prose, tables exempt), `.gitignore`.
- **Responsibility.** npm scripts and pinned development dependencies;
  lint settings. Versions are in [DEPENDENCY-GRAPH.md](DEPENDENCY-GRAPH.md).

### 25. Architecture set

- **Path.** `docs/architecture/` (eight files).
- **Responsibility.** This set; [README.md](README.md) is its index.

## Extension points

- **New page.** Add the HTML file, then add it to `NAV_LINKS` in
  `js/site-chrome.js` (if it belongs in the navbar), to `pages` in
  `js/search.js` and the inline `EosSearch` copies, to `sitemap.xml` and to
  the `PAGES` lists of the Playwright specs.
- **New forbidden name or count.** Add a pattern to `FORBIDDEN` in
  `scripts/check-product-canon.py`.
- **New eBot answer.** Add an entry to `KB` in `js/ebot-chat.js`.
- **New book.** Add an entry to `PRODUCTS` in the cover scripts and a
  `book-card` in `books.html`.
- **Target (v10.2.1).** A generator that renders stack, compatibility,
  release and status pages from embeddedos-stack data becomes the extension
  point for catalogue content ([ADR-203][adr-203], EI11b). It does not
  exist yet.

## Current state

| Statement | Evidence |
| --- | --- |
| Stack pages link to `eFab/blob/main` manifests and the eFab repository, and pin eNI, eIPC and eAI at `v0.1.0` | `stacks/eai-edge.html` lines 90-92 and 119-134; `stacks/index.html` lines 115 and 129 |
| The home page has a hand-written "Supported Hardware" board list | `index.html` line 885 |
| The home page and `flow.html` carry their own architecture and pipeline pictures | `index.html` line 667 ("System Architecture"); `flow.html` |
| Component pages and eBot answers repeat component claims written by hand, for example QEMU runs "in CI" and "48 product profiles" | `index.html` line 241; `js/ebot-chat.js` |
| eBot answers include compliance wording ("ISO 26262 safety compliance", "FIPS 140-3 compliance") and a count of 18 ebuild CLI commands | `js/ebot-chat.js` lines 12, 23 and 24 |
| The canon check fixes a list of 13 products and 14 books and forbids the name of the L8 agent user-interface repository | `scripts/check-product-canon.py` (`FORBIDDEN`, docstring) |
| `docs/manifest.json` declares licence `Apache-2.0`; the repository licence is MIT | `docs/manifest.json` line 7; `LICENSE` |
| Search exists as one shared script and 16 inline copies | `js/search.js`; `rg -l "const EosSearch"` |
| `books.html` reads book covers from the component repositories' `master` branches at run time | `books.html`; `scripts/generate-covers.py` (`main`) |

## Target state (v10.2.1)

| Requirement | Source |
| --- | --- |
| A github.io generator renders stack and compatibility pages from embeddedos-stack manifests and the single organisation inventory | [architecture.md §7][arch-7]; [ADR-203][adr-203]; OD-1 |
| Links point at `embeddedos-stack/blob/master`, not `eFab/blob/main` | [ADR-203][adr-203]; EI11b |
| Board and target lists come from EC02 records with evidence; catalogued is never shown as supported | EB:B06; [ADR-208][adr-208] clause 8 |
| Copied upstream claims are dropped or replaced by evidence-linked statements | adoption-map key action; EI16 |
| Component reference pages publish versioned references and maturity derived from evidence, not hand-copied counts | register F12 and S2-29 ([capability register][register]) |
| Architecture and flow pages follow the organisation design (layers, planes, zones, stages, gates) | [ADR-201][adr-201]; [ADR-207][adr-207]; [end-to-end flow][e2e] |
| The canon check no longer forbids the L8 agent user-interface name, which the adoption map marks active (decision of 2026-12-15) | [adoption map][adoption-map] |

## Gaps

| Gap | Evidence | Tracked by |
| --- | --- | --- |
| Stack pages are hand-written, not generated from embeddedos-stack | `stacks/index.html`, `stacks/eai-edge.html`; no generator script in `scripts/` | EI11b ([EoStudio#150][ei11b]) |
| Stack links use `eFab/blob/main` instead of `embeddedos-stack/blob/master` | `stacks/eai-edge.html` lines 90-91; `stacks/index.html` lines 115 and 129 | EI11b ([EoStudio#150][ei11b]) |
| Hand-written "Supported Hardware" list is not derived from EC02 records | `index.html` line 885 | EB:B06 ([ebuild#561][b06]) |
| Copied compliance and capability claims in eBot answers and page text | `js/ebot-chat.js` lines 12, 23, 24; `index.html` line 241 | EI16 ([.github#57][ei16]) |
| Canon check contradicts the adoption-map decision on the L8 agent user-interface repository and fixes a 13-product canon while the organisation inventory is open decision 1 | `scripts/check-product-canon.py`; [adoption map][adoption-map]; OD-1 | [#180][i180] |
| `docs/manifest.json` licence field disagrees with `LICENSE` and the file has no consumer | `docs/manifest.json` line 7; `LICENSE` | [#180][i180]; EI35 |
| The portal's own architecture and flow descriptions (`flow.html`, `index.html` "System Architecture", `docs/manifest.json` `buildChain`, guide chapter 20) conflict with the v10.2.1 layers, planes, zones, stages and gate IDs | `flow.html`; `index.html` line 667; `docs/manifest.json`; `docs/embeddedos-ecosystem-guide.md` chapter 20 | tracked in [embeddedos-org.github.io#180](https://github.com/embeddedos-org/embeddedos-org.github.io/issues/180) |
| `downloads/index.html` says it is generated by a release pipeline that no workflow implements | `downloads/index.html`; `.github/workflows/` | tracked in [embeddedos-org.github.io#180](https://github.com/embeddedos-org/embeddedos-org.github.io/issues/180) |
| The book pipeline (covers written into component checkouts and read back from their `master` branches) has no owner in the design | `scripts/generate-covers.py`, `scripts/generate-covers-pro.py`, `books.html`; [architecture.md §7][arch-7] | tracked in [embeddedos-org.github.io#180](https://github.com/embeddedos-org/embeddedos-org.github.io/issues/180) |

[adoption-map]: https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/adoption-map.md
[arch-7]: https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/architecture.md#7-developer-and-website-experience
[arch-14]: https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/architecture.md#14-proposed-repository-layout-not-an-instruction-to-rename-folders
[e2e]: https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/end-to-end-flow.md
[register]: https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/baseline/capability-register.md
[adr-201]: https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-201-engineering-planes-separate-from-runtime-layers.md
[adr-203]: https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-203-one-composer-one-contract-index-domain-owned-schemas.md
[adr-207]: https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-207-runtime-domains-trust-zones-and-local-control-authority.md
[adr-208]: https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-208-typed-evidence-per-target-operation-and-artifact.md
[ei11b]: https://github.com/embeddedos-org/EoStudio/issues/150
[b06]: https://github.com/embeddedos-org/ebuild/issues/561
[ei16]: https://github.com/embeddedos-org/.github/issues/57
[i169]: https://github.com/embeddedos-org/embeddedos-org.github.io/issues/169
[i180]: https://github.com/embeddedos-org/embeddedos-org.github.io/issues/180
