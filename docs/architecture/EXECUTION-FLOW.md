# embeddedos-org.github.io: execution flow

- Status: Proposed
- Last verified against: master at 9bf97aa
- Organisation design: EoS v10.2.1 (`.github/docs/ecosystem/`)

## Entry points

| Entry point | What runs | Evidence |
| --- | --- | --- |
| Page visit | Browser loads an HTML page; `js/site-chrome.js` (deferred) injects navbar and footer; ten pages also load `js/search.js`, `js/animations.js` and `js/ebot-chat.js`, the other 16 run an inline `EosSearch` | `index.html` lines 112 and 1013-1015; `docs/index.html` line 163 |
| `npm run serve` | `npx http-server . -p 8080 -s` | `package.json` |
| `npm test` and `npm run test:*` | Playwright over `tests/*.spec.js` with four projects (Chromium, Firefox, WebKit, mobile Chrome) | `package.json`, `playwright.config.js` |
| `npm run check:links`, `npm run lint:html`, `npm run lighthouse`, `npm run audit` | linkinator crawl of port 8080; html-validate; Lighthouse CI collect; tests plus link crawl | `package.json` |
| `npm run build` | `python3 scripts/build-deploy.py`: `stage_tree`, then `minify_tree`, into `dist/` | `package.json`, `scripts/build-deploy.py` (`build`) |
| Canon check | `python3 scripts/check-product-canon.py` | `scripts/check-product-canon.py` |
| Cover and preview generators | `python3 scripts/generate-covers.py`, `generate-covers-pro.py`, `generate-og-image.py` | `scripts/` |
| Python static suites | `python3 -m unittest discover -s tests/<suite> -t .` per suite | [README](../../README.md), "Static Python tests" |
| `python3 run_all_tests.py` | `pytest` over `tests/unit`, `tests/functional`, `tests/performance`, `tests/simulation` | `run_all_tests.py` |
| `python3 tests/run_all_tests.py` | `unittest` over nine named categories, printing a summary report | `tests/run_all_tests.py` |
| Simulation scripts | `test_playwright_simulation.py` (server on 8765) and `test_mobile_full_simulation.py` (server on 8777), each with an `if __name__ == "__main__"` entry | `tests/simulation/` |

## Main sequences

Page view (current state):

```mermaid
sequenceDiagram
  participant V as Visitor browser
  participant P as GitHub Pages
  participant F as Google Fonts
  participant R as raw.githubusercontent.com
  participant C as js/site-chrome.js
  participant S as js/search.js
  V->>P: GET page
  P-->>V: HTML, style.css, scripts
  V->>F: GET font stylesheet (content pages)
  V->>R: GET book covers (books.html only)
  V->>C: run after parse (defer)
  C-->>V: navbar and footer inserted
  V->>S: open search with the slash key
  S-->>V: matches from fixed page list
  S->>V: store recent search in localStorage
```

Publish on push to `master` (current state):

```mermaid
sequenceDiagram
  participant D as Maintainer
  participant G as GitHub (master)
  participant T as deploy.yml job test
  participant J as deploy.yml job deploy
  participant P as GitHub Pages
  D->>G: merge pull request
  G->>T: push event
  T->>T: npm install, install Chromium
  T->>T: serve on 8080, wait-on (15 s)
  T->>T: Playwright, project chromium
  alt tests pass
    T->>J: needs test
    J->>P: configure-pages, upload repository root, deploy-pages
  else tests fail
    T-->>G: upload test-results artifact, stop
  end
```

Tag push (current state):

```mermaid
sequenceDiagram
  participant D as Maintainer
  participant G as GitHub
  participant CI as ci.yml
  participant SY as sync-release-branch.yml
  D->>G: push tag vX.Y.Z
  G->>CI: push event (tags v*)
  CI->>CI: job test: npm ci, lint and typecheck steps, npm test, npm run build
  alt test passes
    CI->>G: job release: tar dist/, action-gh-release with generated notes
  else test fails
    CI-->>G: no release
  end
  G->>SY: push event (tag pattern)
  SY->>G: PATCH or create refs/heads/release at the tag commit
```

## Build, test and release flow through the workflows

The organisation allows only `ci.yml`, `pr-policy.yml`, `codeql.yml`,
`scorecard.yml`, `scheduled.yml`, `release.yml` and `docs.yml`
(`.github` `governance/workflows.json`). At `9bf97aa` this repository has:

| Workflow file | Trigger | Jobs and main commands | In the allowlist |
| --- | --- | --- | --- |
| `ci.yml` | push to `main`, `develop` and tags `v*`; PR to `main` | `test` on `ubuntu-22.04` (`npm ci --legacy-peer-deps`, `npm run lint`, `npm run typecheck`, `npm test -- --passWithNoTests`, `npm run build`, artifact `embeddedos-org-web-build`); `release` on `refs/tags/v*` (tarball and `softprops/action-gh-release@v2`) | Yes; its branch triggers never match `master` ([#168][i168]); tag pushes do trigger it |
| `codeql.yml` | push and PR to `master`, `main`, `develop`; weekly (Monday 05:30 UTC) | `analyze`: CodeQL `javascript-typescript` | Yes |
| `scorecard.yml` | push to `main`, `master`; weekly; dispatch | `analysis`: OpenSSF Scorecard, SARIF upload | Yes |
| `deploy.yml` | push to `master`, `main`; dispatch | `test` (Playwright Chromium on port 8080), then `deploy` (GitHub Pages) | No |
| `pr-check.yml` | PR to `master` | `test`: html-validate, Playwright (all projects), linkinator | No |
| `nightly.yml` | daily 06:00 UTC; dispatch | `audit`: Playwright, linkinator JSON report, Lighthouse, issue filing, artifacts | No |
| `health-check.yml` | weekly (Monday 06:00 UTC); dispatch | `linkinator`: crawl of the live site and the organisation profile, 45-minute limit | No |
| `check-canon.yml` | push and PR touching `.html`, `.md` or the script; dispatch | `validate`: canon check on Python 3.12 | No |
| `lint-readme.yml` | push and PR touching `.md` | `markdownlint` (`markdownlint-cli`, `docs/wiki` ignored); `lychee` (offline, `fail: true`) | No |
| `linked-issue.yml` | `pull_request_target` (opened, edited, reopened, synchronize) | `policy`: calls the `.github` linked-issue policy at a pinned commit | No |
| `auto-assign.yml` | PR opened | `assign`: add the PR author as assignee (same-repository, non-bot PRs) | No |
| `sync-release-branch.yml` | push of `vX.Y.Z` or `vX.Y.Z-rc.N` tags | `sync`: move the `release` branch to the tag commit | No |

Release identity today: `package.json` says 3.0.1, `CITATION.cff` says
3.0.0, `js/site-chrome.js` sets `SITE_VERSION` to `v1.0.0`, and the latest
GitHub release is `v1.4.0`. All ten GitHub releases were authored by a
maintainer account, not by the Actions bot, and the `ci.yml` run for the
`v1.4.0` tag push on 2026-05-27 concluded "failure" (`gh release view`,
`gh run list --workflow ci.yml`, read on 2026-12-16). Which file content
`ci.yml` had on that date is not verified. No document in the repository
states which version identity is authoritative.

Open pull request
[#177](https://github.com/embeddedos-org/embeddedos-org.github.io/pull/177)
proposes consolidating the workflows into the allowlist; it is not merged at
`9bf97aa`.

## Place in the end-to-end flow

```mermaid
flowchart LR
  S1["Stage 1: intent and discovery"] --> S2["Stage 2: engineering plan"]
  S6["Stage 6: composition (embeddedos-stack)"] -.->|"target: stack data"| PORTAL
  S7["Stage 7: release record"] -.->|"target: scope labels"| PORTAL
  PORTAL["embeddedos-org.github.io"] --> S1
  PORTAL -->|"nightly.yml issues"| S12["Stage 12: feedback and change"]
```

Caption: target, with today's Stage 12 edge solid. The [end-to-end
flow][e2e] names this repository as a Stage 1 portal, with "portal pages
generated from embeddedos-stack data in the portal repos' `docs.yml` or
`ci.yml` (job TBD)". Stage 6 and Stage 7 feeds are this document's reading of
EI11b and [ADR-204][adr-204].

## Place in the build DAG (diagram 05)

[diagrams/05-build-dag.mmd][d05] ends at node LOCK "Published release +
exact compatibility record". The portal is not a node of the DAG; in the
target it reads LOCK through EC08 and renders it. Its own build
(`scripts/build-deploy.py`) is not part of any product DAG.

```mermaid
flowchart LR
  VERIFY["VERIFY: declared test suites + artifact manifests"] --> REL
  REL["REL: release candidate + SBOM + provenance"]
  REL --> APPROVE["APPROVE: independent review and signature"]
  APPROVE --> LOCK["LOCK: published release + exact compatibility record"]
  LOCK -.->|"target: EC08 read"| GEN["github.io generator (does not exist)"]
  GEN -.-> PAGES["stacks/ and compatibility pages"]
```

Caption: target; the dashed part does not exist at `9bf97aa`.

## Place in the update and feedback loop (diagram 07)

[diagrams/07-update-feedback.mmd][d07] starts at node INC "Operate: observed
incident or new requirement" and continues to node ISSUE "Triage + issue +
org ADR + change-impact analysis". The portal's nightly audit is a small
instance of the first two nodes for the website itself: `nightly.yml` finds
first-party broken links and test failures and files or updates
`ci-automated` issues. The rest of the loop (immutable plan, signed release,
staged update, trial boot) does not apply to a static site; reverting a
commit and letting `deploy.yml` republish is the site's recovery path (see
[ERROR-HANDLING.md](ERROR-HANDLING.md#recovery-and-rollback)).

```mermaid
flowchart LR
  INC["INC: nightly.yml finds broken links or failures"] --> ISSUE
  ISSUE["ISSUE: ci-automated issue filed or updated"]
  ISSUE --> PR["Pull request with closing keyword (linked-issue.yml)"]
  PR --> DEPLOY["deploy.yml publishes after Playwright"]
  DEPLOY --> INC
```

Caption: current state mapped onto diagram 07 nodes.

## Place in the qualification lanes (diagram 08)

[diagrams/08-qualification-lanes.mmd][d08] has two nodes that name portal
work: E0 "G0: inventory, contracts, ownership, security track EI15, claims
EI16" and G6 "G6: reference product pilot" (EI11b publishing sits at G6).

| Lane node | Portal work | State at `9bf97aa` |
| --- | --- | --- |
| E0 (G0, EI16 claims) | Claim-evidence check on public pages; support-term check ([ADR-210][adr-210]) | Partial: `check-canon.yml` checks names and counts only |
| E0 (G0, EI01 inventory) | Repository names from one inventory | Not implemented: names typed into pages |
| early lane, EB:B06 | Discovery registry pages that never show catalogued as supported | Not implemented |
| G6 (EI11b) | Status pages generated from scope-bound receipts | Not implemented |

## Current state

| Statement | Evidence |
| --- | --- |
| Publishing runs in `deploy.yml`, a file outside the allowlist | `.github/workflows/deploy.yml` |
| `ci.yml` does not run on `master` pushes or PRs; it does run on tag pushes | `.github/workflows/ci.yml`; [#168][i168] |
| The Python `unittest` suites are not run by any workflow | `rg -n "unittest\|pytest" .github/workflows/` finds no match |
| No job generates portal pages, checks release-scope labels or checks support terms | `.github/workflows/`; `scripts/` |
| GitHub releases exist but were not created by the `ci.yml` release job | `gh release view` (author), 2026-12-16 |

## Target state (v10.2.1)

| Requirement | Source |
| --- | --- |
| Jobs live only in allowlisted files; PR CI/CD waits for an approving review | `.github` `governance/workflows.json`; [#176][i176] |
| `ci.yml` checks that stack pages are generated from embeddedos-stack manifests and contain no `eFab/blob/main` links | [ADR-203][adr-203] verification table; EI01, EI11b |
| `ci.yml` checks that each release shown carries its scope | [ADR-204][adr-204] verification table; EI11b |
| `ci.yml` checks that no page states a support term without an approved ledger entry | [ADR-210][adr-210] verification table; EI16 |
| Demonstrations display their evidence dimension and limitations (portal generator check) | [ADR-209][adr-209]; EI11b |
| A shared `docs.yml` lane runs the claim-evidence check | EI16 |
| A release lane, if the portal keeps one, follows EI27: one tag-triggered path in `release.yml` with a tag-equals-version check | EI27 (portal not yet listed; gap) |

## Gaps

| Gap | Evidence | Tracked by |
| --- | --- | --- |
| Nine workflow files are outside the allowlist; `pr-policy.yml`, `scheduled.yml`, `release.yml` and `docs.yml` do not exist | `.github/workflows/` | [#176][i176] |
| `ci.yml` never runs on `master` pushes or PRs | `.github/workflows/ci.yml` | [#168][i168] |
| No portal generation or release-scope job, as ADR-203 and ADR-204 verification expect | `.github/workflows/`, `scripts/` | EI11b ([EoStudio#150][ei11b]) |
| No support-term or claim-evidence check | `.github/workflows/` | EI16 ([.github#57][ei16]) |
| Python suites run only by hand; two runners select different suites | `run_all_tests.py`, `tests/run_all_tests.py`; no workflow step | [#180][i180] |
| Four different version identities and no statement of which is authoritative | `package.json`, `CITATION.cff`, `js/site-chrome.js`, GitHub release `v1.4.0` | [#180][i180]; EI35 |
| The repository has a tag-triggered release lane and GitHub releases, but the design gives the portal no release scope and EI27 does not list it | `ci.yml` job `release`; `sync-release-branch.yml`; [ADR-204][adr-204] | tracked in [embeddedos-org.github.io#180](https://github.com/embeddedos-org/embeddedos-org.github.io/issues/180) |

[e2e]: https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/end-to-end-flow.md
[d05]: https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/diagrams/05-build-dag.mmd
[d07]: https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/diagrams/07-update-feedback.mmd
[d08]: https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/diagrams/08-qualification-lanes.mmd
[adr-203]: https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-203-one-composer-one-contract-index-domain-owned-schemas.md
[adr-204]: https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-204-two-entry-journeys-and-three-release-scopes.md
[adr-209]: https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-209-envirosense-first-reference-product.md
[adr-210]: https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-210-maintenance-records-now-support-declaration-later.md
[i168]: https://github.com/embeddedos-org/embeddedos-org.github.io/issues/168
[i176]: https://github.com/embeddedos-org/embeddedos-org.github.io/issues/176
[i180]: https://github.com/embeddedos-org/embeddedos-org.github.io/issues/180
[ei11b]: https://github.com/embeddedos-org/EoStudio/issues/150
[ei16]: https://github.com/embeddedos-org/.github/issues/57
