import test from 'node:test';
import assert from 'node:assert/strict';
import { readIssue, readIssues, issueSummary } from '../issue-status.js';

const url = 'https://github.com/openalice-org/open-alice/issues/21';
const now = 1_000_000;
const cache = value => {
  const data = new Map(value ? [[`lab-issue:${url}`, JSON.stringify(value)]] : []);
  return { getItem: key => data.get(key), setItem: (key, value) => data.set(key, value) };
};
const response = data => async (_url, options) => {
  assert.equal(options.method, 'GET');
  assert.equal(options.credentials, 'omit');
  return { ok: true, json: async () => ({ html_url: url, ...data }) };
};

test('reads open and closed states without assuming closed means implemented', async () => {
  const open = await readIssue(url, { now, fetcher: response({ state: 'open' }) });
  const closed = await readIssue(url, { now, fetcher: response({ state: 'closed', state_reason: 'not_planned' }) });
  assert.equal(open.state, 'open');
  assert.equal(closed.reason, 'not_planned');
  assert.equal(issueSummary([open, closed]), '1 open · 1 closed');
});

test('rate limit without a cached result is unknown, never an open or completed checkbox', async () => {
  const result = await readIssue(url, { now, fetcher: async () => ({ ok: false, status: 403 }) });
  assert.equal(result.state, 'unknown');
  assert.equal(issueSummary([result]), '1 unavailable');
});

test('network failure preserves stale evidence and labels it as stale', async () => {
  const result = await readIssue(url, { now, storage: cache({ state: 'open', checkedAt: 1 }), fetcher: async () => { throw new Error('offline'); } });
  assert.equal(result.state, 'open');
  assert.equal(result.stale, true);
  assert.match(issueSummary([result]), /saved status/);
});

test('refresh bypasses a fresh cache and picks up closure from GitHub', async () => {
  const storage = cache({ state: 'open', checkedAt: now - 1 });
  const cached = await readIssue(url, { now, storage, fetcher: async () => { throw new Error('should use cache'); } });
  assert.equal(cached.state, 'open');
  assert.equal(cached.stale, false);
  const refreshed = await readIssue(url, { now, storage, force: true, fetcher: response({ state: 'closed' }) });
  assert.equal(refreshed.state, 'closed');
});

test('malformed or mismatched responses cannot mark an issue as completed', async () => {
  const result = await readIssue(url, { now, fetcher: async () => ({ ok: true, json: async () => ({ state: 'closed', html_url: url + '0' }) }) });
  assert.equal(result.state, 'unknown');
  assert.equal(issueSummary([]), 'No linked issues');
});

test('header and chapter copies share one request, including closed issues', async () => {
  let requests = 0;
  const results = await readIssues([url, url, url], { now, fetcher: async (...args) => {
    requests++;
    return response({ state: 'closed' })(...args);
  } });
  assert.equal(requests, 1);
  assert.equal(results.size, 1);
  assert.equal(results.get(url).state, 'closed');
  assert.equal(issueSummary([...results.values()]), '1 closed');
});
