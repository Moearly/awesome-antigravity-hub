// 按标题创建或更新一条跟踪 Issue。没有 token 时不发请求。
export async function upsertIssueByTitle({ token, repository, title, body, fetchImpl = fetch }) {
  if (!token || !repository) return { ok: false, skipped: true };
  const headers = {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${token}`,
    'User-Agent': 'awesome-antigravity-hub',
  };
  const query = `repo:${repository} is:issue is:open in:title "${title}"`;
  const search = await fetchImpl(`https://api.github.com/search/issues?q=${encodeURIComponent(query)}`, {
    headers,
    signal: AbortSignal.timeout(10000),
  });
  if (!search.ok) return { ok: false, status: search.status };
  const found = (await search.json()).items?.find((issue) => issue.title === title);
  if (found) {
    const updated = await fetchImpl(`https://api.github.com/repos/${repository}/issues/${found.number}`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify({ body }),
      signal: AbortSignal.timeout(10000),
    });
    return { ok: updated.ok, number: found.number, status: updated.status };
  }
  const created = await fetchImpl(`https://api.github.com/repos/${repository}/issues`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ title, body }),
    signal: AbortSignal.timeout(10000),
  });
  const payload = created.ok ? await created.json() : null;
  return { ok: created.ok, number: payload?.number || null, status: created.status };
}

export async function commentOnIssue({ token, repository, number, body, fetchImpl = fetch }) {
  if (!token || !repository || !number) return { ok: false, skipped: true };
  const res = await fetchImpl(`https://api.github.com/repos/${repository}/issues/${number}/comments`, {
    method: 'POST',
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'User-Agent': 'awesome-antigravity-hub',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ body }),
    signal: AbortSignal.timeout(10000),
  });
  return { ok: res.ok, status: res.status };
}
