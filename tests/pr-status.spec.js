// @ts-check
const { test, expect } = require('@playwright/test');

const BASE = process.env.BASE_URL || 'http://localhost:8080';
const PAGE = '/pr-status/';
const DAY = 864e5;

// The page reads api.github.com in the browser. Every request is answered here,
// so the test never depends on GitHub, the network or its rate limit.
function item(n, opts) {
  const now = Date.now();
  return {
    number: n,
    title: opts.title || 'Change ' + n,
    html_url: 'https://github.com/embeddedos-org/' + opts.repo + '/pull/' + n,
    repository_url: 'https://api.github.com/repos/embeddedos-org/' + opts.repo,
    user: { login: opts.user, type: opts.bot ? 'Bot' : 'User' },
    draft: !!opts.draft,
    created_at: new Date(now - (opts.age || 1) * DAY).toISOString(),
    updated_at: new Date(now - (opts.quiet || 0) * DAY).toISOString(),
    closed_at: opts.closedAgo != null ? new Date(now - opts.closedAgo * DAY).toISOString() : null,
    pull_request: { merged_at: opts.merged ? new Date(now - opts.closedAgo * DAY).toISOString() : null },
  };
}

const OPEN = [
  item(1, { repo: 'eos', user: 'alice', age: 10, quiet: 5 }),
  item(2, { repo: 'eos', user: 'alice', age: 2, draft: true }),
  item(3, { repo: 'eBoot', user: 'bob', age: 1 }),
  item(4, { repo: 'eos', user: 'dependabot[bot]', age: 1, bot: true }),
];
const CLOSED = [
  item(5, { repo: 'eBoot', user: 'bob', age: 3, closedAgo: 0, merged: true }),
  item(6, { repo: 'eos', user: 'carol', age: 9, closedAgo: 8 }),
];

async function mockGitHub(page, handler) {
  await page.route('https://api.github.com/**', (route) => {
    const url = new URL(route.request().url());
    const custom = handler && handler(url);
    if (custom) return route.fulfill(custom);
    if (url.pathname === '/search/issues') {
      const q = url.searchParams.get('q') || '';
      const items = q.includes('is:open') ? OPEN : CLOSED;
      return route.fulfill({ json: { total_count: items.length, items } });
    }
    if (url.pathname.startsWith('/users/')) {
      const login = decodeURIComponent(url.pathname.split('/').pop() || '');
      return route.fulfill({ json: { login, name: login === 'alice' ? 'Alice Example' : null } });
    }
    return route.fulfill({ status: 404, json: { message: 'Not Found' } });
  });
}

test.describe('PR status page', () => {
  test('shows totals, people and leaderboard from the GitHub API', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    // Every page carries the site-wide CSP <meta>; browsers warn that its
    // frame-ancestors directive only works as a header. That warning is not this page's.
    page.on('console', (m) => {
      if (m.type() === 'error' && !m.text().includes("'frame-ancestors' is ignored")) errors.push(m.text());
    });
    await mockGitHub(page);

    await page.goto(`${BASE}${PAGE}`);
    await expect(page.locator('#status')).toContainText('Updated', { timeout: 15000 });

    // Bots are hidden by default: 3 human open PRs from 2 people, 1 quiet for 3+ days,
    // 1 merged since yesterday morning.
    await expect(page.locator('#t-open')).toHaveText('3');
    await expect(page.locator('#t-people')).toHaveText('2');
    await expect(page.locator('#t-stale')).toHaveText('1');
    await expect(page.locator('#t-merged')).toHaveText('1');
    await expect(page.locator('#people .person')).toHaveCount(2);
    await expect(page.locator('#board li')).toHaveCount(3);
    await expect(page.locator('#activity-body')).toContainText('Alice Example');
    await expect(page).toHaveTitle('EmbeddedOS · PR status');

    // Showing bots counts the dependabot pull request too.
    await page.locator('#hide-bots').uncheck();
    await expect(page.locator('#t-open')).toHaveText('4');

    // Filtering by repository narrows every view.
    await page.locator('#hide-bots').check();
    await page.locator('#repo').selectOption('eBoot');
    await expect(page.locator('#t-open')).toHaveText('1');
    await expect(page.locator('#people .person')).toHaveCount(1);

    expect(errors).toEqual([]);
  });

  test('explains a GitHub error instead of failing silently', async ({ page }) => {
    await mockGitHub(page, (url) => (url.pathname === '/search/issues'
      ? { status: 422, json: { message: 'Validation Failed' } }
      : null));
    await page.goto(`${BASE}${PAGE}`);
    await expect(page.locator('#notice')).toBeVisible({ timeout: 15000 });
    await expect(page.locator('#notice')).toContainText('could not find the organisation');
    await expect(page.locator('#status')).toHaveText('Not loaded');
  });

  test('strips unsafe characters from the ?org parameter', async ({ page }) => {
    const queries = [];
    await mockGitHub(page, (url) => {
      if (url.pathname === '/search/issues') queries.push(url.searchParams.get('q'));
      return null;
    });
    await page.goto(`${BASE}${PAGE}?org=evil%22%3E%3Cscript%3Eorg`);
    await expect(page.locator('#status')).toContainText('Updated', { timeout: 15000 });
    expect(queries[0]).toBe('org:evilscriptorg is:pr is:open');
    await expect(page.locator('#eyebrow')).toHaveText('github.com/evilscriptorg');
  });

  test('loads nothing from third-party hosts except api.github.com', async ({ page }) => {
    const external = [];
    page.on('request', (r) => {
      const host = new URL(r.url()).host;
      if (host !== new URL(BASE).host && host !== 'api.github.com') external.push(r.url());
    });
    await mockGitHub(page);
    await page.goto(`${BASE}${PAGE}`);
    await expect(page.locator('#status')).toContainText('Updated', { timeout: 15000 });
    expect(external).toEqual([]);
  });
});
