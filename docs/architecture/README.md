# embeddedos-org.github.io: architecture document set

- Status: Proposed
- Last verified against: master at 9bf97aa
- Organisation design: EoS v10.2.1 (`.github/docs/ecosystem/`)

This directory holds the architecture of the EmbeddedOS (EoS) developer
portal that GitHub Pages serves at <https://embeddedos-org.github.io/>. It
follows the organisation [architecture template][template] in the
**standard set** variant that the [adoption map][adoption-map] assigns to this
repository: all eight files, written from this repository's own code and
scaled to its size.

Every "Current state" statement cites a path that exists at commit `9bf97aa`.
Every "Target state (v10.2.1)" statement cites the organisation ADR, contract
(EC), backlog item (EB:Bnn, EInn) or open decision (OD-n) it comes from.
Where the repository holds no evidence for a statement, the text says
"not verified".

## Role in the ecosystem

| Field | Value | Source |
| --- | --- | --- |
| Role | Public portal | [adoption map][adoption-map] |
| Family | EoS Ecosystem (recipes, reference products, docs, compatibility, discovery) | [architecture.md §1.1][arch-11] |
| Layer or plane | None assigned. The adoption map gives a role, not an L1-L10 layer or an EP0-EP6 plane (see Gaps) | [adoption map][adoption-map] |
| End-to-end stage | Stage 1, intent and discovery (portal pages generated from embeddedos-stack data) | [end-to-end flow][e2e] |
| Owns (target) | Developer catalog, stack recipes, quickstarts, evidence-derived status | [architecture.md §2][arch-2] |
| Must not own | A duplicate source of qualification | [architecture.md §2][arch-2] |

The repository contains no EoS runtime code. Its code is browser JavaScript
in `js/`, Python helper scripts in `scripts/` and tests in `tests/`
([README](../../README.md), section "Where it fits in EoS").

```mermaid
flowchart LR
  STACK["embeddedos-stack (composer)"] -.->|"target: generated pages"| PORTAL
  COMP["Component repositories"] -.->|"today: hand-copied text"| PORTAL
  PORTAL["embeddedos-org.github.io (static site)"] --> PAGES["GitHub Pages"]
  PAGES --> USER["Developers and researchers"]
  WWW["www.embeddedos.org (second portal)"] --- PORTAL
```

Caption: current state with the target generation path dashed.

## Audited maturity

**Beta**, from the Phase 1 audit of 2026-12-15 as printed in the
[adoption map][adoption-map]. This document set does not re-assess it. The
proposed evidence floor for each level is in [ADR-208][adr-208].

## Document index

| File | Content |
| --- | --- |
| [SYSTEM-OVERVIEW.md](SYSTEM-OVERVIEW.md) | Purpose, scope, context diagram, deployment target |
| [COMPONENT-DESIGN.md](COMPONENT-DESIGN.md) | Pages, scripts, tests and workflows, with their paths |
| [DATA-FLOW.md](DATA-FLOW.md) | Content sources, formats, persistence, evidence records |
| [DEPENDENCY-GRAPH.md](DEPENDENCY-GRAPH.md) | npm, Python and Actions dependencies; organisation links |
| [EXECUTION-FLOW.md](EXECUTION-FLOW.md) | Serve, build, test and deploy sequences |
| [ERROR-HANDLING.md](ERROR-HANDLING.md) | Pass, fail and not-run semantics of checks and jobs |
| [SECURITY-ARCHITECTURE.md](SECURITY-ARCHITECTURE.md) | Assets, trust boundaries, controls present and required |

## Organisation ADRs

| ADR | Relation | Ratification record in this repository | Status |
| --- | --- | --- | --- |
| [ADR-203][adr-203] | ref | `decisions/RATIFY-ADR-203.md`: not present at `9bf97aa` | Proposed |
| [ADR-204][adr-204] | ref | `decisions/RATIFY-ADR-204.md`: not present at `9bf97aa` | Proposed |
| [ADR-208][adr-208] | Consequence only (claims follow evidence; counts are not support) | None required | Proposed |
| [ADR-209][adr-209] | Consequence only (demonstrations show their evidence dimension, EI11b) | None required | Proposed |
| [ADR-210][adr-210] | Consequence only (portal check on support terms, EI16) | None required | Proposed |
| [ADR-205][adr-205], [ADR-207][adr-207] | Referenced by SECURITY-ARCHITECTURE | None required | Proposed |

## Contracts produced and consumed

| Contract | Direction | Current state | Source |
| --- | --- | --- | --- |
| EC02 Target capability record | Consumer ("portals") | Not consumed; board lists are hand-written in `index.html` | [contract index][contracts] |
| EC06 Test receipt | Consumer ("portals") | Not consumed; no receipt is read by any page or script | [contract index][contracts] |
| EC08 Stack lock / coherent release | Consumer ("portals") | Not consumed; `stacks/` pages are hand-written | [contract index][contracts] |

This repository produces no organisation contract.

## Backlog items owned

| Item | Title | Co-owners | GitHub issue |
| --- | --- | --- | --- |
| EB:B06 | OS and tool discovery registry | ebuild | [ebuild#561][b06] |
| EI11b | Reference-product pilot publishing | EoStudio, `www.embeddedos.org`, eBooks | [EoStudio#150][ei11b] |

Related items this repository does not own but whose acceptance criteria
touch it: EI16 claims and evidence cleanup ([.github#57][ei16]), EI18
evidence store and CI hygiene ([.github#58][ei18]), EI15 private security
advisories ([.github#56][ei15]), EI17 architecture doc set
([ebuild#571][ei17]) and EI01 repository and stack identity
([embeddedos-stack#66][ei01]).

## Repository-local ADRs

None. The repository has no `docs/adr/` or `decisions/` directory at
`9bf97aa`. The proposal to merge this site into `www.embeddedos.org` is a
document, not an ADR: [docs/merge-proposal.md](../merge-proposal.md).

## How to keep the set current

1. When a change alters a page group, script, test suite or workflow,
   update the matching file here in the same pull request.
2. Re-run the path check: every path in a "Current state" table must exist
   (`ls` or `rg --files`).
3. Update "Last verified against" to the new commit when the whole set has
   been re-checked.
4. Run markdownlint with the repository configuration
   (`.markdownlint.yml`) and `python3 scripts/check-product-canon.py`;
   both run on Markdown files in CI (`lint-readme.yml`, `check-canon.yml`).
5. A new gap gets a row in the file's Gaps table with its tracking issue,
   or "untracked" until an issue exists.

## Organisation design

- Package:
  <https://github.com/embeddedos-org/.github/tree/master/docs/ecosystem>
- End-to-end flow: [end-to-end-flow.md][e2e]
- Adoption issue: [embeddedos-org.github.io#178][adopt]
- Backlog issues: [EB:B06, ebuild#561][b06];
  [EI11b, EoStudio#150][ei11b]

## Gap tracking

The gaps in this set that no existing backlog item covered are tracked in
[embeddedos-org.github.io#180](https://github.com/embeddedos-org/embeddedos-org.github.io/issues/180)
(one checklist; P1 gaps have their own linked issues). Organisation-level gaps
found in the same pass became backlog items EI27 to EI35 in the [ecosystem
backlog](https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/backlog/ecosystem-backlog.yaml).

## Gaps

| Gap | Evidence | Tracked by |
| --- | --- | --- |
| No ratification records for ADR-203 and ADR-204 and no repository-local ADR log | No `decisions/` or `docs/adr/` directory at `9bf97aa`; adoption issue steps 1 and 2 | [#178][adopt] |
| The design gives the portal no runtime layer, engineering plane or trust zone, while the template asks for one | [adoption map][adoption-map] row "Public portal"; [glossary][glossary] Z0-Z6 definitions | [embeddedos-org.github.io#180](https://github.com/embeddedos-org/embeddedos-org.github.io/issues/180) |
| Duplicated organisation scaffold kept in this repository | `QUALITY.md`, `MODES.md`, `ORCHESTRATION.md` and `.ai/` carry the `eos-ai-scaffold` marker; [architecture.md §14][arch-14] keeps one canonical set in `.github` | [embeddedos-org.github.io#180](https://github.com/embeddedos-org/embeddedos-org.github.io/issues/180) |

[template]: https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/architecture-template.md
[adoption-map]: https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/adoption-map.md
[arch-11]: https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/architecture.md#11-product-families-and-responsibility
[arch-2]: https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/architecture.md#2-repository-and-artifact-ownership
[arch-14]: https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/architecture.md#14-proposed-repository-layout-not-an-instruction-to-rename-folders
[e2e]: https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/end-to-end-flow.md
[contracts]: https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/contracts/contract-index.csv
[glossary]: https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/glossary.md
[adr-203]: https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-203-one-composer-one-contract-index-domain-owned-schemas.md
[adr-204]: https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-204-two-entry-journeys-and-three-release-scopes.md
[adr-205]: https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-205-separate-draft-evidence-generation-signing-and-field-authority.md
[adr-207]: https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-207-runtime-domains-trust-zones-and-local-control-authority.md
[adr-208]: https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-208-typed-evidence-per-target-operation-and-artifact.md
[adr-209]: https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-209-envirosense-first-reference-product.md
[adr-210]: https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-210-maintenance-records-now-support-declaration-later.md
[adopt]: https://github.com/embeddedos-org/embeddedos-org.github.io/issues/178
[b06]: https://github.com/embeddedos-org/ebuild/issues/561
[ei11b]: https://github.com/embeddedos-org/EoStudio/issues/150
[ei16]: https://github.com/embeddedos-org/.github/issues/57
[ei18]: https://github.com/embeddedos-org/.github/issues/58
[ei15]: https://github.com/embeddedos-org/.github/issues/56
[ei17]: https://github.com/embeddedos-org/ebuild/issues/571
[ei01]: https://github.com/embeddedos-org/embeddedos-stack/issues/66
