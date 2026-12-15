# embeddedos-org.github.io: component design

- Status: Proposed
- Last verified against: master at 9bf97aa
- Organisation design: EoS v10.2.1 (`.github/docs/ecosystem/`)

## Component table

Owner for every path is the default rule (`*`) in `CODEOWNERS`, which names
four maintainers. No path has a narrower owner rule.

| Component | Path | Responsibility | Owner |
| --- | --- | --- | --- |
| Top-level pages | `index.html`, `getting-started.html`, `get-involved.html`, `hardware-lab.html`, `books.html`, `flow.html`, `kids.html`, `404.html` | Landing, onboarding, contribution, hardware guide, book library, platform flow, beginner guide, not-found page | `CODEOWNERS` `*` |
| Stack pages | `stacks/index.html`, `stacks/eai-edge.html` | Describe stack bundles and the eai-edge profile (hand-written) | `CODEOWNERS` `*` |
| Component reference pages | `docs/index.html`, `docs/eos.html`, `docs/eboot.html`, `docs/ebuild.html`, `docs/eai.html`, `docs/eipc.html`, `docs/eni.html`, `docs/edb.html`, `docs/ebrowser.html`, `docs/eoffice.html`, `docs/eosim.html`, `docs/eostudio.html`, `docs/eosuite.html`, `docs/eserviceapps.html` | Per-component descriptions (hand-written) | `CODEOWNERS` `*` |
| eApps and downloads | `eApps/index.html`, `eApps/icons/`, `downloads/index.html` | App catalogue and downloads pages | `CODEOWNERS` `*` |
| Site chrome | `js/site-chrome.js` | Builds the shared navbar and footer from a fixed `NAV_LINKS` list | `CODEOWNERS` `*` |
| Search | `js/search.js` | Client-side search over a fixed page list; keeps recent searches in browser `localStorage` | `CODEOWNERS` `*` |
| eBot helper | `js/ebot-chat.js` | Matches keywords against a built-in answer list (`KB`) in the browser | `CODEOWNERS` `*` |
| Animations | `js/animations.js` | Scroll-reveal effects | `CODEOWNERS` `*` |
| Styles | `style.css` | Global stylesheet | `CODEOWNERS` `*` |
| Discovery metadata | `sitemap.xml`, `robots.txt`, `_headers`, `favicon.svg`, `og-image.png` | Search-engine and social metadata; header file for CDN mirrors | `CODEOWNERS` `*` |
| Markdown documents | `docs/embeddedos-ecosystem-guide.md`, `docs/merge-proposal.md`, `docs/wiki/` | Ecosystem guide source, merge proposal, wiki mirror | `CODEOWNERS` `*` |
| Build manifest data | `docs/manifest.json` | JSON "unified build chain manifest"; no page or script references it (`rg -n "manifest.json"` outside `package-lock.json` finds nothing) | `CODEOWNERS` `*` |
| Minified build | `scripts/build-deploy.py` | Copies publishable files to `dist/` and minifies them; never writes outside `dist/` (module docstring) | `CODEOWNERS` `*` |
| Canon check | `scripts/check-product-canon.py` | Fails when tracked `.html` or `.md` files contain a forbidden name or count | `CODEOWNERS` `*` |
| Image generators | `scripts/generate-covers.py`, `scripts/generate-covers-pro.py`, `scripts/generate-og-image.py` | Produce book covers and the social preview image | `CODEOWNERS` `*` |
| Browser tests | `tests/*.spec.js`, `playwright.config.js` | Playwright suites: links, SEO, performance, accessibility, responsive, not-found | `CODEOWNERS` `*` |
| Python static tests | `tests/unit/`, `tests/smoke/`, `tests/functional/`, `tests/integration/`, `tests/security/`, `tests/regression/`, `tests/acceptance/`, `tests/ui_ux/`, `tests/performance/`, `tests/simulation/` | File-reading checks of structure, metadata, links and the build script | `CODEOWNERS` `*` |
| Test runners | `run_all_tests.py`, `tests/run_all_tests.py` | Two different runners: pytest over four suites, and `unittest` over nine categories | `CODEOWNERS` `*` |
| Workflows | `.github/workflows/` | Deploy, scans, link checks, lint, canon check, PR policy, release branch sync | `CODEOWNERS` `*` |

## Public interfaces

| Interface | Form | Evidence |
| --- | --- | --- |
| Public URLs | Paths of the HTML files above under `https://embeddedos-org.github.io/` | `sitemap.xml` |
| Search index | `pages` array in `js/search.js`, exposed through the global `EosSearch` | `js/search.js` |
| npm scripts | `serve`, `test`, `test:*`, `check:links`, `lint:html`, `lighthouse`, `audit`, `build` | `package.json` |
| Canon check CLI | `python3 scripts/check-product-canon.py`; exit 0 means no violation, 1 means at least one | `scripts/check-product-canon.py` (docstring) |
| Build CLI | `python3 scripts/build-deploy.py` writes `dist/` | `scripts/build-deploy.py` |

No page reads data at run time from another repository; every page body is
stored in this repository.

## Component diagram

```mermaid
flowchart LR
  subgraph SITE["Published site (repository root)"]
    HTML["HTML pages"]
    CSS["style.css"]
    CHROME["js/site-chrome.js"]
    SEARCH["js/search.js"]
    EBOT["js/ebot-chat.js"]
    ANIM["js/animations.js"]
    META["sitemap.xml, robots.txt"]
  end
  subgraph TOOLS["Repository tooling"]
    BUILD["scripts/build-deploy.py"]
    CANON["scripts/check-product-canon.py"]
    SPEC["tests/*.spec.js"]
    PY["tests/ Python suites"]
    WF[".github/workflows/"]
  end
  HTML --> CSS
  HTML --> CHROME
  HTML --> SEARCH
  HTML --> EBOT
  HTML --> ANIM
  BUILD -->|"reads"| SITE
  BUILD --> DIST["dist/ (not published)"]
  CANON -->|"scans .html and .md"| HTML
  SPEC -->|"HTTP on port 8080"| SITE
  PY -->|"reads files"| SITE
  WF --> SPEC
  WF --> CANON
```

## Extension points

- **New page.** Add the HTML file, then add it to `NAV_LINKS` in
  `js/site-chrome.js` (if it belongs in the navbar), to `pages` in
  `js/search.js`, to `sitemap.xml` and to the page lists in the Playwright
  specs (for example `PAGES` in `tests/links.spec.js`).
- **New forbidden name or count.** Add a pattern to `FORBIDDEN` in
  `scripts/check-product-canon.py`.
- **New eBot answer.** Add an entry to `KB` in `js/ebot-chat.js`.
- **Target (v10.2.1).** A generator that renders stack, compatibility and
  status pages from embeddedos-stack data becomes the extension point for
  catalogue content ([ADR-203][adr-203], EI11b). It does not exist yet.

## Current state

| Statement | Evidence |
| --- | --- |
| Stack pages link to `eFab/blob/main` manifests and the eFab repository | `stacks/eai-edge.html` lines 90-92; `stacks/index.html` lines 115 and 129 |
| The home page has a hand-written "Supported Hardware" board list | `index.html` line 885 |
| Component pages and eBot answers repeat component claims written by hand, for example QEMU runs "in CI" and "48 product profiles" | `index.html` line 241; `js/ebot-chat.js` |
| eBot answers include compliance wording ("ISO 26262 safety compliance", "FIPS 140-3 compliance") and a count of 18 ebuild CLI commands | `js/ebot-chat.js` lines 12, 23 and 24 |
| The canon check fixes a list of 13 products and 14 books and forbids the name of the L8 agent user-interface repository | `scripts/check-product-canon.py` (`FORBIDDEN`, docstring) |
| `docs/manifest.json` declares licence `Apache-2.0`; the repository licence is MIT | `docs/manifest.json` line 7; `LICENSE` |

## Target state (v10.2.1)

| Requirement | Source |
| --- | --- |
| A github.io generator renders stack and compatibility pages from embeddedos-stack manifests and the single organisation inventory | [architecture.md §7][arch-7]; [ADR-203][adr-203]; OD-1 |
| Links point at `embeddedos-stack/blob/master`, not `eFab/blob/main` | [ADR-203][adr-203]; EI11b |
| Board and target lists come from EC02 records with evidence; catalogued is never shown as supported | EB:B06; [ADR-208][adr-208] clause 8 |
| Copied upstream claims are dropped or replaced by evidence-linked statements | adoption-map key action; EI16 |
| The canon check no longer forbids the L8 agent user-interface name, which the adoption map marks active (decision of 2026-12-15) | [adoption map][adoption-map] |

## Gaps

| Gap | Evidence | Tracked by |
| --- | --- | --- |
| Stack pages are hand-written, not generated from embeddedos-stack | `stacks/index.html`, `stacks/eai-edge.html`; no generator script in `scripts/` | EI11b ([EoStudio#150][ei11b]) |
| Stack links use `eFab/blob/main` instead of `embeddedos-stack/blob/master` | `stacks/eai-edge.html` lines 90-91; `stacks/index.html` lines 115 and 129 | EI11b ([EoStudio#150][ei11b]) |
| Hand-written "Supported Hardware" list is not derived from EC02 records | `index.html` line 885 | EB:B06 ([ebuild#561][b06]) |
| Copied compliance and capability claims in eBot answers and page text | `js/ebot-chat.js` lines 12, 23, 24; `index.html` line 241 | EI16 ([.github#57][ei16]) |
| Canon check contradicts the adoption-map decision on the L8 agent user-interface repository and fixes a 13-product canon while the organisation inventory is open decision 1 | `scripts/check-product-canon.py`; [adoption map][adoption-map]; OD-1 | [embeddedos-org.github.io#180](https://github.com/embeddedos-org/embeddedos-org.github.io/issues/180) |
| `docs/manifest.json` licence field disagrees with `LICENSE` and the file has no consumer | `docs/manifest.json` line 7; `LICENSE` | [embeddedos-org.github.io#180](https://github.com/embeddedos-org/embeddedos-org.github.io/issues/180) |

[adoption-map]: https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/adoption-map.md
[arch-7]: https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/architecture.md#7-developer-and-website-experience
[adr-203]: https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-203-one-composer-one-contract-index-domain-owned-schemas.md
[adr-208]: https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-208-typed-evidence-per-target-operation-and-artifact.md
[ei11b]: https://github.com/embeddedos-org/EoStudio/issues/150
[b06]: https://github.com/embeddedos-org/ebuild/issues/561
[ei16]: https://github.com/embeddedos-org/.github/issues/57
