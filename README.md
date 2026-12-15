# EmbeddedOS Developer Portal (`embeddedos-org.github.io`)

[![CodeQL](https://github.com/embeddedos-org/embeddedos-org.github.io/actions/workflows/codeql.yml/badge.svg)](https://github.com/embeddedos-org/embeddedos-org.github.io/actions/workflows/codeql.yml)
[![Scorecard](https://github.com/embeddedos-org/embeddedos-org.github.io/actions/workflows/scorecard.yml/badge.svg)](https://github.com/embeddedos-org/embeddedos-org.github.io/actions/workflows/scorecard.yml)
[![Deploy](https://github.com/embeddedos-org/embeddedos-org.github.io/actions/workflows/docs.yml/badge.svg)](https://github.com/embeddedos-org/embeddedos-org.github.io/actions/workflows/docs.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Source for the EmbeddedOS (EoS) developer portal at
<https://embeddedos-org.github.io/>. It is a static site: hand-written HTML,
one stylesheet and vanilla JavaScript. No framework and no build step are
needed to serve it. The npm package name is `embeddedos-website`.

## Status

- **Live.** GitHub Pages serves the site from the `master` branch through the
  `docs.yml` workflow. That workflow runs the Playwright tests (Chromium)
  before it publishes.
- **May be merged.** [`docs/merge-proposal.md`](docs/merge-proposal.md)
  proposes moving this content into `www.embeddedos.org` and then archiving
  this repository. It is a proposal awaiting approval. No archive, delete or
  redirect has happened.
- **Component details are written by hand.** Feature lists, board counts and
  API pages for EoS components are maintained in this repository, so they can
  fall behind the component repositories. If the site and a component's own
  repository disagree, the component repository is correct.
- **No certifications.** This repository holds no safety, security or
  regulatory certificates. The home page lists standards under "Standards We
  Target", states that no certification is claimed, and links to the
  organisation's
  [`STANDARDS.md`](https://github.com/embeddedos-org/.github/blob/master/STANDARDS.md).

## What the site contains

| File | Page |
|---|---|
| `index.html` | Home: ecosystem overview, architecture, supported hardware |
| `getting-started.html` | Getting-started paths |
| `get-involved.html` | Contributing, sponsoring and partnering |
| `hardware-lab.html` | Hardware lab guide (running EoS on boards) |
| `books.html` | EmbeddedOS Press book library |
| `flow.html` | EoS platform build and deployment flow |
| `kids.html` | Introductory guide for young learners |
| `stacks/` | Technology stack pages (`index.html`, `eai-edge.html`) |
| `eApps/` | eApps page (EoSim Play, browser extensions) and icons |
| `downloads/` | Downloads page |
| `docs/index.html` | Documentation hub |
| `docs/*.html` | Per-component reference pages (13 pages, below) |
| `404.html` | Not-found page |

The component reference pages in `docs/` are for `eos`, `eboot`, `ebuild`,
`eai`, `eipc`, `eni`, `edb`, `ebrowser`, `eoffice`, `eosim`, `eostudio`,
`eosuite` (eApps suite) and `eserviceapps`.

Site-wide behaviour lives in `js/`:

- `site-chrome.js` builds the shared navbar and footer.
- `search.js` provides client-side page search over a fixed page list.
- `ebot-chat.js` is the "eBot" helper. It matches keywords against a built-in
  list of answers in the browser. It calls no AI service and makes no network
  requests.
- `animations.js` adds scroll-reveal effects.

## Where it fits in EoS

The EoS design notes group this repository with `.github`, `embeddedos-org`,
`www.embeddedos.org` and `eBooks` as the **Org & public** repositories. It
publishes documentation and links. It contains no EoS runtime code: the only
code is the site's own browser JavaScript, build script and tests.

## Quick start

Requirements: Node.js (CI uses Node 20) and Python 3. Static checks need
only the Python standard library.

### Serve locally

```bash
npm install
npm run serve      # npx http-server . -p 8080 -s
```

Then open <http://localhost:8080>.

### Static Python tests (no browser, no server)

These suites read the files in the repository: HTML structure, meta tags,
links, sitemap, security headers and the `scripts/build-deploy.py` minifier.
They run with the standard-library `unittest` runner:

```bash
for d in unit smoke functional integration security regression \
         acceptance ui_ux performance; do
  python3 -m unittest discover -s tests/$d -t .
done
```

`python3 run_all_tests.py` runs a different set: only `tests/unit`,
`tests/functional`, `tests/performance` and `tests/simulation` through
`pytest`, so it needs `pytest` installed. The simulation tests also
need the Python `playwright` package. One of them tries to install Playwright
with `pip` if it is missing.

Flag known-wrong product, book and repository counts that contradict the
canonical list (13 products, 14 books):

```bash
python3 scripts/check-product-canon.py
```

### Browser tests (Playwright)

`playwright.config.js` runs the six `tests/*.spec.js` files in Chromium,
Firefox, WebKit and a mobile Chrome viewport against `http://localhost:8080`.
Set `BASE_URL` to test somewhere else. Start `npm run serve` in another
terminal first.

```bash
npx playwright install   # once; `npm test` needs all three browsers
npm test                 # all projects
npm run test:chromium    # Chromium only
npm run test:links       # links.spec.js
npm run test:seo         # seo.spec.js
npm run test:perf        # performance.spec.js
npm run test:a11y        # accessibility.spec.js
npm run test:responsive  # responsive.spec.js

npm run check:links      # linkinator crawl of the running site
npm run lint:html        # html-validate (never fails the run)
npm run lighthouse       # Lighthouse CI collect
npm run audit            # npm test + check:links
```

### Minified build (optional)

```bash
npm run build      # python3 scripts/build-deploy.py -> dist/
```

This writes a minified copy of the site to `dist/` and does not change any
tracked file. GitHub Pages does not use it: `docs.yml` publishes the
repository root as-is.

## Automation

| Workflow | What it does |
|---|---|
| `docs.yml` | Playwright (Chromium) tests, then publish to GitHub Pages |
| `scheduled.yml` | Daily Playwright run, link check and Lighthouse audit; weekly broken-link crawl of the live site and org profile |
| `ci.yml` | Runs `scripts/check-product-canon.py`; markdownlint (`.markdownlint.yml`) and offline lychee link check on Markdown files; pull-request Playwright and HTML checks; npm build and test, and the GitHub Release on `v*` tags; workflow allowlist guard |
| `pr-policy.yml` | Linked-issue policy and PR author auto-assign |
| `release.yml` | Moves the `release` branch to each `vX.Y.Z` tag |
| `codeql.yml`, `scorecard.yml` | CodeQL and OpenSSF Scorecard scans |

On pull requests, the jobs in `ci.yml` and `codeql.yml` run only after the
pull request has an approving review. The workflow guard and `pr-policy.yml`
run on every pull request. `governance/workflows.json` in
[embeddedos-org/.github](https://github.com/embeddedos-org/.github) limits
this repository to these workflow files.

## Repository layout

```text
*.html            Top-level pages (see table above)
style.css         Global styles
js/               Shared site scripts
docs/             Documentation hub, component pages, ecosystem guide,
                  wiki mirror (docs/wiki/), screenshots, videos
stacks/ eApps/ downloads/
scripts/          build-deploy.py, check-product-canon.py, image generators
tests/            Playwright specs (*.spec.js) and Python test suites
sitemap.xml, robots.txt, _headers, favicon.svg, og-image.png
```

## Documentation

- [Ecosystem guide](docs/embeddedos-ecosystem-guide.md) (Markdown source)
- [Merge proposal](docs/merge-proposal.md)
- [Wiki mirror](docs/wiki/Home.md): copies of the six published wiki pages,
  kept here so they can be reviewed with the site source
- [Changelog](CHANGELOG.md)
- [Testing standards](TESTING.md) and [agent guide](AGENTS.md)

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Commit messages follow Conventional
Commits. Please report security issues as described in
[SECURITY.md](SECURITY.md), not in public issues.

- [Issues](https://github.com/embeddedos-org/embeddedos-org.github.io/issues)
- [Discussions](https://github.com/embeddedos-org/embeddedos-org.github.io/discussions)
- [Wiki](https://github.com/embeddedos-org/embeddedos-org.github.io/wiki)
- [Projects](https://github.com/orgs/embeddedos-org/projects)

## License

MIT. Copyright (c) 2024-2026 EmbeddedOS (EoS) Research Foundation. See
[LICENSE](LICENSE).
