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