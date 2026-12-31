# embeddedos-org.github.io: system overview

- Status: Proposed
- Last verified against: master at 9bf97aa
- Organisation design: EoS v10.2.1 (`.github/docs/ecosystem/`)

## Purpose and scope

The repository is the source of the public EoS developer portal at
<https://embeddedos-org.github.io/>. It is a static site: 26 hand-written
HTML pages, one stylesheet (`style.css`) and vanilla browser JavaScript
(`js/`). No framework and no build step are needed to serve it
([README](../../README.md)). The npm package name is `embeddedos-website`
(`package.json`).

In the v10.2.1 design it is one of the two Stage 1 portals of the "EoS
Ecosystem" family ([architecture.md §1.1][arch-11], [end-to-end flow][e2e]),
the portal half of register entries F12 and S2-29 (eDocs) and of V1032
(public claims), and a consumer of EC02, EC06 and EC08
([contract index][contracts]). The traceability table is in
[README.md](README.md#design-flow-traceability).

In scope today:

- landing, getting-started, contribution, hardware-lab, book-library, flow
  and kids pages (`index.html`, `getting-started.html`, `get-involved.html`,
  `hardware-lab.html`, `books.html`, `flow.html`, `kids.html`) and the
  not-found page (`404.html`);
- stack pages (`stacks/index.html`, `stacks/eai-edge.html`);
- per-component reference pages (`docs/index.html` and 13 `docs/*.html`);
- the eApps and downloads pages (`eApps/index.html`, `downloads/index.html`);
- Markdown sources (`docs/embeddedos-ecosystem-guide.md`,
  `docs/merge-proposal.md`, `docs/wiki/`) and `docs/manifest.json`;
- the tests, scripts and workflows that check, build, release and publish
  the site (`tests/`, `scripts/`, `.github/workflows/`).

## Out of scope

- EoS runtime, boot, build-tool or hardware code. The README states that the
  only code is the site's own browser JavaScript, build script and tests
  ([README](../../README.md), "Where it fits in EoS").
- Any runtime or signing authority. The end-to-end flow says a website never
  holds one ([end-to-end flow][e2e], Stage 1 "Do not").
- Qualification. The design lists "duplicate source of qualification" as
  something this repository must not own ([architecture.md §2][arch-2]).
- Server-side processing. No server code and no HTML `<form>` exist in the
  repository; GitHub Pages serves files as stored
  (`.github/workflows/deploy.yml`).
- The Web Lab and the EC13 web bridge, which the design places on
  `www.embeddedos.org` ([contract index][contracts]).

## Context diagram

```mermaid
flowchart TB
  subgraph ORG["embeddedos-org"]
    PORTAL["embeddedos-org.github.io"]
    STACK["embeddedos-stack (composer)"]
    COMPS["Component repos: eos, eBoot, ebuild, eAI, EoSim and others"]
    GH[".github (governance, reusable workflows)"]
    WWW["www.embeddedos.org (private, second portal)"]
  end
  subgraph EXT["Outside the organisation"]
    PAGES["GitHub Pages hosting"]
    ACT["GitHub Actions runners"]
    FONTS["Google Fonts"]
    VIS["Visitors' browsers"]
  end
  COMPS -->|"hand-copied text and links"| PORTAL
  COMPS -->|"book covers from master branches"| VIS
  PORTAL -->|"links to eFab name"| STACK
  GH -->|"linked-issue policy workflow"| PORTAL
  PORTAL --> ACT
  ACT -->|"deploy.yml"| PAGES
  ACT -->|"ci.yml release on tags"| REL["GitHub releases"]
  PAGES --> VIS
  FONTS --> VIS
  WWW -.->|"merge proposal, OD-12"| PORTAL
```

Caption: current state. `stacks/` links still use the eFab name and
`blob/main` paths (`stacks/eai-edge.html` line 90).

## Deployment and build targets

| Target | How it is produced | Evidence |
| --- | --- | --- |
| GitHub Pages site | `deploy.yml` uploads the repository root (`path: .`) after a Chromium Playwright job | `.github/workflows/deploy.yml` |
| Local preview | `npm run serve` runs `http-server` on port 8080 | `package.json` |
| Minified copy in `dist/` | `npm run build` runs `scripts/build-deploy.py`; not used by GitHub Pages | `scripts/build-deploy.py`, [README](../../README.md) |
| Release tarball of `dist/` | `ci.yml` job `release`, which runs on `v*` tag pushes after job `test`; branch pushes trigger `ci.yml` only on `main` and `develop`, while the default branch is `master` | `.github/workflows/ci.yml`; open issue [#168][i168] |
| `release` branch | `sync-release-branch.yml` points it at each `vX.Y.Z` tag commit | `.github/workflows/sync-release-branch.yml` |
| CDN mirror headers | `_headers` for hosts that honour it; GitHub Pages ignores it (comment in the file) | `_headers` |
| Book covers in component repositories | `scripts/generate-covers*.py` write `docs/book/cover.png` into sibling checkouts | `scripts/generate-covers.py` (`main`) |

GitHub has ten release records, from `v0.1.0` to `v3.0.1` plus
`v1.0.0-ecosystem-guide`. All were authored by a maintainer account, not by
the Actions bot, and seven have no asset (`gh release view`, 2026-12-16).
The design gives a portal no release scope ([ADR-204][adr-204] defines
independent tool, physical design kit and integrated runtime stack); see
Gaps.

## Current state

| Statement | Evidence |
| --- | --- |
| The site is static and is published from `master` by `deploy.yml` | `.github/workflows/deploy.yml` |
| Component details on the site are maintained by hand and can fall behind component repositories | [README](../../README.md), "Status" |
| Stack pages are hand-written and name eFab, with links to `eFab/blob/main` | `stacks/index.html`, `stacks/eai-edge.html` |
| The site publishes its own architecture and flow pictures that predate the v10.2.1 design | `flow.html`; `index.html` line 667 |
| A proposal to merge this site into `www.embeddedos.org` and archive the repository awaits approval; nothing has been archived | [docs/merge-proposal.md](../merge-proposal.md); OD-12 |
| The home page lists standards as targets and states that no certification is claimed | `index.html` (section "Standards We Target", lines 579-586) |
| `CHANGELOG.md` describes v3.0.0 and v3.0.1 as "Production Release" with multi-platform release artifacts and mdBook builds | `CHANGELOG.md`; no workflow in `.github/workflows/` produces such artifacts |
| `package.json` describes the package as a "Production website" | `package.json` (`description`) |

## Target state (v10.2.1)

| Requirement | Source |
| --- | --- |
| Stack and compatibility pages are generated from embeddedos-stack manifests and receipts, with links to `embeddedos-stack/blob/master` | [ADR-203][adr-203]; EI11b; [architecture.md §7][arch-7] |
| Each release shown on the portal carries its journey and release scope | [ADR-204][adr-204]; EI11b |
| Catalogued records are never presented as supported targets | EB:B06; [ADR-208][adr-208] clause 8; Stage 1 "Do not" |
| No page states a support term for a profile without an approved ledger entry | [ADR-210][adr-210]; EI16 |
| Public status statements use the org maturity scale and link evidence; releases are not titled "Production Ready" | EI16; [ADR-208][adr-208] clause 6 |
| The generator owner is the embeddedos-stack maintainers with portal maintainers as reviewers, if confirmed | [architecture.md §7][arch-7]; OD-7 |
| Two portals stay or merge, by recorded decision; duplicate stacks, kids and hardware-lab content is merged | OD-12; [architecture.md §7][arch-7] |
| The portal receives a zone or plane placement | EI30 |

## Gaps

| Gap | Evidence | Tracked by |
| --- | --- | --- |
| The design keeps two portals, each with a generator, while the repository's merge proposal would archive this one | [architecture.md §7][arch-7] "Portals"; [docs/merge-proposal.md](../merge-proposal.md) | OD-12; [#179][i179] |
| Portal generator owner is not decided | [architecture.md §7][arch-7]; OD-7; adoption-map key action | [#178][adopt] |
| Maturity and release wording without evidence in the repository | `CHANGELOG.md` ("Production Release", artifact list, "ISO/IEC standards compliance documentation"); `package.json` description; GitHub release `v1.4.0` titled "Production Ready" | EI16 ([.github#57][ei16]) |
| A tag-triggered release lane exists, but the design gives the portal no release scope and EI27 does not list it | `.github/workflows/ci.yml`; `.github/workflows/sync-release-branch.yml`; [ADR-204][adr-204] | tracked in [embeddedos-org.github.io#180](https://github.com/embeddedos-org/embeddedos-org.github.io/issues/180) |

[e2e]: https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/end-to-end-flow.md
[contracts]: https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/contracts/contract-index.csv
[arch-11]: https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/architecture.md#11-product-families-and-responsibility
[arch-2]: https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/architecture.md#2-repository-and-artifact-ownership
[arch-7]: https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/architecture.md#7-developer-and-website-experience
[adr-203]: https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-203-one-composer-one-contract-index-domain-owned-schemas.md
[adr-204]: https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-204-two-entry-journeys-and-three-release-scopes.md
[adr-208]: https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-208-typed-evidence-per-target-operation-and-artifact.md
[adr-210]: https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-210-maintenance-records-now-support-declaration-later.md
[adopt]: https://github.com/embeddedos-org/embeddedos-org.github.io/issues/178
[i168]: https://github.com/embeddedos-org/embeddedos-org.github.io/issues/168
[i179]: https://github.com/embeddedos-org/embeddedos-org.github.io/issues/179
[ei16]: https://github.com/embeddedos-org/.github/issues/57
