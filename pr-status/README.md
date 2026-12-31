# EmbeddedOS · PR status

A single-page dashboard, styled to match embeddedos.org, that shows who in the
`embeddedos-org` GitHub organisation has pull requests open, how long they have
been open or untouched, and what was merged since yesterday morning. It reads the
public GitHub API in the browser on every load: nothing to build, no server.

## Where it lives

The page is `pr-status/index.html` in this repository and is served at
<https://embeddedos-org.github.io/pr-status/>. It deploys with the rest of the
site; there is no separate build step.

It carries the same Content-Security-Policy `<meta>` as the other pages, which
allows network requests only to `api.github.com`, and it loads no third-party
fonts or scripts. Tests: `tests/pr-status.spec.js` (GitHub API mocked).

## Settings

Near the top of the script in `index.html`:

```js
const CONFIG = {
  org: 'embeddedos-org',   // organisation to track (or ?org=name in the URL)
  staleDays: 3,            // days without an update before a PR is flagged
  autoRefreshMinutes: 5,
  showFirst: 4,            // open PRs per person before "Show more"
  boardDays: 30,           // closed PRs from this many days are counted
  boardSize: 10            // people listed under Top contributors
};
```

## Limits

- Public repositories only, unless a token with wider access is saved.
- Without a token GitHub allows about 10 searches a minute; the first load uses
  about 11, so it may pause up to a minute and then continue by itself. Closed
  PRs are cached in the browser, so later loads need only 4 or 5.
- An optional token can be saved under **Settings** on the page. It stays in that
  browser and is sent only to `api.github.com`. Never commit a token.
