# embeddedos-org.github.io: error handling

- Status: Proposed
- Last verified against: master at 9bf97aa
- Organisation design: EoS v10.2.1 (`.github/docs/ecosystem/`)

## Error model and codes

The site is static, so its run-time error model is small; most error
handling lives in the scripts, tests and workflows.

### Site (browser)

| Situation | Behaviour | Evidence |
| --- | --- | --- |
| Request for a missing path | GitHub Pages serves `404.html` with status 404; its assets and links resolve from the site root | `404.html`; `tests/not-found.spec.js` |
| Browser storage unavailable | `getRecent` returns an empty list and `saveRecent` skips saving (both in `try`) | `js/search.js` (`getRecent`, `saveRecent`) |
| Site chrome injection failure | Caught; the page keeps the navbar and footer HTML it already contains | `js/site-chrome.js` lines 220-222 |
| Search overlay elements missing | `init` returns without wiring the overlay | `js/search.js` (`init`) |
| IntersectionObserver unsupported | Scroll reveal is skipped | `js/animations.js` (`initScrollReveal`) |
| No eBot keyword match | `findAnswer` falls back from phrase match to token overlap, then to a default answer | `js/ebot-chat.js` (`findAnswer`) |

### Scripts

| Script | Error model | Evidence |
| --- | --- | --- |
| `scripts/check-product-canon.py` | Prints `rel:line -> reason` for each violation and returns 1; returns 0 when none; undecodable files are re-read with `errors='replace'` | `main` in the script |
| `scripts/build-deploy.py` | Deletes and rewrites only `dist/`; a minified result replaces a file only when it is shorter; exceptions propagate (non-zero exit) | `stage_tree`, `minify_tree`; `tests/unit/test_build_deploy.py` |
| `scripts/generate-covers.py`, `scripts/generate-covers-pro.py` | A repository that is not checked out next to this one is skipped with a `SKIP` line; the script still exits 0 | `main` in both files |
| `run_all_tests.py` | Exits with pytest's return code | `run_all_tests.py` |
| `tests/run_all_tests.py` | A module that fails to load counts as one failure; a category is `PASS` when it has no failures and no errors; skipped tests are counted but do not fail; exit 0 or 1 | `run_category`, `main` |
| `tests/simulation/test_playwright_simulation.py` | Records `PASS` or `FAIL` per check and exits 1 when any check failed | `log`, `__main__` block |

### Workflows

| Workflow | Error behaviour | Evidence |
| --- | --- | --- |
| `sync-release-branch.yml` | `set -euo pipefail`; creates `release` when the ref is missing, otherwise forces it to the tag commit | `.github/workflows/sync-release-branch.yml` |
| `auto-assign.yml` | Skips fork PRs and bot authors instead of failing | `.github/workflows/auto-assign.yml` (`if:`) |
| `nightly.yml` | Reuses one open `ci-automated` + `links` issue for broken links; files at most one test-failure issue per day | `.github/workflows/nightly.yml` |
| `deploy.yml` | `cancel-in-progress: false` in the `pages` group, so a running deploy is not cancelled | `.github/workflows/deploy.yml` |

## Timeouts and retries

| Setting | Value | Evidence |
| --- | --- | --- |
| Playwright test timeout | 30 000 ms | `playwright.config.js` |
| Playwright retries | 2 in CI, 1 locally | `playwright.config.js` |
| Playwright workers | 2 in CI, default locally | `playwright.config.js` |
| Internal link navigation in `links.spec.js` | 10 000 ms per `goto` | `tests/links.spec.js` |
| Wait for local server | 15 000 ms (`wait-on`) | `deploy.yml`, `pr-check.yml`, `nightly.yml` |
| Link crawl request timeout | 10 000 ms | `pr-check.yml`, `nightly.yml`, `health-check.yml`, `package.json` |
| Live-site crawl retries | `--retry --retry-errors-count 2`; job limit 45 minutes | `health-check.yml` |
| Simulation page load | 8 000 ms per page in the multi-page check | `tests/simulation/test_playwright_simulation.py` |

## Pass, fail and not run

[ADR-208][adr-208] clause 3: an unexpected timeout, a missing tool, a
skipped or incomplete result is never a pass. Clause 5: a required job has no
`continue-on-error` and no `|| true`. Current behaviour of each check:

| Check | Outcome mapping today | Evidence |
| --- | --- | --- |
| Playwright in `deploy.yml` | A failure stops the deploy job (`needs: test`) | `.github/workflows/deploy.yml` |
| Playwright in `pr-check.yml` | A failure fails the job | `.github/workflows/pr-check.yml` |
| html-validate in `pr-check.yml` and `npm run lint:html` | Ends in `\|\| true`, so findings never fail the step | `.github/workflows/pr-check.yml`; `package.json` |
| linkinator in `pr-check.yml` | Ends in `\|\| true` | `.github/workflows/pr-check.yml` |
| Lint and type check in `ci.yml` | Call `npm run lint` and `npm run typecheck`, which `package.json` does not define, and end in `\|\| true`, so a step that ran nothing reports success | `.github/workflows/ci.yml`; `package.json` |
| Nightly Playwright | `continue-on-error: true`; failures are reported by filing a GitHub issue | `.github/workflows/nightly.yml` |
| Nightly link check | First-party broken links are counted and reported; third-party failures are logged only | `.github/workflows/nightly.yml` |
| Nightly Lighthouse | Ends in `\|\| true` | `.github/workflows/nightly.yml` |
| Canon check | Exit 1 fails `check-canon.yml` | `.github/workflows/check-canon.yml` |
| markdownlint and lychee | Failures fail `lint-readme.yml` (`fail: true` for lychee) | `.github/workflows/lint-readme.yml` |
| Simulation test | `test_simulation_flow` asserts `True`, so it always passes | `tests/simulation/test_emulation_simulation.py` |
| Mobile simulation suite | Installs a missing Playwright package with `pip` instead of reporting not run | `tests/simulation/test_mobile_full_simulation.py` |
| Category runner | Skipped tests and empty categories report `PASS` | `tests/run_all_tests.py` (`main`) |
| Coverage gates | `.coveragerc` sets `fail_under = 100` and `codecov.yml` sets 100 % targets, but no workflow measures coverage, so the gate never runs | `.coveragerc`, `codecov.yml`; `rg -n "coverage\|codecov" .github/workflows/` finds nothing |

The nightly lane is a reporting lane, not a required check; its
`continue-on-error` is consistent with that role as long as it is never
cited as evidence.

```mermaid
flowchart TD
  RUN["Check runs"] --> R{"Result"}
  R -->|"exit 0"| PASS["pass"]
  R -->|"exit non-zero"| FAIL["fail"]
  R -->|"timeout, missing tool, skipped, empty"| NR["not run (target)"]
  FAIL -.->|"today: or-true, continue-on-error"| PASS
  NR -.->|"today: stub test, pip install, skip counted as pass"| PASS
  GATE["Coverage gate"] -.->|"today: never executed"| NR
```

Caption: dashed edges show today's mappings that ADR-208 forbids for
required checks; solid edges are the target.

## Recovery and rollback

- **Bad publish.** `deploy.yml` runs on every push to `master`, so reverting
  the commit republishes the previous content; `workflow_dispatch` re-runs it
  by hand. The `pages` concurrency group does not cancel a running deploy
  (`cancel-in-progress: false`).
- **Failed deploy tests.** The `deploy` job does not run, so the previous
  site stays live (`needs: test` in `deploy.yml`).
- **Release pointer.** `sync-release-branch.yml` moves the `release` branch
  to the commit of each pushed `vX.Y.Z` tag.
- **Build output.** `scripts/build-deploy.py` rebuilds `dist/` from scratch
  on every run; the checkout is never modified
  (`TestSourceTreeIsNeverModified`).
- **Repository merge.** [docs/merge-proposal.md](../merge-proposal.md)
  defines an undo path: archive, never delete; unarchive restores the site.
- No rollback of GitHub Pages to a previous artifact is scripted in the
  repository.

## Logging

- Workflow logs and step summaries (`$GITHUB_STEP_SUMMARY` in `nightly.yml`
  and `sync-release-branch.yml`).
- Artifacts: test results on failure (`deploy.yml`, `pr-check.yml`);
  nightly reports with 30-day retention (`nightly.yml`); the build artifact
  `embeddedos-org-web-build` (`ci.yml`).
- Persistent tracking issues for broken links and test failures, labelled
  `ci-automated` (`nightly.yml`).
- Playwright keeps screenshots on failure and traces on retry failure
  (`screenshot: 'only-on-failure'`, `trace: 'retain-on-failure'` in
  `playwright.config.js`).
- The site itself sends no logs or telemetry from `js/` (no network call in
  the four scripts; `rg -n "fetch\(|XMLHttpRequest" js/` finds nothing).

## Current state

| Statement | Evidence |
| --- | --- |
| Deploy is gated on the Chromium Playwright job | `.github/workflows/deploy.yml` |
| Several checks map a non-pass to success | `ci.yml`, `pr-check.yml`, `tests/simulation/test_emulation_simulation.py`, `tests/run_all_tests.py` |
| No typed result (pass, fail, blocked, not run) is recorded | Workflow artifacts only; no EC06 receipt |
| Coverage thresholds are configured but never measured | `.coveragerc`, `codecov.yml`, `.github/workflows/` |

## Target state (v10.2.1)

| Requirement | Source |
| --- | --- |
| Required jobs have no `\|\| true` and no `continue-on-error` | [ADR-208][adr-208] clause 5 |
| Stub, skipped, timed-out and missing-tool results are recorded as not run, never pass | [ADR-208][adr-208] clause 3; EI28 |
| Coverage targets that CI never measures are removed or measured | EI28 acceptance criteria |
| Any status the portal shows keeps the receipt's result value, including not run and blocked | EC06; EI11b |

## Gaps

| Gap | Evidence | Tracked by |
| --- | --- | --- |
| Checks in `ci.yml` and `pr-check.yml` report success when the tool did not run or found problems | `.github/workflows/ci.yml`, `.github/workflows/pr-check.yml`, `package.json` | EI18 ([.github#58][ei18]) criterion "Required jobs use no continue-on-error and no \|\| true" (its owner list does not name this repository); not in [#180][i180] |
| A stub test always passes and a suite installs missing tools instead of reporting not run | `tests/simulation/test_emulation_simulation.py`, `tests/simulation/test_mobile_full_simulation.py` | [#180][i180] |
| Coverage gates that no workflow measures, and a category runner that reports skipped or empty categories as pass; EI28 states both criteria but does not list this repository | `.coveragerc`, `codecov.yml`, `tests/run_all_tests.py`; EI28 owner list | tracked in [embeddedos-org.github.io#180](https://github.com/embeddedos-org/embeddedos-org.github.io/issues/180) |

[adr-208]: https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-208-typed-evidence-per-target-operation-and-artifact.md
[i180]: https://github.com/embeddedos-org/embeddedos-org.github.io/issues/180
[ei18]: https://github.com/embeddedos-org/.github/issues/58
