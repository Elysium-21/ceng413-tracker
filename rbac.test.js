const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const net = require('node:net');
const path = require('node:path');

// server.js listens as soon as it is loaded and does not export `app`,
// so the tests run it as a child process in in-memory mode.
let server;
let base;

function freePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.unref();
    srv.on('error', reject);
    srv.listen(0, '127.0.0.1', () => {
      const { port } = srv.address();
      srv.close(() => resolve(port));
    });
  });
}

async function waitForHealth(deadlineMs) {
  const end = Date.now() + deadlineMs;
  while (Date.now() < end) {
    try {
      const res = await fetch(`${base}/healthz`);
      if (res.ok) return;
    } catch {
      // server not listening yet
    }
    await new Promise(r => setTimeout(r, 100));
  }
  throw new Error('server did not become healthy');
}

function client() {
  let cookie = '';
  return async (method, url, body) => {
    const res = await fetch(base + url, {
      method,
      headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body)
    });
    const setCookie = res.headers.get('set-cookie');
    if (setCookie) cookie = setCookie.split(';')[0];
    const text = await res.text();
    return { status: res.status, body: text ? JSON.parse(text) : null };
  };
}

async function register(c, name, email, role) {
  const res = await c('POST', '/api/auth/register', { name, email, password: 'secret1', role });
  assert.equal(res.status, 201, JSON.stringify(res.body));
  return res.body.user;
}

test.before(async () => {
  const port = await freePort();
  base = `http://127.0.0.1:${port}`;
  const env = { ...process.env, PORT: String(port) };
  delete env.DATABASE_URL;
  server = spawn(process.execPath, [path.join(__dirname, 'server.js')], { env, stdio: 'ignore' });
  await waitForHealth(10000);
});

test.after(() => {
  if (server) server.kill('SIGTERM');
});

test('roles, permissions, requirement moves and security headers', async t => {
  const pm = client();
  const ba = client();
  const qa = client();

  await t.test('sign-up ignores the requested role; first account is PM, later ones are QA', async () => {
    const pmUser = await register(pm, 'Pm User', 'pm@example.com', 'QA');
    assert.equal(pmUser.role, 'PM');
    const baUser = await register(ba, 'Ba User', 'ba@example.com', 'PM');
    assert.equal(baUser.role, 'QA');
    const qaUser = await register(qa, 'Qa User', 'qa@example.com', 'PM');
    assert.equal(qaUser.role, 'QA');

    const forbidden = await qa('PATCH', `/api/users/${baUser.id}/role`, { role: 'BA' });
    assert.equal(forbidden.status, 403);
    assert.equal((await qa('GET', '/api/users')).status, 403);

    const promoted = await pm('PATCH', `/api/users/${baUser.id}/role`, { role: 'BA' });
    assert.equal(promoted.status, 200);
    assert.equal(promoted.body.role, 'BA');
    assert.equal((await ba('GET', '/api/auth/me')).body.user.role, 'BA');

    const lastPm = await pm('PATCH', `/api/users/${pmUser.id}/role`, { role: 'QA' });
    assert.equal(lastPm.status, 400);
    assert.equal((await pm('PATCH', `/api/users/${baUser.id}/role`, { role: 'ADMIN' })).status, 400);
  });

  const projA = await pm('POST', '/api/projects', { name: 'OkanBilet' });
  const projB = await pm('POST', '/api/projects', { name: 'Other project' });
  const epicA = await pm('POST', `/api/projects/${projA.body.id}/epics`, { title: 'Bilet alma', priority: 'High' });
  const epicA2 = await pm('POST', `/api/projects/${projA.body.id}/epics`, { title: 'Bilet iptali' });
  const epicB = await pm('POST', `/api/projects/${projB.body.id}/epics`, { title: 'Other epic' });
  const sprint = await pm('POST', `/api/projects/${projA.body.id}/sprints`, { name: 'Sprint 1' });
  assert.deepEqual(
    [projA.status, projB.status, epicA.status, epicA2.status, epicB.status, sprint.status],
    [201, 201, 201, 201, 201, 201]
  );

  await t.test('BA cannot manage projects, epics or sprints (403, Allowed: PM.)', async () => {
    const attempts = [
      await ba('POST', '/api/projects', { name: 'BA project' }),
      await ba('PUT', `/api/projects/${projA.body.id}`, { name: 'Renamed by BA' }),
      await ba('DELETE', `/api/epics/${epicA2.body.id}`),
      await ba('DELETE', `/api/sprints/${sprint.body.id}`)
    ];
    for (const res of attempts) {
      assert.equal(res.status, 403);
      assert.match(res.body.error, /Allowed: PM\.$/);
    }
  });

  await t.test('QA cannot delete a sprint or write a requirement', async () => {
    assert.equal((await qa('DELETE', `/api/sprints/${sprint.body.id}`)).status, 403);
    assert.equal((await qa('POST', `/api/epics/${epicA.body.id}/requirements`, { title: 'QA req' })).status, 403);
  });

  const req = await ba('POST', `/api/epics/${epicA.body.id}/requirements`, {
    title: 'Kontenjan dolunca bilet satılmamalı',
    acceptance_criteria: '101. bilet reddedilir'
  });

  await t.test('BA can write requirements', () => {
    assert.equal(req.status, 201);
  });

  await t.test('a requirement cannot move to another project or a missing epic', async () => {
    const crossProject = await ba('PUT', `/api/requirements/${req.body.id}`, { epic_id: epicB.body.id });
    assert.equal(crossProject.status, 400);
    const missing = await ba('PUT', `/api/requirements/${req.body.id}`, { epic_id: 999999 });
    assert.equal(missing.status, 400);
    const invalid = await ba('PUT', `/api/requirements/${req.body.id}`, { epic_id: 'abc' });
    assert.equal(invalid.status, 400);

    const ws = await pm('GET', `/api/projects/${projA.body.id}/workspace`);
    assert.deepEqual(ws.body.requirements.map(r => r.epic_id), [epicA.body.id]);

    const sameProject = await ba('PUT', `/api/requirements/${req.body.id}`, { epic_id: epicA2.body.id });
    assert.equal(sameProject.status, 200);
    assert.equal(sameProject.body.epic_id, epicA2.body.id);
  });

  await t.test('PM keeps full access to projects, epics and sprints', async () => {
    assert.equal((await pm('PUT', `/api/projects/${projB.body.id}`, { name: 'Renamed by PM' })).status, 200);
    assert.equal((await pm('DELETE', `/api/epics/${epicB.body.id}`)).status, 204);
    assert.equal((await pm('DELETE', `/api/sprints/${sprint.body.id}`)).status, 204);
  });

  await t.test('responses carry CSP and HSTS; the page has no inline script', async () => {
    for (const url of ['/healthz', '/', '/api/status']) {
      const res = await fetch(base + url);
      const csp = res.headers.get('content-security-policy') || '';
      assert.match(csp, /default-src 'self'/);
      assert.match(csp, /script-src 'self' https:\/\/static\.cloudflareinsights\.com;/);
      assert.doesNotMatch(csp, /script-src[^;]*'unsafe-inline'/);
      assert.match(res.headers.get('strict-transport-security') || '', /max-age=31536000/);
    }
    const html = await (await fetch(`${base}/`)).text();
    assert.match(html, /<script src="\/app\.js"><\/script>/);
    assert.doesNotMatch(html, /<script>/);
    assert.equal((await fetch(`${base}/app.js`)).status, 200);
  });
});
