# embeddedos-org.github.io: execution flow

- Status: Proposed
- Last verified against: master at 9bf97aa
- Organisation design: EoS v10.2.1 (`.github/docs/ecosystem/`)

## Entry points

| Entry point | What runs | Evidence |
| --- | --- | --- |
| Page visit | Browser loads an HTML page; `js/site-chrome.js` (deferred) injects navbar and footer; pages that include them load `js/search.js`, `js/animations.js` and `js/ebot-chat.js` | `index.html` lines 112 and 1013-1015 |
| `npm run serve` | `npx http-server . -p 8080 -s` | `package.json` |
| `npm test` and `npm run test:*` | Playwright over `tests/*.spec.js` with four projects (Chromium, Firefox, WebKit, mobile Chrome) | `package.json`, `playwright.config.js` |
| `npm run build` | `python3 scripts/build-deploy.py` stages and minifies into `dist/` | `package.json`, `scripts/build-deploy.py` (`build`) |
| Canon check | `python3 scripts/check-product-canon.py` | `scripts/check-product-canon.py` |
| Python static suites | `python3 -m unittest discover -s tests/<suite> -t .` per suite | [README](../../README.md), "Static Python tests" |
| `python3 run_all_tests.py` | `pytest` over `tests/unit`, `tests/functional`, `tests/performance`, `tests/simulation` | `run_all_tests.py` |
| `python3 tests/run_all_tests.py` | `unittest` over nine named categories | `tests/run_all_tests.py` |

## Main sequences

Page view (current state):

```mermaid
sequenceDiagram
  participant V as Visitor browser
  participant P as GitHub Pages
  participant C as js/site-chrome.js
  participant S as js/search.js
  V->>P: GET page
  P-->>V: HTML, style.css, scripts
  V->>C: run after parse (defer)
  C-->>V: navbar and footer inserted
  V->>S: open search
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
    J->>P: upload repository root and deploy
  else tests fail
    T-->>G: upload test-results artifact, stop
  end
```

## Build, test and release flow through the workflows

The organisation allows only `ci.yml`, `pr-policy.yml`, `codeql.yml`,
`scorecard.yml`, `scheduled.yml`, `release.yml` and `docs.yml`
(`.github` `governance/workflows.json`). At `9bf97aa` this repository has:

| Workflow file | Trigger | Jobs | In the allowlist |
| --- | --- | --- | --- |
| `ci.yml` | push to `main`, `develop`, tags `v*`; PR to `main` | `test` (lint, type check, Playwright, build), `release` on tags | Yes; never triggered on `master` ([#168][i168]) |
| `codeql.yml` | push and PR to `master`, `main`, `develop`; weekly | CodeQL JavaScript analysis | Yes |
| `scorecard.yml` | push to `main`, `master`; weekly; dispatch | OpenSSF Scorecard | Yes |
| `deploy.yml` | push to `master`, `main`; dispatch | Playwright Chromium, then GitHub Pages deploy | No |
| `pr-check.yml` | PR to `master` | html-validate, Playwright (all projects), linkinator | No |
| `nightly.yml` | daily; dispatch | Playwright, linkinator, Lighthouse, issue filing | No |
| `health-check.yml` | weekly; dispatch | linkinator crawl of the live site and org profile | No |
| `check-canon.yml` | push and PR touching `.html`, `.md` or the script; dispatch | Canon check | No |
| `lint-readme.yml` | push and PR touching `.md` | markdownlint, lychee offline | No |
| `linked-issue.yml` | PR events | Calls the `.github` linked-issue policy | No |
| `auto-assign.yml` | PR opened | Assign the PR author | No |
| `sync-release-branch.yml` | push of `vX.Y.Z` or `vX.Y.Z-rc.N` tags | Move the `release` branch to the tag commit | No |

Release identity today: `package.json` says 3.0.1, `CITATION.cff` says
3.0.0, `js/site-chrome.js` sets `SITE_VERSION` to `v1.0.0`, and the latest
GitHub release is `v1.4.0` (read with `gh release list` on 2026-12-15). No
document in the repository states which of these is authoritative.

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
```

Caption: target. The [end-to-end flow][e2e] names this repository as a
Stage 1 portal, with "portal pages generated from embeddedos-stack data in
the portal repos' `docs.yml` or `ci.yml` (job TBD)". Stage 6 and Stage 7
feeds are this document's reading of EI11b and [ADR-204][adr-204].

## Current state

| Statement | Evidence |
| --- | --- |
| Publishing runs in `deploy.yml`, a file outside the allowlist | `.github/workflows/deploy.yml` |
| `ci.yml` does not trigger on the default branch `master` | `.github/workflows/ci.yml`; [#168][i168] |
| The Python `unittest` suites are not run by any workflow | `rg -n "unittest\|pytest" .github/workflows/` finds no match |
| No job generates portal pages, checks release-scope labels or checks support terms | `.github/workflows/`; `scripts/` |

## Target state (v10.2.1)

| Requirement | Source |
| --- | --- |
| Jobs live only in allowlisted files; PR CI/CD waits for an approving review | `.github` `governance/workflows.json`; [#176][i176] |
| `ci.yml` checks that stack pages are generated from embeddedos-stack manifests and contain no `eFab/blob/main` links | [ADR-203][adr-203] verification table; EI01, EI11b |
| `ci.yml` checks that each release shown carries its scope | [ADR-204][adr-204] verification table; EI11b |
| `ci.yml` checks that no page states a support term without an approved ledger entry | [ADR-210][adr-210] verification table; EI16 |
| Demonstrations display their evidence dimension and limitations (portal generator check) | [ADR-209][adr-209]; EI11b |
| A shared `docs.yml` lane runs the claim-evidence check | EI16 |

## Gaps

| Gap | Evidence | Tracked by |
| --- | --- | --- |
| Nine workflow files are outside the allowlist; `pr-policy.yml`, `scheduled.yml`, `release.yml` and `docs.yml` do not exist | `.github/workflows/` | [#176][i176] |
| `ci.yml` never runs on `master` pushes or PRs | `.github/workflows/ci.yml` | [#168][i168] |
| No portal generation or release-scope job, as ADR-203 and ADR-204 verification expect | `.github/workflows/`, `scripts/` | EI11b ([EoStudio#150][ei11b]) |
| No support-term or claim-evidence check | `.github/workflows/` | EI16 ([.github#57][ei16]) |
| Python suites run only by hand; two runners select different suites | `run_all_tests.py`, `tests/run_all_tests.py`; no workflow step | [embeddedos-org.github.io#180](https://github.com/embeddedos-org/embeddedos-org.github.io/issues/180) |
| Four different version identities and no statement of which is authoritative | `package.json`, `CITATION.cff`, `js/site-chrome.js`, GitHub release `v1.4.0` | [embeddedos-org.github.io#180](https://github.com/embeddedos-org/embeddedos-org.github.io/issues/180) |

[e2e]: https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/end-to-end-flow.md
[adr-203]: https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-203-one-composer-one-contract-index-domain-owned-schemas.md
[adr-204]: https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-204-two-entry-journeys-and-three-release-scopes.md
[adr-209]: https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-209-envirosense-first-reference-product.md
[adr-210]: https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-210-maintenance-records-now-support-declaration-later.md
[i168]: https://github.com/embeddedos-org/embeddedos-org.github.io/issues/168
[i176]: https://github.com/embeddedos-org/embeddedos-org.github.io/issues/176
[ei11b]: https://github.com/embeddedos-org/EoStudio/issues/150
[ei16]: https://github.com/embeddedos-org/.github/issues/57
