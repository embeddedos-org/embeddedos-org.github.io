# embeddedos-org.github.io: security architecture

- Status: Proposed
- Last verified against: master at 9bf97aa
- Organisation design: EoS v10.2.1 (`.github/docs/ecosystem/`)

Open security findings are tracked through private security advisories
(backlog item EI15); this document does not describe them.

Vulnerability reports follow [SECURITY.md](../../SECURITY.md), not public
issues.

## Assets

| Asset | Why it matters | Where |
| --- | --- | --- |
| Integrity of published content | Visitors read the portal as the organisation's public voice; changed text or links mislead them | All published files at the repository root |
| Publishing path | Whoever can publish controls what `embeddedos-org.github.io` serves | `.github/workflows/deploy.yml`, GitHub environment `github-pages` |
| Repository history, branches and tags | Source of every published version; `release` branch follows tags | `master`, `release` (`sync-release-branch.yml`), tags `v*` |
| Workflow tokens | Scoped per workflow by `permissions` blocks | `.github/workflows/*.yml` |
| Visitor-side data | Recent search terms stay in the visitor's own browser | `js/search.js` (`localStorage`) |

The repository holds no signing keys, no device credentials and no runtime
authority. No workflow reads a repository secret; the only token used is the
workflow's own `github.token` (`sync-release-branch.yml`).

## Trust boundaries and zones

[ADR-207][adr-207] defines zones Z0 to Z6 for runtime and engineering. The
design does not place the portal in a zone. This document's reading of the
[glossary][glossary] definitions: the repository's CI and publishing belong
to Z5 (engineering, CI, simulation and offline signing); public hosting and
visitors' browsers are outside the zone model and hold no authority over any
EoS device.

```mermaid
flowchart LR
  subgraph B1["Contributors"]
    C["Contributor or fork"]
  end
  subgraph Z5["Z5: repository and CI"]
    R["Repository (master)"]
    A["GitHub Actions jobs"]
  end
  subgraph PUB["Public hosting"]
    P["GitHub Pages: github-pages"]
  end
  subgraph VIS["Visitors"]
    V["Browser"]
  end
  C -->|"pull request, review"| R
  R -->|"workflow permissions"| A
  A -->|"Pages deploy (OIDC)"| P
  P -->|"static files"| V
  V -.->|"outbound links"| X["Other sites"]
```

Caption: current state.

| Boundary | Crossing | Control present |
| --- | --- | --- |
| Contributor to repository | Pull request | `CODEOWNERS` default rule (enforcement through branch protection not verified) |
| Repository to CI | Workflow run | Per-workflow `permissions` blocks |
| CI to hosting | Pages deploy | `deploy.yml`: `pages: write`, `id-token: write`, environment `github-pages` |
| Hosting to browser | Static files | Content-Security-Policy and related headers as `<meta>` tags in pages (for example `index.html`); `_headers` for CDN mirrors |
| Browser to other sites | Links | External-link attribute checks in `tests/security/test_security.py` |

## Identities, keys and signing

- **Human identities.** GitHub accounts; review ownership through
  `CODEOWNERS`.
- **Workflow identities.** `github.token` with the permissions each workflow
  declares; OpenID Connect tokens for the Pages deploy (`deploy.yml`) and the
  Scorecard publish (`scorecard.yml`).
- **Signing.** None. The repository signs no artifact and holds no key. This
  matches the rule that a website holds no runtime or signing authority
  ([end-to-end flow][e2e], Stage 1) and the release-signing authority of
  [ADR-205][adr-205] clause 1, which sits under `.github` release rules.

## Supply-chain controls

| Control | Evidence |
| --- | --- |
| npm dependency lockfile | `package-lock.json` |
| Dependabot for GitHub Actions, weekly | `.github/dependabot.yml` |
| Reusable organisation workflow referenced by commit | `.github/workflows/linked-issue.yml` |
| OpenSSF Scorecard with `persist-credentials: false` on checkout | `.github/workflows/scorecard.yml` |
| CodeQL for JavaScript on push, PR and weekly | `.github/workflows/codeql.yml` |
| No third-party script loaded by the published pages | `js/` holds the only scripts; `index.html` lines 112 and 1013-1015 |

## Controls present today

| Control | Path |
| --- | --- |
| Review ownership declared for every path | `CODEOWNERS` |
| Explicit token permissions in workflow files | for example `deploy.yml`, `codeql.yml`, `nightly.yml`, `scorecard.yml` |
| Static source checks of pages and scripts (not run by any workflow) | `tests/security/test_security.py` |
| Security headers for hosts that honour `_headers` | `_headers` |
| Content-Security-Policy `<meta>` tags | for example `index.html`, `stacks/index.html`, `docs/index.html` |
| Site scripts make no network requests | `js/` (`rg -n "fetch\(\|XMLHttpRequest" js/` finds nothing); [README](../../README.md) |
| Disclosure policy and engineering standard | `SECURITY.md`, `SECURITY-STANDARDS.md` |

## Controls the design requires

These are design requirements for every portal, stated generically.

| Requirement | Source |
| --- | --- |
| The portal holds no runtime or signing authority | [end-to-end flow][e2e], Stage 1 "Do not" |
| The public catalogue never shows private paths, signing policy or vulnerability evidence | [architecture.md §7][arch-7] |
| GitHub write and release actions need authorisation, review and explicit scope | [architecture.md §7][arch-7] |
| Any release artifact is signed by the independent release signer, never by the producing job | [ADR-205][adr-205] clause 1 |
| Workflow files stay in the organisation allowlist and pull-request CI/CD runs after an approving review | `.github` `governance/workflows.json`; [#176][i176] |
| Generated pages bind to a pinned embeddedos-stack commit, so the source of every published status can be checked | [ADR-203][adr-203]; [ADR-208][adr-208]; EI11b |
| Components with open private findings do not enter a profile until fixed or owner-accepted | [ADR-207][adr-207]; EI15 |

## Current state

| Statement | Evidence |
| --- | --- |
| The site is static and serves files as stored; no server code exists | `.github/workflows/deploy.yml`; repository tree |
| Publishing uses the GitHub Pages environment with OIDC | `.github/workflows/deploy.yml` |
| Security scanning runs through CodeQL and Scorecard | `.github/workflows/codeql.yml`, `.github/workflows/scorecard.yml` |

## Target state (v10.2.1)

| Requirement | Source |
| --- | --- |
| Org workflow guard and approval gate adopted in `ci.yml` | `.github` `governance/workflows.json`; [#176][i176] |
| Portal content generated from pinned composer data, with no hand-written qualification | [ADR-203][adr-203]; EI11b |
| Security findings handled only through private advisories | EI15 ([.github#56][ei15]) |

## Gaps that are not security findings

| Gap | Evidence | Tracked by |
| --- | --- | --- |
| The design places the portal in no trust zone, so the Z5 placement above is this document's reading | [ADR-207][adr-207]; [glossary][glossary] | [embeddedos-org.github.io#180](https://github.com/embeddedos-org/embeddedos-org.github.io/issues/180) (see [README.md](README.md) Gaps) |
| The organisation workflow guard and approval gate are not yet adopted | `.github/workflows/`; open PR #177 | [#176][i176] |

[adr-203]: https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-203-one-composer-one-contract-index-domain-owned-schemas.md
[adr-205]: https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-205-separate-draft-evidence-generation-signing-and-field-authority.md
[adr-207]: https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-207-runtime-domains-trust-zones-and-local-control-authority.md
[adr-208]: https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-208-typed-evidence-per-target-operation-and-artifact.md
[arch-7]: https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/architecture.md#7-developer-and-website-experience
[e2e]: https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/end-to-end-flow.md
[glossary]: https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/glossary.md
[i176]: https://github.com/embeddedos-org/embeddedos-org.github.io/issues/176
[ei15]: https://github.com/embeddedos-org/.github/issues/56
