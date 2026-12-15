# embeddedos-org.github.io: error handling

- Status: Proposed
- Last verified against: master at 9bf97aa
- Organisation design: EoS v10.2.1 (`.github/docs/ecosystem/`)

## Error model and codes

The site is static, so its run-time error model is small.

| Situation | Behaviour | Evidence |
| --- | --- | --- |
| Request for a missing path | GitHub Pages serves `404.html` with status 404; its assets and links resolve from the site root | `404.html`; `tests/not-found.spec.js` |
| Browser storage unavailable | Search falls back to an empty recent list and skips saving | `js/search.js` lines 144-154 |
| Site chrome injection failure | Caught; the page keeps the navbar and footer HTML it already contains | `js/site-chrome.js` lines 220-222 |
| Canon violation | `scripts/check-product-canon.py` prints each violation and exits 1; exit 0 means none | `scripts/check-product-canon.py` |
| Build | `scripts/build-deploy.py` deletes and rewrites only `dist/`; a unit test checks that the checkout stays byte-identical | `scripts/build-deploy.py` (`stage_tree`); `tests/unit/test_build_deploy.py` |

## Timeouts and retries

| Setting | Value | Evidence |
| --- | --- | --- |
| Playwright test timeout | 30 000 ms | `playwright.config.js` |
| Playwright retries | 2 in CI, 1 locally | `playwright.config.js` |
| Wait for local server | 15 000 ms (`wait-on`) | `deploy.yml`, `pr-check.yml`, `nightly.yml` |
| Link crawl request timeout | 10 000 ms | `pr-check.yml`, `nightly.yml`, `health-check.yml`, `package.json` |
| Live-site crawl retries | `--retry --retry-errors-count 2`; job limit 45 minutes | `health-check.yml` |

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

The nightly lane is a reporting lane, not a required check; its
`continue-on-error` is consistent with that role as long as it is never
cited as evidence.

```mermaid
flowchart TD
  RUN["Check runs"] --> R{"Result"}
  R -->|"exit 0"| PASS["pass"]
  R -->|"exit non-zero"| FAIL["fail"]
  R -->|"timeout or missing tool"| NR["not run (target)"]
  FAIL -.->|"today: or-true, continue-on-error"| PASS
  NR -.->|"today: stub test, pip install"| PASS
```

Caption: dashed edges show today's mappings that ADR-208 forbids for
required checks; solid edges are the target.

## Recovery and rollback

- **Bad publish.** `deploy.yml` runs on every push to `master`, so reverting
  the commit republishes the previous content; `workflow_dispatch` re-runs it
  by hand. The `pages` concurrency group does not cancel a running deploy
  (`cancel-in-progress: false`).
- **Release pointer.** `sync-release-branch.yml` moves the `release` branch
  to the commit of each pushed `vX.Y.Z` tag.
- **Repository merge.** [docs/merge-proposal.md](../merge-proposal.md)
  defines an undo path: archive, never delete; unarchive restores the site.
- No rollback of GitHub Pages to a previous artifact is scripted in the
  repository.

## Logging

- Workflow logs and step summaries (`$GITHUB_STEP_SUMMARY` in `nightly.yml`
  and `sync-release-branch.yml`).
- Artifacts: test results on failure (`deploy.yml`, `pr-check.yml`);
  nightly reports with 30-day retention (`nightly.yml`).
- Persistent tracking issues for broken links and test failures, labelled
  `ci-automated` (`nightly.yml`).
- The site itself sends no logs or telemetry from `js/` (no network call in
  the four scripts; `rg -n "fetch\(|XMLHttpRequest" js/` finds nothing).

## Current state

| Statement | Evidence |
| --- | --- |
| Deploy is gated on the Chromium Playwright job | `.github/workflows/deploy.yml` |
| Several checks map a non-pass to success | `ci.yml`, `pr-check.yml`, `tests/simulation/test_emulation_simulation.py` |
| No typed result (pass, fail, blocked, not run) is recorded | Workflow artifacts only; no EC06 receipt |

## Target state (v10.2.1)

| Requirement | Source |
| --- | --- |
| Required jobs have no `\|\| true` and no `continue-on-error` | [ADR-208][adr-208] clause 5 |
| Stub, skipped, timed-out and missing-tool results are recorded as not run, never pass | [ADR-208][adr-208] clause 3 |
| Any status the portal shows keeps the receipt's result value, including not run and blocked | EC06; EI11b |

## Gaps

| Gap | Evidence | Tracked by |
| --- | --- | --- |
| Checks in `ci.yml` and `pr-check.yml` report success when the tool did not run or found problems | `.github/workflows/ci.yml`, `.github/workflows/pr-check.yml`, `package.json` | [embeddedos-org.github.io#180](https://github.com/embeddedos-org/embeddedos-org.github.io/issues/180) |
| A stub test always passes and a suite installs missing tools instead of reporting not run | `tests/simulation/test_emulation_simulation.py`, `tests/simulation/test_mobile_full_simulation.py` | [embeddedos-org.github.io#180](https://github.com/embeddedos-org/embeddedos-org.github.io/issues/180) |

[adr-208]: https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-208-typed-evidence-per-target-operation-and-artifact.md
