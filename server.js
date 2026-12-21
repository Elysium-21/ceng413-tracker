const express = require('express');
const { Pool } = require('pg');
const path = require('path');
const crypto = require('crypto');
const { deriveTestStatus, deriveRequirementStatus } = require('./logic');

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

const PORT = process.env.PORT || 8080;
const MAX_TITLE_LEN = 200;
const MAX_DESC_LEN = 2000;
const MAX_STEP_LEN = 500;

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  // Cloudflare (in front of VibeHub) injects its Web Analytics beacon into HTML pages:
  // the script comes from static.cloudflareinsights.com and reports to cloudflareinsights.com.
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; " +
      "script-src 'self' https://static.cloudflareinsights.com; " +
      "connect-src 'self' https://cloudflareinsights.com; " +
      "style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'self'"
  );
  next();
});

app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Health checks (public, outside auth for VibeHub probes)
app.get('/healthz', (req, res) => res.status(200).send('OK'));
app.get('/readyz', (req, res) => res.status(200).send('OK'));

// Database setup (falls back to in-memory if DATABASE_URL is missing)
const useDb = Boolean(process.env.DATABASE_URL);
let dbReady = false;
let dbError = null;
const pool = useDb
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.PGSSLMODE === 'disable' ? false : { rejectUnauthorized: false }
    })
  : null;

const VALID_PRIORITIES = ['High', 'Medium', 'Low'];
const VALID_SPRINT_STATUSES = ['planned', 'active', 'completed'];
const VALID_STEP_STATUSES = ['pending', 'passed', 'failed'];
const VALID_ROLES = ['PM', 'BA', 'QA'];
// Self-registered accounts get this role; only a PM can change it afterwards.
const DEFAULT_SIGNUP_ROLE = 'QA';

const SESSION_COOKIE = 'sc_session';
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const memory = {
  users: [],
  sessions: new Map(),
  projects: [],
  epics: [],
  requirements: [],
  testCases: [],
  testSteps: [],
  sprints: [],
  sprintRequirements: [],
  auditLogs: [],
  nextIds: { user: 1, project: 1, epic: 1, req: 1, test: 1, step: 1, sprint: 1, log: 1 }
};

function parseId(value) {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : null;
}

function cleanStr(value, maxLen = MAX_DESC_LEN) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function fmtCode(prefix, num) {
  return `${prefix}-${String(num).padStart(3, '0')}`;
}

function actorLabel(user) {
  if (!user) return '';
  return `${user.name} (${user.role})`;
}

// --- PASSWORD & SESSION HELPERS ---
function hashPassword(secret) {
  return new Promise((resolve, reject) => {
    const salt = crypto.randomBytes(16).toString('hex');
    crypto.scrypt(secret, salt, 64, (err, derivedKey) => {
      if (err) return reject(err);
      resolve(`${salt}:${derivedKey.toString('hex')}`);
    });
  });
}

function verifyPassword(secret, storedHash) {
  return new Promise((resolve, reject) => {
    if (typeof secret !== 'string' || typeof storedHash !== 'string' || !storedHash.includes(':')) {
      return resolve(false);
    }
    const [salt, keyHex] = storedHash.split(':');
    if (!salt || !keyHex) return resolve(false);
    const expected = Buffer.from(keyHex, 'hex');
    if (!expected.length) return resolve(false);
    crypto.scrypt(secret, salt, expected.length, (err, derivedKey) => {
      if (err) return reject(err);
      if (expected.length !== derivedKey.length) return resolve(false);
      resolve(crypto.timingSafeEqual(expected, derivedKey));
    });
  });
}

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function parseCookies(header) {
  const out = {};
  if (!header || typeof header !== 'string') return out;
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (!key) continue;
    try {
      out[key] = decodeURIComponent(val);
    } catch {
      out[key] = val;
    }
  }
  return out;
}

function isSecureRequest(req) {
  const proto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase();
  return Boolean(req.secure || proto === 'https');
}

function setSessionCookie(req, res, token) {
  const maxAge = Math.floor(SESSION_TTL_MS / 1000);
  const parts = [
    `${SESSION_COOKIE}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAge}`
  ];
  if (isSecureRequest(req)) parts.push('Secure');
  res.setHeader('Set-Cookie', parts.join('; '));
}

function clearSessionCookie(req, res) {
  const parts = [
    `${SESSION_COOKIE}=`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    'Max-Age=0'
  ];
  if (isSecureRequest(req)) parts.push('Secure');
  res.setHeader('Set-Cookie', parts.join('; '));
}

function publicUser(u) {
  return { id: u.id, name: u.name, email: u.email, role: u.role };
}

async function countUsersWithRole(role) {
  if (!useDb) return memory.users.filter(u => u.role === role).length;
  const { rows } = await pool.query('SELECT COUNT(*)::int AS n FROM users WHERE role = $1', [role]);
  return rows[0].n;
}

async function createSession(userId) {
  const token = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  if (!useDb) {
    memory.sessions.set(tokenHash, { userId, expiresAt: expiresAt.getTime() });
  } else {
    await pool.query(
      'INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, $3)',
      [tokenHash, userId, expiresAt.toISOString()]
    );
  }
  return token;
}

async function deleteSession(token) {
  if (!token) return;
  const tokenHash = hashToken(token);
  if (!useDb) {
    memory.sessions.delete(tokenHash);
    return;
  }
  await pool.query('DELETE FROM sessions WHERE token_hash = $1', [tokenHash]);
}

async function getSessionUser(req) {
  const cookies = parseCookies(req.headers.cookie);
  const token = cookies[SESSION_COOKIE];
  if (!token) return null;
  const tokenHash = hashToken(token);

  if (!useDb) {
    const sess = memory.sessions.get(tokenHash);
    if (!sess) return null;
    if (sess.expiresAt <= Date.now()) {
      memory.sessions.delete(tokenHash);
      return null;
    }
    const u = memory.users.find(x => x.id === sess.userId);
    return u ? publicUser(u) : null;
  }

  const { rows } = await pool.query(
    `SELECT u.id, u.name, u.email, u.role, s.expires_at
     FROM sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = $1`,
    [tokenHash]
  );
  if (!rows.length) return null;
  if (new Date(rows[0].expires_at).getTime() <= Date.now()) {
    await pool.query('DELETE FROM sessions WHERE token_hash = $1', [tokenHash]);
    return null;
  }
  return publicUser(rows[0]);
}

async function requireAuth(req, res, next) {
  try {
    const user = await getSessionUser(req);
    if (!user) return res.status(401).json({ error: 'Authentication required.' });
    req.user = user;
    next();
  } catch (err) {
    console.error('Auth middleware error:', err.message);
    res.status(500).json({ error: 'Internal server error.' });
  }
}

function requireRole(...allowed) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'Authentication required.' });
    if (!allowed.includes(req.user.role)) {
      return res.status(403).json({
        error: `Forbidden: ${req.user.role} role cannot perform this action. Allowed: ${allowed.join(', ')}.`
      });
    }
    next();
  };
}

// --- DB INIT & MIGRATIONS ---
async function initDb() {
  if (!useDb) {
    console.log('DATABASE_URL not set: running in in-memory mode.');
    return;
  }
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        role TEXT NOT NULL DEFAULT 'PM',
        password_hash TEXT NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS sessions (
        token_hash TEXT PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        expires_at TIMESTAMPTZ NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS projects (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT DEFAULT '',
        archived BOOLEAN DEFAULT FALSE,
        created_by TEXT DEFAULT '',
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS epics (
        id SERIAL PRIMARY KEY,
        project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
        title TEXT NOT NULL,
        priority TEXT NOT NULL DEFAULT 'Medium',
        description TEXT DEFAULT '',
        created_by TEXT DEFAULT '',
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS requirements (
        id SERIAL PRIMARY KEY,
        epic_id INTEGER REFERENCES epics(id) ON DELETE CASCADE,
        title TEXT NOT NULL,
        acceptance_criteria TEXT DEFAULT '',
        created_by TEXT DEFAULT '',
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS test_cases (
        id SERIAL PRIMARY KEY,
        requirement_id INTEGER REFERENCES requirements(id) ON DELETE CASCADE,
        title TEXT NOT NULL,
        created_by TEXT DEFAULT '',
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS test_steps (
        id SERIAL PRIMARY KEY,
        test_case_id INTEGER REFERENCES test_cases(id) ON DELETE CASCADE,
        step_order INTEGER NOT NULL,
        instruction TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending'
      );
      CREATE TABLE IF NOT EXISTS sprints (
        id SERIAL PRIMARY KEY,
        project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
        name TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'planned',
        created_by TEXT DEFAULT '',
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS sprint_requirements (
        sprint_id INTEGER REFERENCES sprints(id) ON DELETE CASCADE,
        requirement_id INTEGER REFERENCES requirements(id) ON DELETE CASCADE,
        PRIMARY KEY (sprint_id, requirement_id)
      );
      CREATE TABLE IF NOT EXISTS audit_logs (
        id SERIAL PRIMARY KEY,
        project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
        entity TEXT NOT NULL,
        action TEXT NOT NULL,
        message TEXT NOT NULL,
        actor_name TEXT DEFAULT '',
        actor_role TEXT DEFAULT '',
        actor_email TEXT DEFAULT '',
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
      ALTER TABLE projects ADD COLUMN IF NOT EXISTS created_by TEXT DEFAULT '';
      ALTER TABLE epics ADD COLUMN IF NOT EXISTS created_by TEXT DEFAULT '';
      ALTER TABLE requirements ADD COLUMN IF NOT EXISTS created_by TEXT DEFAULT '';
      ALTER TABLE test_cases ADD COLUMN IF NOT EXISTS created_by TEXT DEFAULT '';
      ALTER TABLE sprints ADD COLUMN IF NOT EXISTS created_by TEXT DEFAULT '';
      ALTER TABLE audit_logs ADD COLUMN IF NOT EXISTS actor_name TEXT DEFAULT '';
      ALTER TABLE audit_logs ADD COLUMN IF NOT EXISTS actor_role TEXT DEFAULT '';
      ALTER TABLE audit_logs ADD COLUMN IF NOT EXISTS actor_email TEXT DEFAULT '';
    `);
    dbReady = true;
    dbError = null;
    console.log('PostgreSQL tables ready.');
  } catch (err) {
    dbReady = false;
    dbError = err.message;
    throw err;
  }
}

async function addLog(projectId, entity, action, message, user) {
  if (!projectId) return;
  const actor_name = user ? user.name : '';
  const actor_role = user ? user.role : '';
  const actor_email = user ? user.email : '';
  if (!useDb) {
    memory.auditLogs.unshift({
      id: memory.nextIds.log++,
      project_id: projectId,
      entity,
      action,
      message,
      actor_name,
      actor_role,
      actor_email,
      created_at: new Date().toISOString()
    });
    if (memory.auditLogs.length > 300) memory.auditLogs.length = 300;
    return;
  }
  await pool.query(
    `INSERT INTO audit_logs (project_id, entity, action, message, actor_name, actor_role, actor_email)
     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [projectId, entity, action, message, actor_name, actor_role, actor_email]
  );
}

async function getProjectIdForEpic(epicId) {
  if (!useDb) {
    const e = memory.epics.find(x => x.id === epicId);
    return e ? e.project_id : null;
  }
  const { rows } = await pool.query('SELECT project_id FROM epics WHERE id = $1', [epicId]);
  return rows.length ? rows[0].project_id : null;
}

async function getProjectIdForRequirement(reqId) {
  if (!useDb) {
    const r = memory.requirements.find(x => x.id === reqId);
    return r ? getProjectIdForEpic(r.epic_id) : null;
  }
  const { rows } = await pool.query(
    'SELECT e.project_id FROM requirements r JOIN epics e ON e.id = r.epic_id WHERE r.id = $1',
    [reqId]
  );
  return rows.length ? rows[0].project_id : null;
}

async function getProjectIdForTest(testId) {
  if (!useDb) {
    const t = memory.testCases.find(x => x.id === testId);
    return t ? getProjectIdForRequirement(t.requirement_id) : null;
  }
  const { rows } = await pool.query(
    `SELECT e.project_id FROM test_cases tc
     JOIN requirements r ON r.id = tc.requirement_id
     JOIN epics e ON e.id = r.epic_id
     WHERE tc.id = $1`,
    [testId]
  );
  return rows.length ? rows[0].project_id : null;
}

async function getWorkspace(projectId) {
  let project;
  let epics;
  let reqRows;
  let testRows = [];
  let stepRows = [];
  let sprintRows;
  let linkRows = [];
  let logs;

  if (!useDb) {
    project = memory.projects.find(p => p.id === projectId);
    if (!project) return null;
    epics = memory.epics.filter(e => e.project_id === projectId).sort((a, b) => a.id - b.id);
    const epicMap = new Map(epics.map(e => [e.id, e]));
    reqRows = memory.requirements
      .filter(r => epicMap.has(r.epic_id))
      .sort((a, b) => a.id - b.id)
      .map(r => ({
        ...r,
        epic_title: epicMap.get(r.epic_id).title,
        epic_priority: epicMap.get(r.epic_id).priority
      }));
    const reqIds = new Set(reqRows.map(r => r.id));
    testRows = memory.testCases.filter(t => reqIds.has(t.requirement_id)).sort((a, b) => a.id - b.id);
    const testIds = new Set(testRows.map(t => t.id));
    stepRows = memory.testSteps
      .filter(s => testIds.has(s.test_case_id))
      .sort((a, b) => (a.step_order - b.step_order) || (a.id - b.id));
    sprintRows = memory.sprints.filter(s => s.project_id === projectId).sort((a, b) => b.id - a.id);
    const sprintIds = new Set(sprintRows.map(s => s.id));
    linkRows = memory.sprintRequirements.filter(sr => sprintIds.has(sr.sprint_id));
    logs = memory.auditLogs.filter(l => l.project_id === projectId).slice(0, 100);
  } else {
    const pRes = await pool.query('SELECT * FROM projects WHERE id = $1', [projectId]);
    if (!pRes.rows.length) return null;
    project = pRes.rows[0];

    const eRes = await pool.query('SELECT * FROM epics WHERE project_id = $1 ORDER BY id ASC', [projectId]);
    epics = eRes.rows;

    const rRes = await pool.query(
      `SELECT r.*, e.title AS epic_title, e.priority AS epic_priority
       FROM requirements r
       JOIN epics e ON e.id = r.epic_id
       WHERE e.project_id = $1
       ORDER BY r.id ASC`,
      [projectId]
    );
    reqRows = rRes.rows;

    if (reqRows.length) {
      const reqIds = reqRows.map(r => r.id);
      const tRes = await pool.query(
        'SELECT * FROM test_cases WHERE requirement_id = ANY($1::int[]) ORDER BY id ASC',
        [reqIds]
      );
      testRows = tRes.rows;
    }

    if (testRows.length) {
      const testIds = testRows.map(t => t.id);
      const stRes = await pool.query(
        'SELECT * FROM test_steps WHERE test_case_id = ANY($1::int[]) ORDER BY step_order ASC, id ASC',
        [testIds]
      );
      stepRows = stRes.rows;
    }

    const spRes = await pool.query('SELECT * FROM sprints WHERE project_id = $1 ORDER BY id DESC', [projectId]);
    sprintRows = spRes.rows;

    const lkRes = await pool.query(
      `SELECT sr.sprint_id, sr.requirement_id
       FROM sprint_requirements sr
       JOIN sprints s ON s.id = sr.sprint_id
       WHERE s.project_id = $1`,
      [projectId]
    );
    linkRows = lkRes.rows;

    const lgRes = await pool.query(
      'SELECT * FROM audit_logs WHERE project_id = $1 ORDER BY id DESC LIMIT 100',
      [projectId]
    );
    logs = lgRes.rows;
  }

  const stepsByTest = new Map();
  for (const s of stepRows) {
    if (!stepsByTest.has(s.test_case_id)) stepsByTest.set(s.test_case_id, []);
    stepsByTest.get(s.test_case_id).push(s);
  }

  const testsByReq = new Map();
  testRows.forEach((t, idx) => {
    const steps = stepsByTest.get(t.id) || [];
    const derived = deriveTestStatus(steps);
    const hasExecuted = steps.some(s => s.status !== 'pending');
    const enriched = {
      ...t,
      code: fmtCode('TC', idx + 1),
      steps,
      derived_status: derived,
      run_state: hasExecuted ? derived : 'not_run'
    };
    if (!testsByReq.has(t.requirement_id)) testsByReq.set(t.requirement_id, []);
    testsByReq.get(t.requirement_id).push(enriched);
  });

  const epicReqCount = new Map();
  const requirements = reqRows.map((r, idx) => {
    const tests = testsByReq.get(r.id) || [];
    epicReqCount.set(r.epic_id, (epicReqCount.get(r.epic_id) || 0) + 1);
    return {
      ...r,
      code: fmtCode('REQ', idx + 1),
      tests,
      derived_status: deriveRequirementStatus(tests)
    };
  });

  const enrichedEpics = epics.map(e => ({
    ...e,
    requirement_count: epicReqCount.get(e.id) || 0
  }));

  const linksBySprint = new Map();
  for (const lk of linkRows) {
    if (!linksBySprint.has(lk.sprint_id)) linksBySprint.set(lk.sprint_id, []);
    linksBySprint.get(lk.sprint_id).push(lk.requirement_id);
  }

  const sprints = sprintRows.map(s => ({
    ...s,
    requirement_ids: linksBySprint.get(s.id) || []
  }));

  const total = requirements.length;
  const verified = requirements.filter(r => r.derived_status === 'verified').length;
  const failed = requirements.filter(r => r.derived_status === 'failed').length;
  const waiting = requirements.filter(r => r.derived_status === 'waiting').length;
  const withTests = requirements.filter(r => r.tests.length > 0).length;
  const coverage_pct = total === 0 ? 0 : Math.round((withTests / total) * 100);

  return {
    project,
    epics: enrichedEpics,
    requirements,
    sprints,
    logs,
    summary: {
      total_requirements: total,
      verified,
      failed,
      waiting,
      with_tests: withTests,
      coverage_pct
    }
  };
}

// --- PUBLIC STATUS ---
app.get('/api/status', (req, res) => {
  res.json({
    database: useDb ? (dbReady ? 'PostgreSQL' : 'PostgreSQL (Error)') : 'In-Memory',
    db_configured: useDb,
    db_ready: useDb ? dbReady : false,
    db_error: dbError ? 'Database connection failed' : null
  });
});

// --- AUTH ROUTES ---
app.get('/api/auth/me', async (req, res) => {
  try {
    const user = await getSessionUser(req);
    res.json({ user });
  } catch (err) {
    console.error('auth/me error:', err.message);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

app.post('/api/auth/register', async (req, res) => {
  const name = cleanStr(req.body.name, MAX_TITLE_LEN);
  const email = cleanStr(req.body.email, MAX_TITLE_LEN).toLowerCase();
  const rawSecret = typeof req.body.password === 'string' ? req.body.password : '';

  if (!name || name.length < 2) {
    return res.status(400).json({ error: 'Full name is required (min 2 chars).' });
  }
  if (!EMAIL_RE.test(email)) {
    return res.status(400).json({ error: 'A valid email address is required.' });
  }
  if (rawSecret.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  }

  try {
    // The requested role is ignored: the first account becomes PM while no PM exists,
    // everyone else starts as QA until a PM assigns another role.
    const role = (await countUsersWithRole('PM')) === 0 ? 'PM' : DEFAULT_SIGNUP_ROLE;
    const passwordHash = await hashPassword(rawSecret);
    let user;
    if (!useDb) {
      if (memory.users.some(u => u.email === email)) {
        return res.status(409).json({ error: 'An account with this email already exists.' });
      }
      user = {
        id: memory.nextIds.user++,
        name,
        email,
        role,
        password_hash: passwordHash,
        created_at: new Date().toISOString()
      };
      memory.users.push(user);
    } else {
      const { rows } = await pool.query(
        'INSERT INTO users (name, email, role, password_hash) VALUES ($1, $2, $3, $4) RETURNING id, name, email, role',
        [name, email, role, passwordHash]
      );
      user = rows[0];
    }

    const token = await createSession(user.id);
    setSessionCookie(req, res, token);
    res.status(201).json({ user: publicUser(user) });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }
    console.error('Register error:', err.message);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const email = cleanStr(req.body.email, MAX_TITLE_LEN).toLowerCase();
  const rawSecret = typeof req.body.password === 'string' ? req.body.password : '';
  if (!email || !rawSecret) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  try {
    let record;
    if (!useDb) {
      record = memory.users.find(u => u.email === email);
    } else {
      const { rows } = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
      record = rows[0];
    }
    if (!record) return res.status(401).json({ error: 'Invalid email or password.' });

    const valid = await verifyPassword(rawSecret, record.password_hash);
    if (!valid) return res.status(401).json({ error: 'Invalid email or password.' });

    const token = await createSession(record.id);
    setSessionCookie(req, res, token);
    res.json({ user: publicUser(record) });
  } catch (err) {
    console.error('Login error:', err.message);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

app.post('/api/auth/logout', async (req, res) => {
  try {
    const cookies = parseCookies(req.headers.cookie);
    await deleteSession(cookies[SESSION_COOKIE]);
    clearSessionCookie(req, res);
    res.status(204).end();
  } catch (err) {
    console.error('Logout error:', err.message);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// --- USERS & ROLES (PM only) ---
app.get('/api/users', requireAuth, requireRole('PM'), async (req, res) => {
  try {
    if (!useDb) {
      return res.json([...memory.users].sort((a, b) => a.id - b.id).map(publicUser));
    }
    const { rows } = await pool.query('SELECT id, name, email, role FROM users ORDER BY id ASC');
    res.json(rows.map(publicUser));
  } catch (err) {
    console.error('List users error:', err.message);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

app.patch('/api/users/:id/role', requireAuth, requireRole('PM'), async (req, res) => {
  const id = parseId(req.params.id);
  const role = req.body.role;
  if (!id) return res.status(400).json({ error: 'Invalid user ID.' });
  if (!VALID_ROLES.includes(role)) {
    return res.status(400).json({ error: `Role must be one of: ${VALID_ROLES.join(', ')}.` });
  }
  try {
    let target;
    if (!useDb) {
      target = memory.users.find(u => u.id === id);
    } else {
      const { rows } = await pool.query('SELECT id, name, email, role FROM users WHERE id = $1', [id]);
      target = rows[0];
    }
    if (!target) return res.status(404).json({ error: 'User not found.' });
    if (target.role === 'PM' && role !== 'PM' && (await countUsersWithRole('PM')) <= 1) {
      return res.status(400).json({ error: 'At least one PM is required.' });
    }
    if (!useDb) {
      target.role = role;
      return res.json(publicUser(target));
    }
    const { rows } = await pool.query(
      'UPDATE users SET role = $1 WHERE id = $2 RETURNING id, name, email, role',
      [role, id]
    );
    res.json(publicUser(rows[0]));
  } catch (err) {
    console.error('Update role error:', err.message);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// --- WORKSPACE ---
app.get('/api/projects/:projectId/workspace', requireAuth, async (req, res) => {
  const projectId = parseId(req.params.projectId);
  if (!projectId) return res.status(400).json({ error: 'Invalid project ID.' });
  try {
    const ws = await getWorkspace(projectId);
    if (!ws) return res.status(404).json({ error: 'Project not found.' });
    res.json(ws);
  } catch (err) {
    console.error('Workspace error:', err.message);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// --- PROJECTS ---
app.get('/api/projects', requireAuth, async (req, res) => {
  try {
    if (!useDb) {
      const sorted = [...memory.projects].sort((a, b) => (Number(a.archived) - Number(b.archived)) || (b.id - a.id));
      return res.json(sorted);
    }
    const { rows } = await pool.query('SELECT * FROM projects ORDER BY archived ASC, id DESC');
    res.json(rows);
  } catch (err) {
    console.error('List projects error:', err.message);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

app.post('/api/projects', requireAuth, requireRole('PM'), async (req, res) => {
  const name = cleanStr(req.body.name, MAX_TITLE_LEN);
  const description = cleanStr(req.body.description, MAX_DESC_LEN);
  if (!name) return res.status(400).json({ error: 'Project name is required.' });
  try {
    let project;
    const creator = actorLabel(req.user);
    if (!useDb) {
      project = {
        id: memory.nextIds.project++,
        name,
        description,
        archived: false,
        created_by: creator,
        created_at: new Date().toISOString()
      };
      memory.projects.unshift(project);
    } else {
      const { rows } = await pool.query(
        'INSERT INTO projects (name, description, created_by) VALUES ($1, $2, $3) RETURNING *',
        [name, description, creator]
      );
      project = rows[0];
    }
    await addLog(project.id, 'PROJECT', 'CREATED', project.name, req.user);
    res.status(201).json(project);
  } catch (err) {
    console.error('Create project error:', err.message);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

app.put('/api/projects/:id', requireAuth, async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid project ID.' });

  const hasName = req.body.name !== undefined;
  const hasDesc = req.body.description !== undefined;
  const hasArchived = req.body.archived !== undefined;

  if (hasArchived && req.user.role !== 'PM') {
    return res.status(403).json({ error: `Forbidden: ${req.user.role} role cannot archive or restore projects. Allowed: PM.` });
  }
  if ((hasName || hasDesc) && req.user.role !== 'PM') {
    return res.status(403).json({ error: `Forbidden: ${req.user.role} role cannot edit projects. Allowed: PM.` });
  }

  const name = hasName ? cleanStr(req.body.name, MAX_TITLE_LEN) : null;
  if (hasName && !name) return res.status(400).json({ error: 'Project name cannot be empty.' });
  const description = hasDesc ? cleanStr(req.body.description, MAX_DESC_LEN) : null;
  const archived = hasArchived ? Boolean(req.body.archived) : null;

  try {
    let project;
    if (!useDb) {
      project = memory.projects.find(x => x.id === id);
      if (!project) return res.status(404).json({ error: 'Project not found.' });
      if (hasName) project.name = name;
      if (hasDesc) project.description = description;
      if (hasArchived) project.archived = archived;
    } else {
      const { rows } = await pool.query(
        `UPDATE projects
         SET name = COALESCE($1, name),
             description = COALESCE($2, description),
             archived = COALESCE($3, archived)
         WHERE id = $4 RETURNING *`,
        [name, description, archived, id]
      );
      if (!rows.length) return res.status(404).json({ error: 'Project not found.' });
      project = rows[0];
    }
    await addLog(
      project.id,
      'PROJECT',
      hasArchived ? (archived ? 'ARCHIVED' : 'RESTORED') : 'UPDATED',
      project.name,
      req.user
    );
    res.json(project);
  } catch (err) {
    console.error('Update project error:', err.message);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// --- EPICS ---
app.post('/api/projects/:projectId/epics', requireAuth, requireRole('PM'), async (req, res) => {
  const projectId = parseId(req.params.projectId);
  const title = cleanStr(req.body.title, MAX_TITLE_LEN);
  const description = cleanStr(req.body.description, MAX_DESC_LEN);
  const priority = VALID_PRIORITIES.includes(req.body.priority) ? req.body.priority : 'Medium';
  if (!projectId || !title) return res.status(400).json({ error: 'Epic title is required.' });
  try {
    let epic;
    const creator = actorLabel(req.user);
    if (!useDb) {
      epic = {
        id: memory.nextIds.epic++,
        project_id: projectId,
        title,
        priority,
        description,
        created_by: creator,
        created_at: new Date().toISOString()
      };
      memory.epics.push(epic);
    } else {
      const { rows } = await pool.query(
        'INSERT INTO epics (project_id, title, priority, description, created_by) VALUES ($1, $2, $3, $4, $5) RETURNING *',
        [projectId, title, priority, description, creator]
      );
      epic = rows[0];
    }
    await addLog(projectId, 'EPIC', 'CREATED', `${epic.title} (${epic.priority})`, req.user);
    res.status(201).json(epic);
  } catch (err) {
    console.error('Create epic error:', err.message);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

app.put('/api/epics/:id', requireAuth, requireRole('PM'), async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid epic ID.' });
  const hasTitle = req.body.title !== undefined;
  const hasDesc = req.body.description !== undefined;
  const hasPrio = req.body.priority !== undefined;
  const title = hasTitle ? cleanStr(req.body.title, MAX_TITLE_LEN) : null;
  if (hasTitle && !title) return res.status(400).json({ error: 'Epic title cannot be empty.' });
  const description = hasDesc ? cleanStr(req.body.description, MAX_DESC_LEN) : null;
  const priority = hasPrio && VALID_PRIORITIES.includes(req.body.priority) ? req.body.priority : null;

  try {
    let epic;
    if (!useDb) {
      epic = memory.epics.find(x => x.id === id);
      if (!epic) return res.status(404).json({ error: 'Epic not found.' });
      if (hasTitle) epic.title = title;
      if (hasDesc) epic.description = description;
      if (priority) epic.priority = priority;
    } else {
      const { rows } = await pool.query(
        `UPDATE epics
         SET title = COALESCE($1, title),
             priority = COALESCE($2, priority),
             description = COALESCE($3, description)
         WHERE id = $4 RETURNING *`,
        [title, priority, description, id]
      );
      if (!rows.length) return res.status(404).json({ error: 'Epic not found.' });
      epic = rows[0];
    }
    await addLog(epic.project_id, 'EPIC', 'UPDATED', `${epic.title} (${epic.priority})`, req.user);
    res.json(epic);
  } catch (err) {
    console.error('Update epic error:', err.message);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

app.delete('/api/epics/:id', requireAuth, requireRole('PM'), async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid epic ID.' });
  try {
    if (!useDb) {
      const epic = memory.epics.find(x => x.id === id);
      if (!epic) return res.status(404).json({ error: 'Epic not found.' });
      const removedReqIds = new Set(memory.requirements.filter(r => r.epic_id === id).map(r => r.id));
      const removedTestIds = new Set(memory.testCases.filter(t => removedReqIds.has(t.requirement_id)).map(t => t.id));
      memory.testSteps = memory.testSteps.filter(s => !removedTestIds.has(s.test_case_id));
      memory.testCases = memory.testCases.filter(t => !removedReqIds.has(t.requirement_id));
      memory.sprintRequirements = memory.sprintRequirements.filter(sr => !removedReqIds.has(sr.requirement_id));
      memory.requirements = memory.requirements.filter(r => r.epic_id !== id);
      memory.epics = memory.epics.filter(e => e.id !== id);
      await addLog(epic.project_id, 'EPIC', 'DELETED', epic.title, req.user);
      return res.status(204).end();
    }
    const { rows } = await pool.query('DELETE FROM epics WHERE id = $1 RETURNING project_id, title', [id]);
    if (!rows.length) return res.status(404).json({ error: 'Epic not found.' });
    await addLog(rows[0].project_id, 'EPIC', 'DELETED', rows[0].title, req.user);
    res.status(204).end();
  } catch (err) {
    console.error('Delete epic error:', err.message);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// --- REQUIREMENTS ---
app.post('/api/epics/:epicId/requirements', requireAuth, requireRole('PM', 'BA'), async (req, res) => {
  const epicId = parseId(req.params.epicId);
  const title = cleanStr(req.body.title, MAX_TITLE_LEN);
  const acceptance_criteria = cleanStr(req.body.acceptance_criteria, MAX_DESC_LEN);
  if (!epicId || !title) return res.status(400).json({ error: 'Requirement title is required.' });
  try {
    const projectId = await getProjectIdForEpic(epicId);
    if (!projectId) return res.status(404).json({ error: 'Epic not found.' });
    let requirement;
    const creator = actorLabel(req.user);
    if (!useDb) {
      requirement = {
        id: memory.nextIds.req++,
        epic_id: epicId,
        title,
        acceptance_criteria,
        created_by: creator,
        created_at: new Date().toISOString()
      };
      memory.requirements.push(requirement);
    } else {
      const { rows } = await pool.query(
        'INSERT INTO requirements (epic_id, title, acceptance_criteria, created_by) VALUES ($1, $2, $3, $4) RETURNING *',
        [epicId, title, acceptance_criteria, creator]
      );
      requirement = rows[0];
    }
    await addLog(projectId, 'REQUIREMENT', 'CREATED', requirement.title, req.user);
    res.status(201).json(requirement);
  } catch (err) {
    console.error('Create requirement error:', err.message);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

app.put('/api/requirements/:id', requireAuth, requireRole('PM', 'BA'), async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid requirement ID.' });
  const hasTitle = req.body.title !== undefined;
  const hasCriteria = req.body.acceptance_criteria !== undefined;
  const hasEpic = req.body.epic_id !== undefined;
  const title = hasTitle ? cleanStr(req.body.title, MAX_TITLE_LEN) : null;
  if (hasTitle && !title) return res.status(400).json({ error: 'Title cannot be empty.' });
  const acceptance_criteria = hasCriteria ? cleanStr(req.body.acceptance_criteria, MAX_DESC_LEN) : null;
  const epicId = hasEpic ? parseId(req.body.epic_id) : null;
  if (hasEpic && !epicId) return res.status(400).json({ error: 'Invalid epic ID.' });

  try {
    if (hasEpic) {
      // A requirement may only move between epics of its own project.
      const currentProjectId = await getProjectIdForRequirement(id);
      if (!currentProjectId) return res.status(404).json({ error: 'Requirement not found.' });
      const targetProjectId = await getProjectIdForEpic(epicId);
      if (!targetProjectId) return res.status(400).json({ error: 'Target epic not found.' });
      if (targetProjectId !== currentProjectId) {
        return res.status(400).json({ error: 'Target epic belongs to a different project.' });
      }
    }
    let requirement;
    if (!useDb) {
      requirement = memory.requirements.find(x => x.id === id);
      if (!requirement) return res.status(404).json({ error: 'Requirement not found.' });
      if (hasTitle) requirement.title = title;
      if (hasCriteria) requirement.acceptance_criteria = acceptance_criteria;
      if (hasEpic) requirement.epic_id = epicId;
    } else {
      const { rows } = await pool.query(
        `UPDATE requirements
         SET epic_id = COALESCE($1, epic_id),
             title = COALESCE($2, title),
             acceptance_criteria = COALESCE($3, acceptance_criteria)
         WHERE id = $4 RETURNING *`,
        [epicId, title, acceptance_criteria, id]
      );
      if (!rows.length) return res.status(404).json({ error: 'Requirement not found.' });
      requirement = rows[0];
    }
    const projectId = await getProjectIdForEpic(requirement.epic_id);
    await addLog(projectId, 'REQUIREMENT', 'UPDATED', requirement.title, req.user);
    res.json(requirement);
  } catch (err) {
    console.error('Update requirement error:', err.message);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

app.delete('/api/requirements/:id', requireAuth, requireRole('PM', 'BA'), async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid requirement ID.' });
  try {
    const projectId = await getProjectIdForRequirement(id);
    if (!useDb) {
      const r = memory.requirements.find(x => x.id === id);
      if (!r) return res.status(404).json({ error: 'Requirement not found.' });
      const removedTestIds = new Set(memory.testCases.filter(t => t.requirement_id === id).map(t => t.id));
      memory.testSteps = memory.testSteps.filter(s => !removedTestIds.has(s.test_case_id));
      memory.testCases = memory.testCases.filter(t => t.requirement_id !== id);
      memory.sprintRequirements = memory.sprintRequirements.filter(sr => sr.requirement_id !== id);
      memory.requirements = memory.requirements.filter(x => x.id !== id);
      await addLog(projectId, 'REQUIREMENT', 'DELETED', r.title, req.user);
      return res.status(204).end();
    }
    const { rows } = await pool.query('DELETE FROM requirements WHERE id = $1 RETURNING title', [id]);
    if (!rows.length) return res.status(404).json({ error: 'Requirement not found.' });
    await addLog(projectId, 'REQUIREMENT', 'DELETED', rows[0].title, req.user);
    res.status(204).end();
  } catch (err) {
    console.error('Delete requirement error:', err.message);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// --- TEST CASES & STEPS ---
app.post('/api/requirements/:reqId/tests', requireAuth, requireRole('PM', 'BA', 'QA'), async (req, res) => {
  const reqId = parseId(req.params.reqId);
  const title = cleanStr(req.body.title, MAX_TITLE_LEN);
  const rawSteps = Array.isArray(req.body.steps) ? req.body.steps : [];
  const steps = rawSteps.map(s => cleanStr(s, MAX_STEP_LEN)).filter(Boolean);
  if (!reqId || !title) return res.status(400).json({ error: 'Test case title is required.' });
  if (steps.length === 0) {
    return res.status(400).json({ error: 'At least one test step is required.' });
  }
  try {
    const projectId = await getProjectIdForRequirement(reqId);
    if (!projectId) return res.status(404).json({ error: 'Requirement not found.' });

    let testCase;
    let createdSteps = [];
    const creator = actorLabel(req.user);
    if (!useDb) {
      testCase = {
        id: memory.nextIds.test++,
        requirement_id: reqId,
        title,
        created_by: creator,
        created_at: new Date().toISOString()
      };
      memory.testCases.push(testCase);
      createdSteps = steps.map((inst, idx) => {
        const s = {
          id: memory.nextIds.step++,
          test_case_id: testCase.id,
          step_order: idx + 1,
          instruction: inst,
          status: 'pending'
        };
        memory.testSteps.push(s);
        return s;
      });
    } else {
      const { rows } = await pool.query(
        'INSERT INTO test_cases (requirement_id, title, created_by) VALUES ($1, $2, $3) RETURNING *',
        [reqId, title, creator]
      );
      testCase = rows[0];
      for (let i = 0; i < steps.length; i++) {
        const { rows: sRows } = await pool.query(
          'INSERT INTO test_steps (test_case_id, step_order, instruction, status) VALUES ($1, $2, $3, $4) RETURNING *',
          [testCase.id, i + 1, steps[i], 'pending']
        );
        createdSteps.push(sRows[0]);
      }
    }
    await addLog(projectId, 'TEST_CASE', 'CREATED', `${testCase.title} (${createdSteps.length} steps)`, req.user);
    res.status(201).json({ ...testCase, steps: createdSteps });
  } catch (err) {
    console.error('Create test error:', err.message);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

app.post('/api/tests/:id/copy', requireAuth, requireRole('PM', 'BA', 'QA'), async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid test ID.' });
  try {
    const projectId = await getProjectIdForTest(id);
    if (!projectId) return res.status(404).json({ error: 'Test not found.' });

    let copy;
    let newSteps = [];
    const creator = actorLabel(req.user);
    if (!useDb) {
      const orig = memory.testCases.find(t => t.id === id);
      copy = {
        id: memory.nextIds.test++,
        requirement_id: orig.requirement_id,
        title: `${orig.title} (Copy)`.slice(0, MAX_TITLE_LEN),
        created_by: creator,
        created_at: new Date().toISOString()
      };
      memory.testCases.push(copy);
      const origSteps = memory.testSteps
        .filter(s => s.test_case_id === id)
        .sort((a, b) => a.step_order - b.step_order);
      newSteps = origSteps.map((s, idx) => {
        const ns = {
          id: memory.nextIds.step++,
          test_case_id: copy.id,
          step_order: idx + 1,
          instruction: s.instruction,
          status: 'pending'
        };
        memory.testSteps.push(ns);
        return ns;
      });
    } else {
      const { rows: origRows } = await pool.query('SELECT * FROM test_cases WHERE id = $1', [id]);
      const orig = origRows[0];
      const { rows: copyRows } = await pool.query(
        'INSERT INTO test_cases (requirement_id, title, created_by) VALUES ($1, $2, $3) RETURNING *',
        [orig.requirement_id, `${orig.title} (Copy)`.slice(0, MAX_TITLE_LEN), creator]
      );
      copy = copyRows[0];
      const { rows: origSteps } = await pool.query(
        'SELECT * FROM test_steps WHERE test_case_id = $1 ORDER BY step_order ASC, id ASC',
        [id]
      );
      for (const s of origSteps) {
        const { rows: nsRows } = await pool.query(
          'INSERT INTO test_steps (test_case_id, step_order, instruction, status) VALUES ($1, $2, $3, $4) RETURNING *',
          [copy.id, s.step_order, s.instruction, 'pending']
        );
        newSteps.push(nsRows[0]);
      }
    }
    await addLog(projectId, 'TEST_CASE', 'COPIED', copy.title, req.user);
    res.status(201).json({ ...copy, steps: newSteps });
  } catch (err) {
    console.error('Copy test error:', err.message);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

app.post('/api/tests/:id/reset', requireAuth, requireRole('PM', 'BA', 'QA'), async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid test ID.' });
  try {
    const projectId = await getProjectIdForTest(id);
    if (!projectId) return res.status(404).json({ error: 'Test not found.' });
    if (!useDb) {
      const orig = memory.testCases.find(t => t.id === id);
      memory.testSteps.filter(s => s.test_case_id === id).forEach(s => { s.status = 'pending'; });
      await addLog(projectId, 'TEST_RUN', 'RESET', `New run started for ${orig.title}`, req.user);
      return res.json({ ok: true });
    }
    const { rows } = await pool.query('SELECT title FROM test_cases WHERE id = $1', [id]);
    await pool.query("UPDATE test_steps SET status = 'pending' WHERE test_case_id = $1", [id]);
    await addLog(projectId, 'TEST_RUN', 'RESET', `New run started for ${rows[0].title}`, req.user);
    res.json({ ok: true });
  } catch (err) {
    console.error('Reset test error:', err.message);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

app.delete('/api/tests/:id', requireAuth, requireRole('PM', 'BA', 'QA'), async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid test ID.' });
  try {
    const projectId = await getProjectIdForTest(id);
    if (!projectId) return res.status(404).json({ error: 'Test not found.' });
    if (!useDb) {
      const orig = memory.testCases.find(t => t.id === id);
      if (!orig) return res.status(404).json({ error: 'Test not found.' });
      memory.testCases = memory.testCases.filter(t => t.id !== id);
      memory.testSteps = memory.testSteps.filter(s => s.test_case_id !== id);
      await addLog(projectId, 'TEST_CASE', 'DELETED', orig.title, req.user);
      return res.status(204).end();
    }
    const { rows } = await pool.query('DELETE FROM test_cases WHERE id = $1 RETURNING title', [id]);
    if (!rows.length) return res.status(404).json({ error: 'Test not found.' });
    await addLog(projectId, 'TEST_CASE', 'DELETED', rows[0].title, req.user);
    res.status(204).end();
  } catch (err) {
    console.error('Delete test error:', err.message);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// --- TEST STEP EXECUTION ---
app.patch('/api/steps/:id', requireAuth, requireRole('PM', 'BA', 'QA'), async (req, res) => {
  const id = parseId(req.params.id);
  const status = req.body.status;
  if (!id || !VALID_STEP_STATUSES.includes(status)) {
    return res.status(400).json({ error: 'Invalid step ID or status.' });
  }
  try {
    let step;
    let projectId;
    let testId;
    let reqId;

    if (!useDb) {
      step = memory.testSteps.find(s => s.id === id);
      if (!step) return res.status(404).json({ error: 'Step not found.' });
      step.status = status;
      const tc = memory.testCases.find(t => t.id === step.test_case_id);
      testId = tc ? tc.id : null;
      reqId = tc ? tc.requirement_id : null;
      projectId = reqId ? await getProjectIdForRequirement(reqId) : null;
    } else {
      const info = await pool.query(
        `SELECT tc.id AS test_id, r.id AS req_id, e.project_id
         FROM test_steps ts
         JOIN test_cases tc ON tc.id = ts.test_case_id
         JOIN requirements r ON r.id = tc.requirement_id
         JOIN epics e ON e.id = r.epic_id
         WHERE ts.id = $1`,
        [id]
      );
      if (!info.rows.length) return res.status(404).json({ error: 'Step not found.' });
      testId = info.rows[0].test_id;
      reqId = info.rows[0].req_id;
      projectId = info.rows[0].project_id;

      const { rows } = await pool.query(
        'UPDATE test_steps SET status = $1 WHERE id = $2 RETURNING *',
        [status, id]
      );
      step = rows[0];
    }

    if (projectId) {
      const ws = await getWorkspace(projectId);
      const reqObj = ws ? ws.requirements.find(r => r.id === reqId) : null;
      const tcObj = reqObj ? reqObj.tests.find(t => t.id === testId) : null;
      const action = status === 'passed' ? 'STEP_PASSED' : status === 'failed' ? 'STEP_FAILED' : 'STEP_RESET';
      const label = `${tcObj ? tcObj.code : 'TC'} Step ${step.step_order} -> ${status.toUpperCase()} (Req: ${(reqObj ? reqObj.derived_status : 'waiting').toUpperCase()})`;
      await addLog(projectId, 'TEST_RUN', action, label, req.user);
    }
    res.json(step);
  } catch (err) {
    console.error('Update step error:', err.message);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// --- SPRINTS ---
app.post('/api/projects/:projectId/sprints', requireAuth, requireRole('PM'), async (req, res) => {
  const projectId = parseId(req.params.projectId);
  const name = cleanStr(req.body.name, MAX_TITLE_LEN);
  const status = VALID_SPRINT_STATUSES.includes(req.body.status) ? req.body.status : 'active';
  if (!projectId || !name) return res.status(400).json({ error: 'Sprint name is required.' });
  try {
    let sprint;
    const creator = actorLabel(req.user);
    if (!useDb) {
      sprint = {
        id: memory.nextIds.sprint++,
        project_id: projectId,
        name,
        status,
        created_by: creator,
        created_at: new Date().toISOString()
      };
      memory.sprints.unshift(sprint);
    } else {
      const { rows } = await pool.query(
        'INSERT INTO sprints (project_id, name, status, created_by) VALUES ($1, $2, $3, $4) RETURNING *',
        [projectId, name, status, creator]
      );
      sprint = rows[0];
    }
    await addLog(projectId, 'SPRINT', 'CREATED', `${sprint.name} (${sprint.status})`, req.user);
    res.status(201).json({ ...sprint, requirement_ids: [] });
  } catch (err) {
    console.error('Create sprint error:', err.message);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

app.patch('/api/sprints/:id', requireAuth, requireRole('PM'), async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid sprint ID.' });
  const hasName = req.body.name !== undefined;
  const hasStatus = req.body.status !== undefined;
  const name = hasName ? cleanStr(req.body.name, MAX_TITLE_LEN) : null;
  if (hasName && !name) return res.status(400).json({ error: 'Sprint name cannot be empty.' });
  const status = hasStatus && VALID_SPRINT_STATUSES.includes(req.body.status) ? req.body.status : null;

  try {
    let sprint;
    if (!useDb) {
      sprint = memory.sprints.find(s => s.id === id);
      if (!sprint) return res.status(404).json({ error: 'Sprint not found.' });
      if (hasName) sprint.name = name;
      if (status) sprint.status = status;
    } else {
      const { rows } = await pool.query(
        `UPDATE sprints
         SET name = COALESCE($1, name),
             status = COALESCE($2, status)
         WHERE id = $3 RETURNING *`,
        [name, status, id]
      );
      if (!rows.length) return res.status(404).json({ error: 'Sprint not found.' });
      sprint = rows[0];
    }
    await addLog(sprint.project_id, 'SPRINT', 'UPDATED', `${sprint.name} -> ${sprint.status}`, req.user);
    res.json(sprint);
  } catch (err) {
    console.error('Update sprint error:', err.message);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

app.delete('/api/sprints/:id', requireAuth, requireRole('PM'), async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid sprint ID.' });
  try {
    if (!useDb) {
      const sprint = memory.sprints.find(s => s.id === id);
      if (!sprint) return res.status(404).json({ error: 'Sprint not found.' });
      memory.sprintRequirements = memory.sprintRequirements.filter(sr => sr.sprint_id !== id);
      memory.sprints = memory.sprints.filter(s => s.id !== id);
      await addLog(sprint.project_id, 'SPRINT', 'DELETED', sprint.name, req.user);
      return res.status(204).end();
    }
    const { rows } = await pool.query('DELETE FROM sprints WHERE id = $1 RETURNING project_id, name', [id]);
    if (!rows.length) return res.status(404).json({ error: 'Sprint not found.' });
    await addLog(rows[0].project_id, 'SPRINT', 'DELETED', rows[0].name, req.user);
    res.status(204).end();
  } catch (err) {
    console.error('Delete sprint error:', err.message);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

app.post('/api/sprints/:sprintId/requirements', requireAuth, requireRole('PM'), async (req, res) => {
  const sprintId = parseId(req.params.sprintId);
  const reqId = parseId(req.body.requirement_id);
  if (!sprintId || !reqId) return res.status(400).json({ error: 'Valid sprintId and requirement_id required.' });
  try {
    if (!useDb) {
      const sprint = memory.sprints.find(s => s.id === sprintId);
      const requirement = memory.requirements.find(r => r.id === reqId);
      if (!sprint || !requirement) return res.status(404).json({ error: 'Sprint or requirement not found.' });
      const reqProjectId = await getProjectIdForRequirement(reqId);
      if (reqProjectId !== sprint.project_id) {
        return res.status(400).json({ error: 'Requirement belongs to a different project.' });
      }
      const exists = memory.sprintRequirements.some(sr => sr.sprint_id === sprintId && sr.requirement_id === reqId);
      if (!exists) memory.sprintRequirements.push({ sprint_id: sprintId, requirement_id: reqId });
      await addLog(sprint.project_id, 'SPRINT', 'REQ_ADDED', `${requirement.title} -> ${sprint.name}`, req.user);
      return res.status(201).json({ ok: true });
    }
    const sp = await pool.query('SELECT project_id, name FROM sprints WHERE id = $1', [sprintId]);
    const rq = await pool.query(
      `SELECT r.title, e.project_id
       FROM requirements r
       JOIN epics e ON e.id = r.epic_id
       WHERE r.id = $1`,
      [reqId]
    );
    if (!sp.rows.length || !rq.rows.length) {
      return res.status(404).json({ error: 'Sprint or requirement not found.' });
    }
    if (sp.rows[0].project_id !== rq.rows[0].project_id) {
      return res.status(400).json({ error: 'Requirement belongs to a different project.' });
    }
    await pool.query(
      'INSERT INTO sprint_requirements (sprint_id, requirement_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
      [sprintId, reqId]
    );
    await addLog(sp.rows[0].project_id, 'SPRINT', 'REQ_ADDED', `${rq.rows[0].title} -> ${sp.rows[0].name}`, req.user);
    res.status(201).json({ ok: true });
  } catch (err) {
    console.error('Add sprint req error:', err.message);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

app.delete('/api/sprints/:sprintId/requirements/:reqId', requireAuth, requireRole('PM'), async (req, res) => {
  const sprintId = parseId(req.params.sprintId);
  const reqId = parseId(req.params.reqId);
  if (!sprintId || !reqId) return res.status(400).json({ error: 'Valid sprintId and requirement_id required.' });
  try {
    if (!useDb) {
      const sprint = memory.sprints.find(s => s.id === sprintId);
      memory.sprintRequirements = memory.sprintRequirements.filter(
        sr => !(sr.sprint_id === sprintId && sr.requirement_id === reqId)
      );
      if (sprint) await addLog(sprint.project_id, 'SPRINT', 'REQ_REMOVED', `REQ #${reqId} <- ${sprint.name}`, req.user);
      return res.status(204).end();
    }
    await pool.query('DELETE FROM sprint_requirements WHERE sprint_id = $1 AND requirement_id = $2', [sprintId, reqId]);
    const sp = await pool.query('SELECT project_id, name FROM sprints WHERE id = $1', [sprintId]);
    if (sp.rows.length) {
      await addLog(sp.rows[0].project_id, 'SPRINT', 'REQ_REMOVED', `REQ #${reqId} <- ${sp.rows[0].name}`, req.user);
    }
    res.status(204).end();
  } catch (err) {
    console.error('Remove sprint req error:', err.message);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// Always return JSON for unknown API routes and API errors
app.use('/api', (req, res) => {
  res.status(404).json({ error: `API route not found: ${req.method} ${req.originalUrl}` });
});

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (req.path.startsWith('/api/')) {
    console.error('Unhandled API error:', err.message);
    return res.status(err.status || 500).json({ error: err.message || 'Internal server error.' });
  }
  next(err);
});

initDb()
  .catch(err => console.error('DB init error:', err.message))
  .finally(() => {
    const server = app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
    process.on('SIGTERM', () => {
      server.close(() => {
        if (pool) pool.end().finally(() => process.exit(0));
        else process.exit(0);
      });
      setTimeout(() => process.exit(0), 20000).unref();
    });
  });