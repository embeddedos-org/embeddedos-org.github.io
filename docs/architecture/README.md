# embeddedos-org.github.io: architecture document set

- Status: Proposed
- Last verified against: master at 9bf97aa
- Organisation design: EoS v10.2.1 (`.github/docs/ecosystem/`)

This directory holds the architecture of the EmbeddedOS (EoS) developer
portal that GitHub Pages serves at <https://embeddedos-org.github.io/>. It
follows the organisation [architecture template][template] in the
**standard set** variant that the [adoption map][adoption-map] assigns to this
repository: all eight files, written from this repository's own code and
scaled to its size (25 subsystems, see the coverage table).

Every "Current state" statement cites a path that exists at commit `9bf97aa`.
Every "Target state (v10.2.1)" statement cites the organisation ADR, contract
(EC), backlog item (EB:Bnn, EInn) or open decision (OD-n) it comes from.
Where the repository holds no evidence for a statement, the text says
"not verified". Statements about GitHub state (releases, workflow runs,
issues) were read with `gh` on 2026-12-15 and 2026-12-16 and say so.

## Role in the ecosystem

| Field | Value | Source |
| --- | --- | --- |
| Role | Public portal | [adoption map][adoption-map] |
| Family | EoS Ecosystem (recipes, reference products, docs, compatibility, discovery) | [architecture.md §1.1][arch-11] |
| Layer or plane | None assigned. The adoption map gives a role, not an L1-L10 layer or an EP0-EP6 plane | [adoption map][adoption-map]; EI30 |
| End-to-end stage | Stage 1, intent and discovery (portal pages generated from embeddedos-stack data) | [end-to-end flow][e2e] |
| Owns (target) | Developer catalog, stack recipes, quickstarts, evidence-derived status | [architecture.md §2][arch-2] |
| Must not own | A duplicate source of qualification | [architecture.md §2][arch-2] |
| Open decision on its future | Stay a separate generated portal or merge into `www.embeddedos.org` | OD-12; [#179][i179] |

The repository contains no EoS runtime code. Its code is browser JavaScript
in `js/`, Python helper scripts in `scripts/` and tests in `tests/`
([README](../../README.md), section "Where it fits in EoS").

```mermaid
flowchart LR
  STACK["embeddedos-stack (composer)"] -.->|"target: generated pages"| PORTAL
  COMP["Component repositories"] -.->|"today: hand-copied text"| PORTAL
  COMP -->|"today: book covers at run time"| PORTAL
  PORTAL["embeddedos-org.github.io (static site)"] --> PAGES["GitHub Pages"]
  PAGES --> USER["Developers and researchers"]
  WWW["www.embeddedos.org (second portal)"] ---|"OD-12"| PORTAL
```

Caption: current state with the target generation path dashed.

## Audited maturity

**Beta**, from the Phase 1 audit of 2026-12-15 as printed in the
[adoption map][adoption-map]. This document set does not re-assess it. The
proposed evidence floor for each level is in [ADR-208][adr-208].

## Document index

| File | Content |
| --- | --- |
| [SYSTEM-OVERVIEW.md](SYSTEM-OVERVIEW.md) | Purpose, scope, context diagram, deployment and release targets |
| [COMPONENT-DESIGN.md](COMPONENT-DESIGN.md) | The 25 subsystems with paths, interfaces, internals, dependencies and tests |
| [DATA-FLOW.md](DATA-FLOW.md) | Content sources, formats, persistence, flow-matrix rows, evidence records |
| [DEPENDENCY-GRAPH.md](DEPENDENCY-GRAPH.md) | npm, Python, Actions and run-time dependencies with pins; organisation links |
| [EXECUTION-FLOW.md](EXECUTION-FLOW.md) | Entry points, workflows, place in diagrams 05, 07 and 08 |
| [ERROR-HANDLING.md](ERROR-HANDLING.md) | Pass, fail and not-run semantics of checks, scripts and jobs |
| [SECURITY-ARCHITECTURE.md](SECURITY-ARCHITECTURE.md) | Assets, zones, forbidden flows, controls present and required |

### Subsystem coverage

| # | Subsystem | Path | Where described | Status |
| --- | --- | --- | --- | --- |
| 1 | Top-level pages | `*.html` at the root | [COMPONENT-DESIGN §1](COMPONENT-DESIGN.md#1-top-level-pages); [DATA-FLOW](DATA-FLOW.md) | Described |
| 2 | Stack pages | `stacks/` | [COMPONENT-DESIGN §2](COMPONENT-DESIGN.md#2-stack-pages); [DATA-FLOW](DATA-FLOW.md) | Described |
| 3 | Component reference pages | `docs/*.html` | [COMPONENT-DESIGN §3](COMPONENT-DESIGN.md#3-component-reference-pages) | Described |
| 4 | eApps catalogue | `eApps/` | [COMPONENT-DESIGN §4](COMPONENT-DESIGN.md#4-eapps-catalogue) | Described |
| 5 | Downloads page | `downloads/` | [COMPONENT-DESIGN §5](COMPONENT-DESIGN.md#5-downloads-page) | Described; gap |
| 6 | Site chrome | `js/site-chrome.js` | [COMPONENT-DESIGN §6](COMPONENT-DESIGN.md#6-site-chrome); [ERROR-HANDLING](ERROR-HANDLING.md) | Described |
| 7 | Search | `js/search.js` and inline copies | [COMPONENT-DESIGN §7](COMPONENT-DESIGN.md#7-search); [DATA-FLOW](DATA-FLOW.md) | Described |
| 8 | eBot helper | `js/ebot-chat.js` | [COMPONENT-DESIGN §8](COMPONENT-DESIGN.md#8-ebot-helper) | Described |
| 9 | Animations | `js/animations.js` | [COMPONENT-DESIGN §9](COMPONENT-DESIGN.md#9-animations) | Described |
| 10 | Styles | `style.css` | [COMPONENT-DESIGN §10](COMPONENT-DESIGN.md#10-styles) | Described |
| 11 | Discovery and hosting metadata | `sitemap.xml`, `robots.txt`, `_headers`, `favicon.svg`, `og-image.png` | [COMPONENT-DESIGN §11](COMPONENT-DESIGN.md#11-discovery-and-hosting-metadata) | Described |
| 12 | Markdown document collection | `docs/*.md`, `docs/wiki/`, `docs/book/` | [COMPONENT-DESIGN §12](COMPONENT-DESIGN.md#12-markdown-document-collection); reconciliation below | Described |
| 13 | Media | `docs/screenshots/`, `docs/videos/` | [COMPONENT-DESIGN §13](COMPONENT-DESIGN.md#13-media); [DATA-FLOW](DATA-FLOW.md) | Described |
| 14 | Build-chain manifest | `docs/manifest.json` | [COMPONENT-DESIGN §14](COMPONENT-DESIGN.md#14-build-chain-manifest); [DATA-FLOW](DATA-FLOW.md) | Described; conflict |
| 15 | Minified build | `scripts/build-deploy.py` | [COMPONENT-DESIGN §15](COMPONENT-DESIGN.md#15-minified-build); [EXECUTION-FLOW](EXECUTION-FLOW.md) | Described |
| 16 | Canon check | `scripts/check-product-canon.py` | [COMPONENT-DESIGN §16](COMPONENT-DESIGN.md#16-canon-check); [ERROR-HANDLING](ERROR-HANDLING.md) | Described |
| 17 | Image generators | `scripts/generate-*.py` | [COMPONENT-DESIGN §17](COMPONENT-DESIGN.md#17-image-generators); [DATA-FLOW](DATA-FLOW.md) | Described; no home in the design |
| 18 | Browser tests | `tests/*.spec.js`, `playwright.config.js` | [COMPONENT-DESIGN §18](COMPONENT-DESIGN.md#18-browser-tests); [ERROR-HANDLING](ERROR-HANDLING.md) | Described |
| 19 | Python test suites | `tests/<suite>/`, `run_all_tests.py`, `.coveragerc`, `codecov.yml` | [COMPONENT-DESIGN §19](COMPONENT-DESIGN.md#19-python-test-suites); [ERROR-HANDLING](ERROR-HANDLING.md) | Described |
| 20 | Workflows | `.github/workflows/` | [COMPONENT-DESIGN §20](COMPONENT-DESIGN.md#20-workflows); [EXECUTION-FLOW](EXECUTION-FLOW.md) | Described |
| 21 | GitHub intake configuration | `.github/ISSUE_TEMPLATE/`, `.github/PULL_REQUEST_TEMPLATE.md`, `.github/dependabot.yml`, `CODEOWNERS` | [COMPONENT-DESIGN §21](COMPONENT-DESIGN.md#21-github-intake-configuration) | Described |
| 22 | Community and release documents | `README.md`, `CHANGELOG.md`, `CITATION.cff` and others | [COMPONENT-DESIGN §22](COMPONENT-DESIGN.md#22-community-and-release-documents); [SYSTEM-OVERVIEW](SYSTEM-OVERVIEW.md) | Described |
| 23 | Agent scaffold | `.ai/`, `AGENTS.md` and ten root standards files | [COMPONENT-DESIGN §23](COMPONENT-DESIGN.md#23-agent-scaffold) | Described; duplicated per [#180][i180] |
| 24 | Tooling configuration | `package.json`, `package-lock.json`, `lychee.toml`, `.markdownlint.yml`, `.gitignore` | [COMPONENT-DESIGN §24](COMPONENT-DESIGN.md#24-tooling-configuration); [DEPENDENCY-GRAPH](DEPENDENCY-GRAPH.md) | Described |
| 25 | Architecture set | `docs/architecture/` | This file | Described |

## Design-flow traceability

The table traces this repository to the v10.2.1 design flow material:
[component catalog][catalog] clusters, [capability register][register]
entries, [flow matrix][flows] rows, the ecosystem diagrams
([diagrams/][diagrams] and [baseline/diagrams/][bdiagrams]), the
[end-to-end flow][e2e] stages and the [contract index][contracts]. "Flow
Fnn" means a flow-matrix row; a bare "F12" is a register entry. Status is
"implemented", "partial", "not implemented" or "not applicable".

| Design element | Kind | This repository's role or node | Status | Evidence or reason |
| --- | --- | --- | --- | --- |
| Specifications/composer | Catalog cluster | Consumer of "contracts/locks to exact profile/release ledger" | Not implemented | `stacks/index.html`, `stacks/eai-edge.html` are typed by hand; EI11b |
| Simulation/HIL | Catalog cluster | Consumer of "scope-labeled evidence" | Not implemented | No page or script reads a receipt (`rg -n receipt` in `js/`, `scripts/` finds none); EI11b |
| Board, memory, storage | Catalog cluster | Consumer of the "capability profile" for board lists | Not implemented | `index.html` line 885, `hardware-lab.html` typed by hand; EB:B06; EI29 |
| Support/retirement | Catalog cluster | Display of a "scoped support term" | Not implemented | No support-term check in `.github/workflows/`; [ADR-210][adr-210] |
| Build/SDK/CI | Catalog cluster | Consumer of the `.github` shared workflows | Partial | `.github/workflows/linked-issue.yml` pins the reusable policy; nine files outside the allowlist ([#176][i176]) |
| The other 25 catalog clusters | Catalog cluster | None | Not applicable | Runtime, hardware, AI, fleet and domain clusters; this repository has no runtime code |
| A cluster for portals or developer documentation | Catalog cluster | None exists | Not implemented (design) | The catalog names no portal or documentation cluster; nearest home is register F12 (gap) |
| F12 eDocs | Register (owner "eBooks/developer portal + component docs") | Versioned API and developer documentation | Partial | `docs/*.html` exist but are hand-written with typed versions (`docs/eai.html` title "v0.1.0"); no maturity derived from evidence |
| S2-29 eDocs | Register (via F12) | API documentation generation and hosting | Partial | Hosting through `.github/workflows/deploy.yml`; no generation step in `scripts/` |
| S2-28 eSDK | Register (via F09, F12) | Documentation side of SDK distribution | Not implemented | `getting-started.html` lines 70 and 86 give install commands without a version pin |
| V1032 Public claims and repository maturity truth | Register (owner ".github/public portals") | Claims follow pinned evidence | Partial | `index.html` "Standards We Target" says no certification is claimed; `scripts/check-product-canon.py` checks names and counts, not evidence; claims remain (`js/ebot-chat.js` lines 23-24); EI16 |
| K10 eSupport | Register | Support portal | Not applicable | Owned by the deferred fleet support UI at G9 |
| flow F24 (Z5 CI to Z5 independent signer) | Flow matrix | Release intake from CI | Not implemented | `.github/workflows/ci.yml` job `release` creates GitHub releases directly; the design gives the portal no release scope (gap) |
| flow F25 (Z5 independent signer to Z6 artifact service) | Flow matrix | Signed publication | Not applicable | No signed artifact is produced; see the release-scope gap |
| flow F31 (Z5 coding agent or CI identity to production signing key) | Flow matrix, forbidden | Must deny | Partial | No workflow reads a repository secret and no key is held (`rg -n "secrets\." .github/workflows/` finds none); no negative test exists |
| flow F32 (Z6 cloud or fleet to Z0 actuator) | Flow matrix, forbidden | Must deny | Not applicable | No runtime path: `js/` makes no network request; Stage 1 "Do not let a website hold any runtime or signing authority" |
| flows F28, F29, F30, F33, F34 | Flow matrix, forbidden | None | Not applicable | No Z0-Z4 component, key store, audit log, model worker or MQTT client in the repository |
| flows F01-F23, F26, F27 | Flow matrix | None | Not applicable | Device, gateway, update and fleet flows |
| A flow-matrix row for portal consumption and publication | Flow matrix | None exists | Not implemented (design) | No row covers EC08, EC06 or EC02 data reaching a portal, or public publication (gap) |
| `diagrams/00-end-to-end-flow.mmd` | Diagram | Node S1 "1 Intent and discovery" | Partial | Landing and getting-started pages exist; Journey A and B are not offered (`getting-started.html`) |
| `diagrams/01-ecosystem.mmd` | Diagram | Node CAT "Developer portals: scoped compatibility and releases" | Not implemented | No release scope or compatibility record on any page; `downloads/index.html` is empty |
| `diagrams/02-ownership-and-dependencies.mmd` | Diagram | Node PORTAL "eApps, docs and portals: verified catalog" | Not implemented | `docs/*.html`, `eApps/index.html` are hand-written |
| `diagrams/03-adoption-journeys.mmd` | Diagram | Node ENTRY "No account required" | Partial | No page needs an account (no `<form>` in any HTML file); the two journeys are not presented |
| `diagrams/05-build-dag.mmd` | Diagram | Downstream of node LOCK "Published release + exact compatibility record" | Not implemented | See [EXECUTION-FLOW.md](EXECUTION-FLOW.md#place-in-the-build-dag-diagram-05) |
| `diagrams/07-update-feedback.mmd` | Diagram | Node ISSUE "Triage + issue + org ADR + change-impact analysis" | Partial | `nightly.yml` files `ci-automated` issues; see [EXECUTION-FLOW.md](EXECUTION-FLOW.md#place-in-the-update-and-feedback-loop-diagram-07) |
| `diagrams/08-qualification-lanes.mmd` | Diagram | Nodes E0 "G0 ... claims EI16" and G6 "reference product pilot" | Partial (E0); not implemented (G6) | Canon check runs in CI; EI11b publishing at G6 does not exist |
| `diagrams/04`, `06`, `09` | Diagram | None | Not applicable | Hardware authorisation, runtime and storage diagrams |
| `baseline/diagrams/07-engineering.mmd` | Diagram | Node P "Publish and verify" | Partial | `deploy.yml` publishes after Playwright; `health-check.yml` crawls the live site weekly |
| `baseline/diagrams/08-gates.mmd` | Diagram | Node G0 "Truth G0" | Partial | Same evidence as V1032 |
| `baseline/diagrams/01` to `06` | Diagram | None | Not applicable | Runtime, hardware, storage, update and authority diagrams |
| Stage 1 Intent and discovery | Stage | Owning repository (portal) | Partial | Pages exist; the stage's CI lane (pages generated from embeddedos-stack data) does not |
| Stage 6 Composition | Stage | Consumer of locks and profiles | Not implemented | `stacks/` typed by hand |
| Stage 7 Release | Stage | Consumer of release records and scope labels | Not implemented | No scope label on any page; [ADR-204][adr-204] |
| Stage 12 Feedback and change | Stage | Issue intake | Partial | `nightly.yml` issue filing; `linked-issue.yml` |
| Stages 2-5 and 8-11 | Stage | None | Not applicable | Planning, hardware, build, verification and runtime stages |
| EC02 Target capability record | Contract (consumer "portals") | Board and target lists | Not implemented | `index.html` line 885 |
| EC06 Test receipt | Contract (consumer "portals") | Status pages | Not implemented | No receipt read anywhere |
| EC08 Stack lock / coherent release | Contract (consumer "portals") | Stack pages | Not implemented | `stacks/eai-edge.html` pins typed by hand |
| EC07 Component release | Contract | Not a listed producer | Not applicable (per index) | The repository still creates GitHub releases (`ci.yml` job `release`); see the release-scope gap |
| EC13 Web/local/worker bridge | Contract | None | Not applicable | Consumer is the proposed `www.embeddedos.org` Web Lab |
| EC01, EC03-EC05, EC09-EC12, EC14-EC19 | Contract | None | Not applicable | Runtime, hardware and build contracts |

## Organisation ADRs

| ADR | Relation | Ratification record in this repository | Status |
| --- | --- | --- | --- |
| [ADR-203][adr-203] | ref | `decisions/RATIFY-ADR-203.md`: not present at `9bf97aa` | Proposed |
| [ADR-204][adr-204] | ref | `decisions/RATIFY-ADR-204.md`: not present at `9bf97aa` | Proposed |
| [ADR-208][adr-208] | Consequence only (claims follow evidence; counts are not support) | None required | Proposed |
| [ADR-209][adr-209] | Consequence only (demonstrations show their evidence dimension, EI11b) | None required | Proposed |
| [ADR-210][adr-210] | Consequence only (portal check on support terms, EI16) | None required | Proposed |
| [ADR-201][adr-201], [ADR-205][adr-205], [ADR-207][adr-207] | Referenced by COMPONENT-DESIGN and SECURITY-ARCHITECTURE | None required | Proposed |

## Contracts produced and consumed

| Contract | Direction | Current state | Source |
| --- | --- | --- | --- |
| EC02 Target capability record | Consumer ("portals") | Not consumed; board lists are hand-written in `index.html` | [contract index][contracts] |
| EC06 Test receipt | Consumer ("portals") | Not consumed; no receipt is read by any page or script | [contract index][contracts] |
| EC08 Stack lock / coherent release | Consumer ("portals") | Not consumed; `stacks/` pages are hand-written | [contract index][contracts] |

This repository produces no organisation contract. Two artefacts look like
contracts but are not in the index: the GitHub releases made by `ci.yml`
(an EC07-like release) and `docs/manifest.json` (a build-chain manifest with
its own `$schema`). Both are recorded as gaps.

## Backlog items owned

| Item | Title | Co-owners | GitHub issue |
| --- | --- | --- | --- |
| EB:B06 | OS and tool discovery registry | ebuild | [ebuild#561][b06] |
| EI11b | Reference-product pilot publishing | EoStudio, `www.embeddedos.org`, eBooks | [EoStudio#150][ei11b] |
| EI30 | Trust-zone and plane placement for unplaced components | Many (see backlog) | [.github#62][ei30] |
| EI35 | Licence and version metadata consistency | Many (see backlog) | [eOffice#142][ei35] |

Related items this repository does not own but whose acceptance criteria
touch it: EI16 claims and evidence cleanup ([.github#57][ei16]), EI18
evidence store and CI hygiene ([.github#58][ei18]), EI15 private security
advisories ([.github#56][ei15]), EI17 architecture doc set
([ebuild#571][ei17]), EI01 repository and stack identity
([embeddedos-stack#66][ei01]), EI29 contract index coverage
([embeddedos-stack#71][ei29]) and EI28 typed results
([.github#61][ei28]).

## Repository-local ADRs and design documents

The repository has no `decisions/` or `docs/adr/` directory and no local ADR
at `9bf97aa`. These in-repository documents describe design or architecture
and are reconciled with this set:

| Document | What it says | Relation to this set | Note |
| --- | --- | --- | --- |
| [docs/merge-proposal.md](../merge-proposal.md) | Port four unique page sets to `www.embeddedos.org`, then archive this repository (status PROPOSAL) | Conflict | The design keeps two portals ([architecture.md §7][arch-7]); OD-12, [#179][i179] |
| `flow.html` | Runtime stack eApps, eAI, eNI over eIPC, EoS and eBoot; "4 quality gates" G1-G3 in CI; 52 hardware targets | Conflict | Uses gate labels that the glossary assigns to G0-G9 with other meanings; shows no zones ([ADR-207][adr-207]); new gap |
| `index.html` "System Architecture" (line 667) | Layer stack of 13 repositories | Conflict | Layers and planes are L1-L10 and EP0-EP6 ([ADR-201][adr-201]); inventory is OD-1; new gap |
| `docs/manifest.json` | Nine-stage `buildChain` with its own `$schema` | Conflict | One composer and one contract index ([ADR-203][adr-203]); stages differ from the 12 end-to-end stages; new gap; licence in [#180][i180] |
| [docs/embeddedos-ecosystem-guide.md](../embeddedos-ecosystem-guide.md) | Long-form guide; chapter 20 describes this repository as a Jekyll or Hugo site with `docs/<component>/` directories | Superseded | The canon check treats it as archival (`scripts/check-product-canon.py`); chapter 20 does not match the tree; part of the new gap |
| [README](../../README.md) "Where it fits in EoS" | Groups the repository as "Org & public"; no runtime code | Agrees in substance | Family name superseded by "EoS Ecosystem" ([architecture.md §1.1][arch-11]) |
| [AGENTS.md](../../AGENTS.md) "Structure" | Static site; directory roles | Agrees | Matches [COMPONENT-DESIGN.md](COMPONENT-DESIGN.md) |
| [docs/wiki/](../wiki/Home.md) | Navigation layer generated at commit `2899ddc` | Agrees | States that the source tree wins on disagreement |
| [VERIFY.md](../../VERIFY.md) | Result states PASS, FAIL, NOT RUN, UNKNOWN for reported checks | Agrees | Consistent with [ADR-208][adr-208] clause 3; EC06 result values are the target for CI results |
| [TESTING.md](../../TESTING.md) | "Break the code and watch the test fail"; 95 % coverage target where measured | Agrees in principle | `.coveragerc` sets 100 % and no job measures it (gap) |
| `.ai/*.md`, `MODES.md`, `ORCHESTRATION.md`, `QUALITY.md`, `HANDOFF.md` | Organisation scaffold roles and process | Superseded | One canonical set in `.github` ([architecture.md §14][arch-14]); [#180][i180] |
| [CHANGELOG.md](../../CHANGELOG.md) | v3.0.0 and v3.0.1 as "Production Release" | Conflict | [ADR-208][adr-208] clause 6; EI16 |

## How to keep the set current

1. When a change alters a page group, script, test suite or workflow,
   update the matching subsection and the coverage table here in the same
   pull request.
2. Re-run the path check: every path in a "Current state" table must exist
   (`ls` or `rg --files`).
3. Update "Last verified against" to the new commit when the whole set has
   been re-checked.
4. Run markdownlint with the repository configuration
   (`.markdownlint.yml`) and `python3 scripts/check-product-canon.py`;
   both run on Markdown files in CI (`lint-readme.yml`, `check-canon.yml`).
5. When the organisation design changes a catalog cluster, register entry,
   flow row, diagram or contract that names portals, update the
   traceability table.
6. A new gap gets a row in the file's Gaps table with its tracking issue,
   or "untracked" until an issue exists.

## Organisation design

- Package:
  <https://github.com/embeddedos-org/.github/tree/master/docs/ecosystem>
- End-to-end flow: [end-to-end-flow.md][e2e]
- Adoption issue: [embeddedos-org.github.io#178][adopt]
- Backlog issues: [EB:B06, ebuild#561][b06];
  [EI11b, EoStudio#150][ei11b]; [EI30, .github#62][ei30];
  [EI35, eOffice#142][ei35]

## Gap tracking

The gaps in this set that no existing backlog item covered are tracked in
[embeddedos-org.github.io#180][i180] (one checklist; P1 gaps have their own
linked issues, for example [#179][i179]). Organisation-level gaps found in
the first pass became backlog items EI27 to EI35 in the [ecosystem
backlog][backlog]. Gaps found in the second pass (2026-12-16) are in the
"Second pass" section of [embeddedos-org.github.io#180][i180]; design-level
ones are tracked there by EI36 to EI40 or open decisions OD-13 to OD-16.

## Gaps

| Gap | Evidence | Tracked by |
| --- | --- | --- |
| No ratification records for ADR-203 and ADR-204 and no repository-local ADR log | No `decisions/` or `docs/adr/` directory at `9bf97aa`; adoption issue steps 1 and 2 | [#178][adopt] |
| The design gives the portal no runtime layer, engineering plane or trust zone | [adoption map][adoption-map] row "Public portal"; [glossary][glossary] Z0-Z6 definitions | EI30 ([.github#62][ei30]); [#180][i180] |
| Duplicated organisation scaffold kept in this repository | `QUALITY.md`, `MODES.md`, `ORCHESTRATION.md` and `.ai/` carry the scaffold generator marker; [architecture.md §14][arch-14] keeps one canonical set in `.github` | [#180][i180] |
| Two portals or one is undecided | [docs/merge-proposal.md](../merge-proposal.md); [architecture.md §7][arch-7] | OD-12; [#179][i179] |
| The component catalog and the flow matrix have no row for the portal: no cluster for developer documentation, and no flow for composer and evidence data reaching a portal or for public publication | [component catalog][catalog]; [flow matrix][flows] | tracked in [embeddedos-org.github.io#180](https://github.com/embeddedos-org/embeddedos-org.github.io/issues/180) |
| The repository runs a tag-triggered release lane, but the design gives the portal no release scope and EI27 does not list it | `.github/workflows/ci.yml` (`release`), `.github/workflows/sync-release-branch.yml`; [ADR-204][adr-204] | tracked in [embeddedos-org.github.io#180](https://github.com/embeddedos-org/embeddedos-org.github.io/issues/180) |
| In-repository architecture and flow descriptions conflict with the organisation design | `flow.html`; `index.html` line 667; `docs/manifest.json`; `docs/embeddedos-ecosystem-guide.md` chapter 20 | tracked in [embeddedos-org.github.io#180](https://github.com/embeddedos-org/embeddedos-org.github.io/issues/180) |

[template]: https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/architecture-template.md
[adoption-map]: https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/adoption-map.md
[arch-11]: https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/architecture.md#11-product-families-and-responsibility
[arch-2]: https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/architecture.md#2-repository-and-artifact-ownership
[arch-7]: https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/architecture.md#7-developer-and-website-experience
[arch-14]: https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/architecture.md#14-proposed-repository-layout-not-an-instruction-to-rename-folders
[e2e]: https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/end-to-end-flow.md
[catalog]: https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/baseline/component-catalog.md
[register]: https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/baseline/capability-register.md
[flows]: https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/baseline/flow-matrix.csv
[diagrams]: https://github.com/embeddedos-org/.github/tree/master/docs/ecosystem/diagrams
[bdiagrams]: https://github.com/embeddedos-org/.github/tree/master/docs/ecosystem/baseline/diagrams
[contracts]: https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/contracts/contract-index.csv
[backlog]: https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/backlog/ecosystem-backlog.yaml
[glossary]: https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/glossary.md
[adr-201]: https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-201-engineering-planes-separate-from-runtime-layers.md
[adr-203]: https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-203-one-composer-one-contract-index-domain-owned-schemas.md
[adr-204]: https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-204-two-entry-journeys-and-three-release-scopes.md
[adr-205]: https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-205-separate-draft-evidence-generation-signing-and-field-authority.md
[adr-207]: https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-207-runtime-domains-trust-zones-and-local-control-authority.md
[adr-208]: https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-208-typed-evidence-per-target-operation-and-artifact.md
[adr-209]: https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-209-envirosense-first-reference-product.md
[adr-210]: https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-210-maintenance-records-now-support-declaration-later.md
[adopt]: https://github.com/embeddedos-org/embeddedos-org.github.io/issues/178
[i176]: https://github.com/embeddedos-org/embeddedos-org.github.io/issues/176
[i179]: https://github.com/embeddedos-org/embeddedos-org.github.io/issues/179
[i180]: https://github.com/embeddedos-org/embeddedos-org.github.io/issues/180
[b06]: https://github.com/embeddedos-org/ebuild/issues/561
[ei11b]: https://github.com/embeddedos-org/EoStudio/issues/150
[ei16]: https://github.com/embeddedos-org/.github/issues/57
[ei18]: https://github.com/embeddedos-org/.github/issues/58
[ei15]: https://github.com/embeddedos-org/.github/issues/56
[ei17]: https://github.com/embeddedos-org/ebuild/issues/571
[ei01]: https://github.com/embeddedos-org/embeddedos-stack/issues/66
[ei28]: https://github.com/embeddedos-org/.github/issues/61
[ei29]: https://github.com/embeddedos-org/embeddedos-stack/issues/71
[ei30]: https://github.com/embeddedos-org/.github/issues/62
[ei35]: https://github.com/embeddedos-org/eOffice/issues/142
