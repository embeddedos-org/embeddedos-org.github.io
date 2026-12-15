# embeddedos-org.github.io: dependency graph

- Status: Proposed
- Last verified against: master at 9bf97aa
- Organisation design: EoS v10.2.1 (`.github/docs/ecosystem/`)

## Build and runtime dependencies

**Runtime.** The published site has no third-party JavaScript package: the
four scripts in `js/` are the only scripts the pages load (for example
`index.html` lines 112 and 1013-1015). Hosting is GitHub Pages
(`.github/workflows/deploy.yml`).

**npm development dependencies.** Ranges are declared in `package.json` and
resolved in `package-lock.json` (lockfile version 3).

| Package | Range (`package.json`) | Resolved (`package-lock.json`) | Licence (lockfile) | Used for |
| --- | --- | --- | --- | --- |
| `@playwright/test` | `^1.42.0` | 1.62.1 | Apache-2.0 | Browser tests |
| `http-server` | `^14.1.0` | 14.1.1 | MIT | Local and CI serving on port 8080 |
| `linkinator` | `^6.0.0` | 6.3.0 | MIT | Link crawl |
| `html-validate` | `^11.10.0` | 11.15.0 | MIT | HTML validation |
| `wait-on` | `^7.2.0` | 7.2.0 | MIT | Wait for the local server in CI |

`deploy.yml`, `nightly.yml` and `pr-check.yml` install with `npm install`;
`ci.yml` uses `npm ci --legacy-peer-deps`.

**Tools fetched by workflows or npm scripts without a `package.json` entry.**

| Tool | Version as written | Where |
| --- | --- | --- |
| `markdownlint-cli` | none given | `.github/workflows/lint-readme.yml` |
| `linkinator` (live crawl) | `@6` | `.github/workflows/health-check.yml` |
| `@lhci/cli` | none given | `.github/workflows/nightly.yml`, `package.json` (`lighthouse`) |
| Playwright browsers | follow the resolved `@playwright/test` | `npx playwright install` in `deploy.yml`, `nightly.yml`, `pr-check.yml` |

**Python.** No `requirements.txt` or `pyproject.toml` exists. The
`unittest` suites and `scripts/check-product-canon.py` use the standard
library. `scripts/generate-covers.py`, `scripts/generate-covers-pro.py` and
`scripts/generate-og-image.py` import Pillow; `scripts/generate-covers-pro.py`
also imports `cairo`. `run_all_tests.py` needs `pytest`, and the
`tests/simulation/` suites import the Python `playwright` package. None of
these versions is pinned in the repository. CI uses Python 3.12
(`check-canon.yml`) and Node 20 (`deploy.yml`, `ci.yml`).

**GitHub Actions.** References as written in `.github/workflows/`:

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
| `embeddedos-org/.github` `linked-issue-policy.yml` | commit `e6661a8` |

Dependabot updates the `github-actions` ecosystem weekly
(`.github/dependabot.yml`).

## Organisation repositories consumed and consuming

| Repository | Relation today | Evidence | Relation in the design |
| --- | --- | --- | --- |
| `.github` | Consumed: reusable linked-issue policy workflow | `.github/workflows/linked-issue.yml` | Hosts the workflow allowlist, approval gate and claim-evidence lane (EI16) |
| embeddedos-stack | Linked under its former name eFab; no data consumed | `stacks/index.html`, `stacks/eai-edge.html` | Producer of EC08 data that generates stack pages ([ADR-203][adr-203]) |
| ebuild | Linked; text copied by hand | `docs/ebuild.html`, `js/ebot-chat.js` | Co-owner of EB:B06 discovery registry (EC02) |
| EoSim | Linked; text copied by hand | `docs/eosim.html` | Producer of EC06 receipts |
| eos, eBoot, eAI, eIPC, eNI, eDB, eBrowser, eOffice, EoStudio, eApps, ePhysicalAI-PCB-Hardware-Designs, eos-health | Linked; text copied by hand | `docs/*.html`, `index.html` | EC02 target owners where applicable; no copied claims |
| `www.embeddedos.org` | Merge target in a proposal | [docs/merge-proposal.md](../merge-proposal.md) | Second portal; co-owner of EI11b |
| eBooks | Not linked as a source; books are listed in `books.html` | `books.html` | Co-owner of EI11b if books move there |
| Consumers of this repository | None found in the organisation design or in this repository | [contract index][contracts] lists no EC produced here | None |

`index.html` lines 495-496, 520-521 and 974-975 link two repository names
that are not among the organisation repositories that `gh repo list
embeddedos-org` returned on 2026-12-15 and that `gh repo view` cannot
resolve.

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
  subgraph ORG["Organisation"]
    GH[".github reusable workflow"]
    STACK["embeddedos-stack (linked as eFab)"]
    COMPS["Component repositories (links only)"]
  end
  REPO["embeddedos-org.github.io"]
  REPO --> NPM
  REPO -->|"linked-issue.yml"| GH
  REPO -.->|"links"| STACK
  REPO -.->|"links"| COMPS
  REPO --> GHP["GitHub Pages and Actions"]
```

Caption: current state. Dashed edges are hyperlinks, not data dependencies.

## Licence notes

- Repository licence: MIT (`LICENSE`; also `CITATION.cff` and the licence
  badge in the [README](../../README.md)).
- `docs/manifest.json` declares `Apache-2.0`, which disagrees with `LICENSE`
  (recorded as a gap in [COMPONENT-DESIGN.md](COMPONENT-DESIGN.md)).
- Development dependencies resolve to MIT or Apache-2.0 licences according
  to `package-lock.json`. No third-party code is vendored into the published
  site.

## Current state

| Statement | Evidence |
| --- | --- |
| npm versions are resolved in a lockfile; some workflows install with `npm install` | `package-lock.json`; `deploy.yml`, `nightly.yml`, `pr-check.yml` |
| Python helper dependencies have no pinned manifest | No `requirements.txt` or `pyproject.toml`; imports in `scripts/` |
| The portal consumes no organisation data; links use the eFab name | `stacks/`; [contract index][contracts] |

## Target state (v10.2.1)

| Requirement | Source |
| --- | --- |
| embeddedos-stack is the only source for stack and compatibility data, by pinned reference | [ADR-203][adr-203]; EI11b |
| Repository names come from the single organisation inventory | OD-1; EI01; [architecture.md §7][arch-7] |
| Tool versions are recorded with any evidence the portal publishes | [ADR-208][adr-208] clause 2 (EC06 fields) |

## Gaps

| Gap | Evidence | Tracked by |
| --- | --- | --- |
| Portal links two repository names that are not in the organisation repository list; links are not derived from one inventory | `index.html` lines 495-496, 520-521, 974-975; `gh repo list embeddedos-org` on 2026-12-15 | EI01 ([embeddedos-stack#66][ei01]) |
| Python dependencies of scripts and simulation tests are not declared or pinned | `scripts/generate-covers-pro.py` (Pillow, `cairo`); `tests/simulation/`; no Python manifest | [embeddedos-org.github.io#180](https://github.com/embeddedos-org/embeddedos-org.github.io/issues/180) |

[adr-203]: https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-203-one-composer-one-contract-index-domain-owned-schemas.md
[adr-208]: https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-208-typed-evidence-per-target-operation-and-artifact.md
[arch-7]: https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/architecture.md#7-developer-and-website-experience
[contracts]: https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/contracts/contract-index.csv
[ei01]: https://github.com/embeddedos-org/embeddedos-stack/issues/66
