# embeddedos-org.github.io: dependency graph

- Status: Proposed
- Last verified against: master at 9bf97aa
- Organisation design: EoS v10.2.1 (`.github/docs/ecosystem/`)

## Build and runtime dependencies

### Run time (visitor's browser)

| Dependency | What loads it | Pinned | Evidence |
| --- | --- | --- | --- |
| Site scripts in `js/` | Every page loads `js/site-chrome.js`; ten pages also load `js/search.js`, `js/animations.js`, `js/ebot-chat.js` | In this repository | `index.html` lines 112 and 1013-1015 |
| Google Fonts stylesheet (Inter, Fira Code) and font files | `<link>` in the seven top-level content pages, `docs/index.html` and both `stacks/` pages | No version; served by `fonts.googleapis.com` and `fonts.gstatic.com` | `index.html` line 48; `rg -l fonts.googleapis` |
| Book cover images | `<img>` in `books.html` | No: each URL follows the `master` branch of a component repository | `books.html` (`raw.githubusercontent.com/embeddedos-org/<repo>/master/docs/book/cover.png`) |
| GitHub Pages hosting | `deploy.yml` | Not applicable | `.github/workflows/deploy.yml` |

No third-party script is active on any page: the only third-party script
reference, Google Analytics in `index.html` lines 52-61, is inside an HTML
comment.

### npm development dependencies

Ranges are declared in `package.json` and resolved in `package-lock.json`
(lockfile version 3, 151 package entries).

| Package | Range (`package.json`) | Resolved (`package-lock.json`) | Licence (lockfile) | Used for |
| --- | --- | --- | --- | --- |
| `@playwright/test` | `^1.42.0` | 1.62.1 (with `playwright` and `playwright-core` 1.62.1) | Apache-2.0 | Browser tests |
| `http-server` | `^14.1.0` | 14.1.1 | MIT | Local and CI serving on port 8080 |
| `linkinator` | `^6.0.0` | 6.3.0 | MIT | Link crawl |
| `html-validate` | `^11.10.0` | 11.15.0 | MIT | HTML validation |
| `wait-on` | `^7.2.0` | 7.2.0 | MIT | Wait for the local server in CI |

`package.json` has no `engines` field. `deploy.yml`, `nightly.yml` and
`pr-check.yml` install with `npm install`; `ci.yml` uses
`npm ci --legacy-peer-deps`.

### Tools fetched by workflows or npm scripts without a `package.json` entry

| Tool | Version as written | Where |
| --- | --- | --- |
| `markdownlint-cli` | none given (`npx --yes`) | `.github/workflows/lint-readme.yml` |
| `linkinator` (live crawl) | `@6` | `.github/workflows/health-check.yml` |
| `@lhci/cli` | none given (`npm install -g`) | `.github/workflows/nightly.yml`, `package.json` (`lighthouse`) |
| Playwright browsers | follow the resolved `@playwright/test` | `npx playwright install` in `deploy.yml` (Chromium), `pr-check.yml` (Chromium, Firefox, WebKit), `nightly.yml` (all) |

### Python

No `requirements.txt` or `pyproject.toml` exists, and Dependabot's `pip`
entry is commented out (`.github/dependabot.yml`).

| Module | Needed by | Pinned |
| --- | --- | --- |
| Standard library only | `scripts/build-deploy.py`, `scripts/check-product-canon.py`, the static suites in `tests/` | Not applicable |
| Pillow (`PIL`) | `scripts/generate-covers.py`, `scripts/generate-covers-pro.py`, `scripts/generate-og-image.py` | No |
| PyCairo (`cairo`) | `scripts/generate-covers-pro.py` | No |
| `pytest` | `run_all_tests.py` | No |
| `playwright` (Python) | `tests/simulation/test_playwright_simulation.py`, `tests/simulation/test_mobile_full_simulation.py` | No |

CI uses Python 3.12 (`check-canon.yml`). The guide in
`getting-started.html` asks for Python 3.10 or later.

### Runtimes and runners

| Item | Value | Where |
| --- | --- | --- |
| Node.js | 20 | `deploy.yml`, `ci.yml`, `pr-check.yml`, `nightly.yml`, `health-check.yml`, `lint-readme.yml` |
| Python | 3.12 | `check-canon.yml` |
| Runner image | `ubuntu-latest` (12 jobs), `ubuntu-22.04` (both `ci.yml` jobs) | `.github/workflows/*.yml` |

### GitHub Actions

References as written in `.github/workflows/`:

| Action or reusable workflow | Reference |
| --- | --- |
| `actions/checkout` | `v4` |
| `actions/setup-node` | `v4` |
| `actions/setup-python` | `v5` |
| `actions/upload-artifact` | `v4` |
| `actions/configure-pages`, `actions/upload-pages-artifact`, `actions/deploy-pages` | `v5`, `v3`, `v4` |
| `actions/github-script` | `v7` |
| `github/codeql-action` (`init`, `analyze`, `upload-sarif`) | `v3` |
| `ossf/scorecard-action` | `v2.6.0` |
| `lycheeverse/lychee-action` | `v2` |
| `softprops/action-gh-release` | `v2` |
| `embeddedos-org/.github` `linked-issue-policy.yml` | commit `e6661a85511cb8194cdb6ab29ec5ea0f6278354d`, `policy_ref` `92cb596c773496ec4df76717e8acf0e6b7700f73` |

Dependabot updates the `github-actions` ecosystem weekly
(`.github/dependabot.yml`); its `npm` entry is commented out although
`package.json` exists.

## Organisation repositories consumed and consuming

| Repository | Relation today | Evidence | Relation in the design |
| --- | --- | --- | --- |
| `.github` | Consumed: reusable linked-issue policy workflow | `.github/workflows/linked-issue.yml` | Hosts the workflow allowlist, approval gate and claim-evidence lane (EI16) |
| embeddedos-stack | Linked under its former name eFab; no data consumed | `stacks/index.html`, `stacks/eai-edge.html` | Producer of EC08 data that generates stack pages ([ADR-203][adr-203]) |
| ebuild | Linked; text copied by hand; book cover read from its `master` branch | `docs/ebuild.html`, `js/ebot-chat.js`, `books.html` | Co-owner of EB:B06 discovery registry (EC02) |
| EoSim | Linked; text copied by hand; book cover read from its `master` branch | `docs/eosim.html`, `books.html` | Producer of EC06 receipts |
| eos, eBoot, eAI, eIPC, eNI, eDB, eBrowser, eOffice, EoStudio, eApps, ePhysicalAI-PCB-Hardware-Designs | Linked; text copied by hand; book covers read from their `master` branches | `docs/*.html`, `index.html`, `books.html` | EC02 target owners where applicable; no copied claims |
| The same component repositories (local checkouts) | Written to by the cover generators (`docs/book/cover.png`) | `scripts/generate-covers.py`, `scripts/generate-covers-pro.py` (`ORG_DIR`) | No owner for the book pipeline (gap) |
| `www.embeddedos.org` | Merge target in a proposal | [docs/merge-proposal.md](../merge-proposal.md) | Second portal; co-owner of EI11b; OD-12 |
| eBooks | Not linked as a source; books are listed in `books.html` | `books.html` | Co-owner of EI11b if books move there |
| Consumers of this repository | None found in the organisation design or in this repository | [contract index][contracts] lists no EC produced here | None |

`index.html` lines 495-496, 520-521 and 974-975 and the footer in
`js/site-chrome.js` link two repository names that are not among the
organisation repositories that `gh repo list embeddedos-org` returned on
2026-12-15 and that `gh repo view` cannot resolve.

## Dependency diagram

```mermaid
flowchart LR
  subgraph NPM["npm (package-lock.json)"]
    PW["@playwright/test 1.62.1"]
    HS["http-server 14.1.1"]
    LK["linkinator 6.3.0"]
    HV["html-validate 11.15.0"]
    WO["wait-on 7.2.0"]
  end
  subgraph PYD["Python (unpinned)"]
    PIL["Pillow, PyCairo"]
    PYT["pytest, playwright"]
  end
  subgraph ORG["Organisation"]
    GH[".github reusable workflow at e6661a8"]
    STACK["embeddedos-stack (linked as eFab)"]
    COMPS["Component repositories"]
  end
  subgraph RT["Run time in the browser"]
    FONTS["Google Fonts"]
    RAWC["raw.githubusercontent.com covers"]
  end
  REPO["embeddedos-org.github.io"]
  REPO --> NPM
  REPO --> PYD
  REPO -->|"linked-issue.yml"| GH
  REPO -.->|"links"| STACK
  REPO -.->|"links, copied text"| COMPS
  REPO -->|"cover generators write"| COMPS
  REPO --> FONTS
  REPO --> RAWC
  RAWC --> COMPS
  REPO --> GHP["GitHub Pages and Actions"]
```

Caption: current state. Dashed edges are hyperlinks, not data dependencies.

## Licence notes

- Repository licence: MIT (`LICENSE`; also `CITATION.cff`, the licence
  badge in the [README](../../README.md) and the site footer in
  `js/site-chrome.js`). `package.json` has no `license` field.
- `docs/manifest.json` declares `Apache-2.0`, which disagrees with `LICENSE`
  (recorded in [COMPONENT-DESIGN.md](COMPONENT-DESIGN.md#gaps); EI35).
- The five direct development dependencies are MIT or Apache-2.0. Across
  all 151 lockfile entries the declared licences are MIT (113), ISC (10),
  BSD-3-Clause (8), BSD-2-Clause (6), Apache-2.0 (6), BlueOak-1.0.0 (4),
  0BSD (1), "WTFPL OR MIT" (1) and one entry without a licence field
  (`jq` over `package-lock.json`). No third-party code is vendored into the
  published site.
- Fonts are loaded from Google Fonts at run time and are not stored here.

## Current state

| Statement | Evidence |
| --- | --- |
| npm versions are resolved in a lockfile; some workflows install with `npm install` | `package-lock.json`; `deploy.yml`, `nightly.yml`, `pr-check.yml` |
| Python helper dependencies have no pinned manifest | No `requirements.txt` or `pyproject.toml`; imports in `scripts/` |
| The portal consumes no organisation data; links use the eFab name | `stacks/`; [contract index][contracts] |
| Run-time content depends on the `master` branches of component repositories | `books.html` |

## Target state (v10.2.1)

| Requirement | Source |
| --- | --- |
| embeddedos-stack is the only source for stack and compatibility data, by pinned reference | [ADR-203][adr-203]; EI11b |
| Repository names come from the single organisation inventory | OD-1; EI01; [architecture.md §7][arch-7] |
| Tool versions are recorded with any evidence the portal publishes | [ADR-208][adr-208] clause 2 (EC06 fields) |
| Licence and version metadata agree within the repository | EI35 |

## Gaps

| Gap | Evidence | Tracked by |
| --- | --- | --- |
| Portal links two repository names that are not in the organisation repository list; links are not derived from one inventory | `index.html` lines 495-496, 520-521, 974-975; `gh repo list embeddedos-org` on 2026-12-15 | EI01 ([embeddedos-stack#66][ei01]) |
| Python dependencies of scripts and simulation tests are not declared or pinned | `scripts/generate-covers-pro.py` (Pillow, `cairo`); `tests/simulation/`; no Python manifest | [#180][i180] |
| The book pipeline reads from and writes to component repositories without an owner in the design | `books.html`; `scripts/generate-covers*.py` | tracked in [embeddedos-org.github.io#180](https://github.com/embeddedos-org/embeddedos-org.github.io/issues/180) |

[adr-203]: https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-203-one-composer-one-contract-index-domain-owned-schemas.md
[adr-208]: https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-208-typed-evidence-per-target-operation-and-artifact.md
[arch-7]: https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/architecture.md#7-developer-and-website-experience
[contracts]: https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/contracts/contract-index.csv
[ei01]: https://github.com/embeddedos-org/embeddedos-stack/issues/66
[i180]: https://github.com/embeddedos-org/embeddedos-org.github.io/issues/180
