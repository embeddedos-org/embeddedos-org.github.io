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
| Integrity of content loaded from elsewhere at run time | Book covers and fonts are part of what visitors see | `books.html` (component repositories), Google Fonts links in the content pages |
| Publishing path | Whoever can publish controls what `embeddedos-org.github.io` serves | `.github/workflows/deploy.yml`, GitHub environment `github-pages` |
| Repository history, branches and tags | Source of every published version; `release` branch follows tags | `master`, `release` (`sync-release-branch.yml`), tags `v*` |
| Workflow tokens | Scoped per workflow by `permissions` blocks | `.github/workflows/*.yml` |
| Visitor-side data | Recent search terms stay in the visitor's own browser | `js/search.js` (`localStorage`) |

The repository holds no signing keys, no device credentials and no runtime
authority. No workflow reads a repository secret
(`rg -n "secrets\." .github/workflows/` finds none); the only token used
explicitly is the workflow's own `github.token`
(`sync-release-branch.yml`).

## Trust boundaries and zones

[ADR-207][adr-207] defines zones Z0 to Z6 for runtime and engineering, and
diagrams [04][d04] and [06][d06] place hardware authorisation and the
gateway and device runtime in them. The design does not place the portal in
a zone; EI30 asks for that placement. This document's reading of the
[glossary][glossary] definitions:

| Zone | Applies to this repository | Reading |
| --- | --- | --- |
| Z0 device controller and protection | No | No device code |
| Z1 identity, policy, keys and audit | No | No keys, policy engine or audit log |
| Z2 local services | No | No gateway service |
| Z3 model workers, apps, agents and parsers | No | `js/ebot-chat.js` runs a fixed keyword list in the browser and calls no model |
| Z4 maintenance updater and factory provisioning | No | No update or provisioning path |
| Z5 engineering, CI, simulation and offline signing | Yes (reading) | Repository, pull requests and GitHub Actions jobs |
| Z6 site, fleet and cloud administration | No | GitHub Pages hosting is public static hosting, not fleet administration |

Public hosting and visitors' browsers are outside the zone model and hold no
authority over any EoS device.

```mermaid
flowchart LR
  subgraph B1["Contributors"]
    C["Contributor or fork"]
  end
  subgraph Z5["Z5 (reading): repository and CI"]
    R["Repository (master)"]
    A["GitHub Actions jobs"]
  end
  subgraph PUB["Public hosting"]
    P["GitHub Pages: github-pages"]
  end
  subgraph EXT["Other public sources"]
    RAW["raw.githubusercontent.com (component master branches)"]
    GF["Google Fonts"]
  end
  subgraph VIS["Visitors"]
    V["Browser"]
  end
  C -->|"pull request, review"| R
  R -->|"workflow permissions"| A
  A -->|"Pages deploy (OIDC)"| P
  P -->|"static files"| V
  RAW -->|"cover images"| V
  GF -->|"stylesheet, fonts"| V
  V -.->|"outbound links"| X["Other sites"]
```

Caption: current state.

| Boundary | Crossing | Control present |
| --- | --- | --- |
| Contributor to repository | Pull request | `CODEOWNERS` default rule; linked-issue policy (`linked-issue.yml`); enforcement through branch protection not verified |
| Repository to CI | Workflow run | Per-workflow `permissions` blocks (for example `deploy.yml`, `nightly.yml`, `pr-check.yml`) |
| CI to hosting | Pages deploy | `deploy.yml`: `pages: write`, `id-token: write`, environment `github-pages` |
| Hosting to browser | Static files | Content-Security-Policy and related headers as `<meta>` tags in pages (for example `index.html`); `_headers` for CDN mirrors |
| Browser to other sites | Links | External-link attribute checks in `tests/security/test_security.py` (not run by any workflow) |

## Forbidden flows the repository must deny

The [flow matrix][flows] marks flows F28 to F34 as forbidden. Required
controls for this repository, stated generically:

| Flow | Forbidden crossing | Applies | Required control | Present today |
| --- | --- | --- | --- | --- |
| flow F28 | Z3 any to Z0 output or driver | No | The portal never offers a path to device outputs | No device path exists |
| flow F29 | Z3 any to Z1 key export or audit delete | No | The portal holds no keys or audit records | None held |
| flow F30 | Z2 ordinary or Z3 any to Z4 activation or slot write | No | The portal never hosts update activation | No update path exists |
| flow F31 | Z5 coding agent or CI identity to production signing key | Yes | No workflow or agent of this repository reads or holds a production signing key; any signing happens in the independent signer ([ADR-205][adr-205]) | No secret reference and no key in the repository; no negative test |
| flow F32 | Z6 cloud or fleet to Z0 actuator | Yes, through the Stage 1 rule | A website holds no runtime or signing authority ([end-to-end flow][e2e], Stage 1 "Do not") | Static site; `js/` makes no network request |
| flow F33 | Z3 model worker to arbitrary network or device node | No | Not applicable: no model worker; eBot is a fixed list | Not applicable |
| flow F34 | MQTT any topic to Z0 raw actuation | No | Not applicable: no MQTT client | Not applicable |

## Identities, keys and signing

- **Human identities.** GitHub accounts; review ownership through
  `CODEOWNERS`.
- **Workflow identities.** `github.token` with the permissions each workflow
  declares; OpenID Connect tokens for the Pages deploy (`deploy.yml`) and the
  Scorecard publish (`scorecard.yml`).
- **Signing.** None. The repository signs no artifact and holds no key. This
  matches the rule that a website holds no runtime or signing authority
  ([end-to-end flow][e2e], Stage 1) and the release-signing authority of
  [ADR-205][adr-205] clause 1, which sits outside the producing job. Whether
  the portal's GitHub releases fall under any release scope is undecided
  (see [EXECUTION-FLOW.md](EXECUTION-FLOW.md#gaps)).

## Supply-chain controls

| Control | Evidence |
| --- | --- |
| npm dependency lockfile | `package-lock.json` |
| Dependabot for GitHub Actions, weekly | `.github/dependabot.yml` |
| Reusable organisation workflow referenced by full commit SHA | `.github/workflows/linked-issue.yml` |
| OpenSSF Scorecard with `persist-credentials: false` on checkout | `.github/workflows/scorecard.yml` |
| CodeQL for JavaScript on push, PR and weekly | `.github/workflows/codeql.yml` |
| No active third-party script on any page | `js/` holds the only scripts; the analytics block in `index.html` lines 52-61 is commented out |

## Controls present today

| Control | Path |
| --- | --- |
| Review ownership declared for every path | `CODEOWNERS` |
| Linked-issue policy for pull requests | `.github/workflows/linked-issue.yml` |
| Explicit token permissions in workflow files | for example `deploy.yml`, `codeql.yml`, `nightly.yml`, `scorecard.yml` |
| Static source checks of pages and scripts (not run by any workflow) | `tests/security/test_security.py` |
| Security headers for hosts that honour `_headers` | `_headers` |
| Content-Security-Policy `<meta>` tags | for example `index.html`, `stacks/index.html`, `docs/index.html` |
| Site scripts make no network requests | `js/` (`rg -n "fetch\(\|XMLHttpRequest" js/` finds nothing); [README](../../README.md) |
| Build script cannot modify the checkout | `scripts/build-deploy.py`; `tests/unit/test_build_deploy.py` |
| Disclosure policy and engineering standard | `SECURITY.md`, `SECURITY-STANDARDS.md` |

## Controls the design requires

These are design requirements for every portal, stated generically.

| Requirement | Source |
| --- | --- |
| The portal holds no runtime or signing authority | [end-to-end flow][e2e], Stage 1 "Do not"; flows F31 and F32 |
| The public catalogue never shows private paths, signing policy or vulnerability evidence | [architecture.md §7][arch-7] |
| GitHub write and release actions need authorisation, review and explicit scope | [architecture.md §7][arch-7] |
| Any release artifact is signed by the independent release signer, never by the producing job | [ADR-205][adr-205] clause 1; flow F24 |
| Workflow files stay in the organisation allowlist and pull-request CI/CD runs after an approving review | `.github` `governance/workflows.json`; [#176][i176] |
| Generated pages bind to a pinned embeddedos-stack commit, so the source of every published status can be checked | [ADR-203][adr-203]; [ADR-208][adr-208]; EI11b |
| The portal has a recorded zone or an explicit "outside every profile" statement | EI30 |

## Current state

| Statement | Evidence |
| --- | --- |
| The site is static and serves files as stored; no server code exists | `.github/workflows/deploy.yml`; repository tree |
| Publishing uses the GitHub Pages environment with OIDC | `.github/workflows/deploy.yml` |
| Security scanning runs through CodeQL and Scorecard | `.github/workflows/codeql.yml`, `.github/workflows/scorecard.yml` |
| Some displayed content is loaded at run time from other public hosts | `books.html`; Google Fonts links |

## Target state (v10.2.1)

| Requirement | Source |
| --- | --- |
| Org workflow guard and approval gate adopted in `ci.yml` | `.github` `governance/workflows.json`; [#176][i176] |
| Portal content generated from pinned composer data, with no hand-written qualification | [ADR-203][adr-203]; EI11b |
| Zone placement recorded by the design | EI30 |

## Gaps that are not security findings

| Gap | Evidence | Tracked by |
| --- | --- | --- |
| The design places the portal in no trust zone, so the Z5 placement above is this document's reading | [ADR-207][adr-207]; [glossary][glossary] | EI30 ([.github#62][ei30]); [#180][i180] |
| The organisation workflow guard and approval gate are not yet adopted | `.github/workflows/`; open PR #177 | [#176][i176] |
| No flow-matrix row defines the authority and negative acceptance for data a portal consumes and publishes | [flow matrix][flows] | tracked in [embeddedos-org.github.io#180](https://github.com/embeddedos-org/embeddedos-org.github.io/issues/180) (see [DATA-FLOW.md](DATA-FLOW.md#flow-matrix-rows)) |

[adr-203]: https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-203-one-composer-one-contract-index-domain-owned-schemas.md
[adr-205]: https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-205-separate-draft-evidence-generation-signing-and-field-authority.md
[adr-207]: https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-207-runtime-domains-trust-zones-and-local-control-authority.md
[adr-208]: https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-208-typed-evidence-per-target-operation-and-artifact.md
[arch-7]: https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/architecture.md#7-developer-and-website-experience
[e2e]: https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/end-to-end-flow.md
[glossary]: https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/glossary.md
[flows]: https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/baseline/flow-matrix.csv
[d04]: https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/diagrams/04-hardware-authorization.mmd
[d06]: https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/diagrams/06-runtime.mmd
[i176]: https://github.com/embeddedos-org/embeddedos-org.github.io/issues/176
[i180]: https://github.com/embeddedos-org/embeddedos-org.github.io/issues/180
[ei30]: https://github.com/embeddedos-org/.github/issues/62
