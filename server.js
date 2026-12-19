const express = require('express');
const { Pool } = require('pg');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 8080;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Sağlık kontrolleri (VibeHub)
app.get('/healthz', (req, res) => res.status(200).send('OK'));
app.get('/readyz', (req, res) => res.status(200).send('OK'));

// Veritabanı kurulumu (DATABASE_URL yoksa geçici bellek kullanır)
const useDb = Boolean(process.env.DATABASE_URL);
const pool = useDb
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.PGSSLMODE === 'disable' ? false : { rejectUnauthorized: false }
    })
  : null;

const memory = { projects: [], epics: [], nextProjectId: 1, nextEpicId: 1 };

const { deriveTestStatus, deriveRequirementStatus } = require('./logic');

async function initDb() {
  if (!useDb) {
    console.log('DATABASE_URL yok: gecici bellek (in-memory) modunda calisiliyor.');
    return;
  }
  await pool.query(`
    CREATE TABLE IF NOT EXISTS projects (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT DEFAULT '',
      archived BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS epics (
      id SERIAL PRIMARY KEY,
      project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      priority TEXT NOT NULL DEFAULT 'Medium',
      description TEXT DEFAULT '',
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS requirements (
      id SERIAL PRIMARY KEY,
      epic_id INTEGER REFERENCES epics(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      acceptance_criteria TEXT DEFAULT '',
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS test_cases (
      id SERIAL PRIMARY KEY,
      requirement_id INTEGER REFERENCES requirements(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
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
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);
  console.log('PostgreSQL tablolari hazir.');
}

// --- 1. BLOK API: PROJELER (FR-01, FR-02, FR-03) ---
app.get('/api/projects', async (req, res) => {
  try {
    if (!useDb) return res.json(memory.projects);
    const { rows } = await pool.query('SELECT * FROM projects ORDER BY archived ASC, id DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/projects', async (req, res) => {
  const { name, description = '' } = req.body;
  if (!name || !name.trim()) return res.status(400).json({ error: 'Proje adi zorunludur.' });
  try {
    if (!useDb) {
      const p = { id: memory.nextProjectId++, name: name.trim(), description, archived: false, created_at: new Date().toISOString() };
      memory.projects.unshift(p);
      return res.status(201).json(p);
    }
    const { rows } = await pool.query(
      'INSERT INTO projects (name, description) VALUES ($1, $2) RETURNING *',
      [name.trim(), description]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/projects/:id', async (req, res) => {
  const id = Number(req.params.id);
  const { name, description, archived } = req.body;
  try {
    if (!useDb) {
      const p = memory.projects.find(x => x.id === id);
      if (!p) return res.status(404).json({ error: 'Proje bulunamadi.' });
      if (name !== undefined) p.name = name.trim();
      if (description !== undefined) p.description = description;
      if (archived !== undefined) p.archived = Boolean(archived);
      return res.json(p);
    }
    const { rows } = await pool.query(
      `UPDATE projects
       SET name = COALESCE($1, name),
           description = COALESCE($2, description),
           archived = COALESCE($3, archived)
       WHERE id = $4 RETURNING *`,
      [name !== undefined ? name.trim() : null, description ?? null, archived ?? null, id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Proje bulunamadi.' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- 1. BLOK API: EPİKLER (FR-04) ---
app.get('/api/projects/:projectId/epics', async (req, res) => {
  const projectId = Number(req.params.projectId);
  try {
    if (!useDb) return res.json(memory.epics.filter(e => e.project_id === projectId));
    const { rows } = await pool.query('SELECT * FROM epics WHERE project_id = $1 ORDER BY id DESC', [projectId]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/projects/:projectId/epics', async (req, res) => {
  const projectId = Number(req.params.projectId);
  const { title, priority = 'Medium', description = '' } = req.body;
  if (!title || !title.trim()) return res.status(400).json({ error: 'Epik basligi zorunludur.' });
  try {
    if (!useDb) {
      const e = { id: memory.nextEpicId++, project_id: projectId, title: title.trim(), priority, description, created_at: new Date().toISOString() };
      memory.epics.unshift(e);
      return res.status(201).json(e);
    }
    const { rows } = await pool.query(
      'INSERT INTO epics (project_id, title, priority, description) VALUES ($1, $2, $3, $4) RETURNING *',
      [projectId, title.trim(), priority, description]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/epics/:id', async (req, res) => {
  const id = Number(req.params.id);
  try {
    if (!useDb) {
      memory.epics = memory.epics.filter(e => e.id !== id);
      return res.status(204).end();
    }
    await pool.query('DELETE FROM epics WHERE id = $1', [id]);
    res.status(204).end();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- 2. BLOK API: GEREKSİNİMLER (FR-05 – FR-08) ---
if (!useDb) {
  memory.requirements = memory.requirements || [];
  memory.testCases = memory.testCases || [];
  memory.testSteps = memory.testSteps || [];
  memory.nextReqId = memory.nextReqId || 1;
  memory.nextTestId = memory.nextTestId || 1;
  memory.nextStepId = memory.nextStepId || 1;
}

app.get('/api/epics/:epicId/requirements', async (req, res) => {
  const epicId = Number(req.params.epicId);
  try {
    if (!useDb) return res.json(memory.requirements.filter(r => r.epic_id === epicId));
    const { rows } = await pool.query('SELECT * FROM requirements WHERE epic_id = $1 ORDER BY id DESC', [epicId]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/epics/:epicId/requirements', async (req, res) => {
  const epicId = Number(req.params.epicId);
  const { title, acceptance_criteria = '' } = req.body;
  if (!title || !title.trim()) return res.status(400).json({ error: 'Gereksinim basligi zorunludur.' });
  try {
    if (!useDb) {
      const r = { id: memory.nextReqId++, epic_id: epicId, title: title.trim(), acceptance_criteria, created_at: new Date().toISOString() };
      memory.requirements.unshift(r);
      return res.status(201).json(r);
    }
    const { rows } = await pool.query(
      'INSERT INTO requirements (epic_id, title, acceptance_criteria) VALUES ($1, $2, $3) RETURNING *',
      [epicId, title.trim(), acceptance_criteria]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/requirements/:id', async (req, res) => {
  const id = Number(req.params.id);
  try {
    if (!useDb) {
      memory.requirements = memory.requirements.filter(r => r.id !== id);
      return res.status(204).end();
    }
    await pool.query('DELETE FROM requirements WHERE id = $1', [id]);
    res.status(204).end();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- 3. BLOK API: TEST SENARYOLARI VE ADIMLARI (FR-09 – FR-13) ---
app.get('/api/requirements/:reqId/tests', async (req, res) => {
  const reqId = Number(req.params.reqId);
  try {
    if (!useDb) {
      const tests = memory.testCases
        .filter(t => t.requirement_id === reqId)
        .map(t => ({
          ...t,
          steps: memory.testSteps
            .filter(s => s.test_case_id === t.id)
            .sort((a, b) => a.step_order - b.step_order)
        }));
      return res.json(tests);
    }
    const { rows: tests } = await pool.query('SELECT * FROM test_cases WHERE requirement_id = $1 ORDER BY id DESC', [reqId]);
    for (const t of tests) {
      const { rows: steps } = await pool.query(
        'SELECT * FROM test_steps WHERE test_case_id = $1 ORDER BY step_order ASC',
        [t.id]
      );
      t.steps = steps;
    }
    res.json(tests);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/requirements/:reqId/tests', async (req, res) => {
  const reqId = Number(req.params.reqId);
  const { title, steps = [] } = req.body;
  if (!title || !title.trim()) return res.status(400).json({ error: 'Test basligi zorunludur.' });
  try {
    if (!useDb) {
      const t = { id: memory.nextTestId++, requirement_id: reqId, title: title.trim(), created_at: new Date().toISOString() };
      memory.testCases.unshift(t);
      const createdSteps = steps.map((inst, idx) => {
        const s = { id: memory.nextStepId++, test_case_id: t.id, step_order: idx + 1, instruction: String(inst).trim(), status: 'pending' };
        memory.testSteps.push(s);
        return s;
      });
      return res.status(201).json({ ...t, steps: createdSteps });
    }
    const { rows } = await pool.query(
      'INSERT INTO test_cases (requirement_id, title) VALUES ($1, $2) RETURNING *',
      [reqId, title.trim()]
    );
    const t = rows[0];
    const createdSteps = [];
    for (let i = 0; i < steps.length; i++) {
      const { rows: sRows } = await pool.query(
        'INSERT INTO test_steps (test_case_id, step_order, instruction, status) VALUES ($1, $2, $3, $4) RETURNING *',
        [t.id, i + 1, String(steps[i]).trim(), 'pending']
      );
      createdSteps.push(sRows[0]);
    }
    res.status(201).json({ ...t, steps: createdSteps });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/tests/:id/copy', async (req, res) => {
  const id = Number(req.params.id);
  try {
    if (!useDb) {
      const orig = memory.testCases.find(t => t.id === id);
      if (!orig) return res.status(404).json({ error: 'Test bulunamadi.' });
      const copy = { id: memory.nextTestId++, requirement_id: orig.requirement_id, title: orig.title + ' (Kopya)', created_at: new Date().toISOString() };
      memory.testCases.unshift(copy);
      const origSteps = memory.testSteps.filter(s => s.test_case_id === id).sort((a, b) => a.step_order - b.step_order);
      const newSteps = origSteps.map((s, idx) => {
        const ns = { id: memory.nextStepId++, test_case_id: copy.id, step_order: idx + 1, instruction: s.instruction, status: 'pending' };
        memory.testSteps.push(ns);
        return ns;
      });
      return res.status(201).json({ ...copy, steps: newSteps });
    }
    const { rows: origRows } = await pool.query('SELECT * FROM test_cases WHERE id = $1', [id]);
    if (!origRows.length) return res.status(404).json({ error: 'Test bulunamadi.' });
    const orig = origRows[0];
    const { rows: copyRows } = await pool.query(
      'INSERT INTO test_cases (requirement_id, title) VALUES ($1, $2) RETURNING *',
      [orig.requirement_id, orig.title + ' (Kopya)']
    );
    const copy = copyRows[0];
    const { rows: origSteps } = await pool.query('SELECT * FROM test_steps WHERE test_case_id = $1 ORDER BY step_order ASC', [id]);
    const newSteps = [];
    for (const s of origSteps) {
      const { rows: nsRows } = await pool.query(
        'INSERT INTO test_steps (test_case_id, step_order, instruction, status) VALUES ($1, $2, $3, $4) RETURNING *',
        [copy.id, s.step_order, s.instruction, 'pending']
      );
      newSteps.push(nsRows[0]);
    }
    res.status(201).json({ ...copy, steps: newSteps });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/tests/:id', async (req, res) => {
  const id = Number(req.params.id);
  try {
    if (!useDb) {
      memory.testCases = memory.testCases.filter(t => t.id !== id);
      memory.testSteps = memory.testSteps.filter(s => s.test_case_id !== id);
      return res.status(204).end();
    }
    await pool.query('DELETE FROM test_cases WHERE id = $1', [id]);
    res.status(204).end();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
// --- 4. & 5. BLOK API: ADIM KOŞUMU VE CANLI DURUM (FR-14 – FR-24) ---
app.patch('/api/steps/:id', async (req, res) => {
  const id = Number(req.params.id);
  const { status } = req.body;
  if (!['pending', 'passed', 'failed'].includes(status)) {
    return res.status(400).json({ error: 'Gecersiz durum.' });
  }
  try {
    if (!useDb) {
      const step = memory.testSteps.find(s => s.id === id);
      if (!step) return res.status(404).json({ error: 'Adim bulunamadi.' });
      step.status = status;
      return res.json(step);
    }
    const { rows } = await pool.query(
      'UPDATE test_steps SET status = $1 WHERE id = $2 RETURNING *',
      [status, id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Adim bulunamadi.' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/epics/:epicId/board', async (req, res) => {
  const epicId = Number(req.params.epicId);
  try {
    let reqs = [];
    if (!useDb) {
      reqs = memory.requirements.filter(r => r.epic_id === epicId).map(r => {
        const tests = memory.testCases
          .filter(t => t.requirement_id === r.id)
          .map(t => {
            const steps = memory.testSteps
              .filter(s => s.test_case_id === t.id)
              .sort((a, b) => a.step_order - b.step_order);
            return { ...t, steps, derived_status: deriveTestStatus(steps) };
          });
        return { ...r, tests, derived_status: deriveRequirementStatus(tests) };
      });
    } else {
      const { rows: reqRows } = await pool.query('SELECT * FROM requirements WHERE epic_id = $1 ORDER BY id DESC', [epicId]);
      for (const r of reqRows) {
        const { rows: testRows } = await pool.query('SELECT * FROM test_cases WHERE requirement_id = $1 ORDER BY id DESC', [r.id]);
        for (const t of testRows) {
          const { rows: stepRows } = await pool.query('SELECT * FROM test_steps WHERE test_case_id = $1 ORDER BY step_order ASC', [t.id]);
          t.steps = stepRows;
          t.derived_status = deriveTestStatus(stepRows);
        }
        r.tests = testRows;
        r.derived_status = deriveRequirementStatus(testRows);
        reqs.push(r);
      }
    }
    res.json(reqs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Durum bilgisi
app.get('/api/status', (req, res) => {
  res.json({ database: useDb ? 'PostgreSQL' : 'In-Memory' });
});

initDb()
  .catch(err => console.error('DB init hatasi:', err.message))
  .finally(() => {
    const server = app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
    process.on('SIGTERM', () => server.close(() => process.exit(0)));
  });