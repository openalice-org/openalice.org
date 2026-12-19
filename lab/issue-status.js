const CACHE_MS = 5 * 60 * 1000;

export function issueEndpoint(url) {
  const match = /^https:\/\/github\.com\/([\w.-]+)\/([\w.-]+)\/issues\/(\d+)$/.exec(url);
  if (!match) throw new Error('Invalid GitHub issue URL');
  return `https://api.github.com/repos/${match[1]}/${match[2]}/issues/${match[3]}`;
}

export async function readIssue(url, { fetcher = fetch, storage = null, now = Date.now(), force = false } = {}) {
  const endpoint = issueEndpoint(url);
  const key = `lab-issue:${url}`;
  let cached = null;
  try {
    const value = JSON.parse(storage?.getItem(key) || 'null');
    if (value && ['open', 'closed'].includes(value.state) && Number.isFinite(value.checkedAt) && value.checkedAt <= now) cached = value;
  } catch { /* Storage is optional, including when blocked by the browser. */ }
  if (!force && cached && now - cached.checkedAt < CACHE_MS) return { ...cached, stale: false };

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetcher(endpoint, {
      method: 'GET', credentials: 'omit', referrerPolicy: 'no-referrer',
      headers: { Accept: 'application/vnd.github+json' }, signal: controller.signal,
    });
    if (!response.ok) throw new Error('GitHub unavailable');
    const data = await response.json();
    if (!['open', 'closed'].includes(data.state) || data.html_url !== url || data.pull_request) throw new Error('Invalid issue response');
    const result = { state: data.state, reason: data.state_reason || null, checkedAt: now };
    try { storage?.setItem(key, JSON.stringify(result)); } catch { /* Read-only display works without a cache. */ }
    return { ...result, stale: false };
  } catch {
    return cached ? { ...cached, stale: true } : { state: 'unknown', checkedAt: null, stale: true };
  } finally {
    clearTimeout(timeout);
  }
}

export function issueSummary(results) {
  if (!results.length) return 'No linked issues';
  const unknown = results.filter(r => r.state === 'unknown').length;
  const open = results.filter(r => r.state === 'open').length;
  const closed = results.filter(r => r.state === 'closed').length;
  const parts = [];
  if (open) parts.push(`${open} open`);
  if (closed) parts.push(`${closed} closed`);
  if (unknown) parts.push(`${unknown} unavailable`);
  const stale = results.some(r => r.stale && r.state !== 'unknown');
  return `${parts.join(' · ')}${stale ? ' · saved status; refresh unavailable' : ''}`;
}

function displayIssue(row, result) {
  const box = row.querySelector('.issue-check');
  box.dataset.state = result.state;
  box.textContent = result.state === 'closed' ? '✓' : result.state === 'open' ? '' : '−';
  let label = result.state === 'unknown' ? 'Status unavailable' : result.state === 'closed' ? 'Closed' : 'Open';
  if (result.state === 'closed' && result.reason === 'not_planned') label = 'Closed · not planned';
  if (result.stale && result.checkedAt) label += ' · saved status';
  box.setAttribute('aria-label', label);
  row.querySelector('.issue-state').textContent = label;
  if (result.checkedAt) row.title = `Checked ${new Date(result.checkedAt).toLocaleString()}`;
}

export async function readIssues(urls, options = {}) {
  const unique = [...new Set(urls)];
  return new Map(await Promise.all(unique.map(async url => [url, await readIssue(url, options)])));
}

// The last published status is only a fallback, always shown with its date.
export function overviewStatus(result, data) {
  const snapshot = result.state === 'unknown' && data.checked && ['open', 'closed'].includes(data.recorded);
  const state = snapshot ? data.recorded : result.state;
  const reason = snapshot ? data.reason : result.reason;
  const labels = [];
  if (state === 'closed' && reason === 'not_planned') labels.push('Not planned');
  if (snapshot) labels.push(`As of ${data.checked}`);
  else if (result.stale && result.checkedAt) labels.push('Saved status');
  return { state, label: labels.join(' · ') };
}

function updateOverview(overview, results) {
  // Keep the disclosure elements mounted so a refresh preserves the reader's choices.
  const groups = [...overview.querySelectorAll('details[data-group]')];
  for (const row of overview.querySelectorAll('[data-issue]')) {
    const { state, label } = overviewStatus(results.get(row.dataset.issue), row.dataset);
    row.querySelector('.issue-state').textContent = label;
    const list = groups.find(group => group.dataset.group === state).querySelector('ul');
    if (row.parentElement !== list) list.append(row);
  }
  for (const group of groups) {
    const count = group.querySelectorAll('[data-issue]').length;
    group.querySelector('.overview-count').textContent = count;
    group.hidden = !count && group.dataset.group === 'unknown';
  }
}

let refreshing = false;
export async function refreshAll(root, force = false, storage = null) {
  if (refreshing) return;
  refreshing = true;
  const rows = [...root.querySelectorAll('[data-issue]')];
  const buttons = [...root.querySelectorAll('.issue-refresh')];
  buttons.forEach(button => { button.disabled = true; });
  try {
    const results = await readIssues(rows.map(row => row.dataset.issue), { storage, force });
    const overview = root.querySelector('.issue-overview');
    if (overview) updateOverview(overview, results);
    for (const row of root.querySelectorAll('article [data-issue]')) {
      displayIssue(row, results.get(row.dataset.issue));
    }
    for (const group of root.querySelectorAll('article[data-chapter]')) {
      const urls = [...new Set([...group.querySelectorAll('[data-issue]')].map(row => row.dataset.issue))];
      group.querySelector('.chapter-status').textContent = issueSummary(urls.map(url => results.get(url)));
    }
  } finally {
    buttons.forEach(button => { button.disabled = false; });
    refreshing = false;
  }
}

if (typeof document !== 'undefined') {
  let storage = null;
  try { storage = window.sessionStorage; } catch { /* Private browsing may disable storage. */ }
  for (const button of document.querySelectorAll('.issue-refresh')) {
    button.hidden = false;
    button.addEventListener('click', () => refreshAll(document, true, storage));
  }
  refreshAll(document, false, storage);
}
