const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

// ── helpers ──────────────────────────────────────────
function staffRowToObj(r) {
  return {
    id: r.id,
    pension: r.pension,
    name: r.name,
    gender: r.gender,
    dept: r.dept,
    hireYear: r.hire_year,
    jobType: r.job_type,
    phone: r.phone,
    carryType: r.carry_type,
    carryDays: Number(r.carry_days),
    annualLeave: Number(r.annual_leave),
    totalLeave: Number(r.total_leave),
    usedLeave: Number(r.used_leave),
    remainingLeave: Number(r.remaining_leave),
    maternity: Number(r.maternity),
    sick: Number(r.sick),
    note: r.note,
    createdBy: r.created_by,
    createdAt: r.created_at,
  };
}
function leaveRowToObj(r) {
  return {
    id: r.id,
    staffId: r.staff_id,
    staffName: r.staff_name,
    type: r.type,
    action: r.action,
    days: Number(r.days),
    reason: r.reason,
    date: r.leave_date,
    createdAt: Number(r.created_at),
    by: r.by_user,
  };
}
function accRowToObj(r) {
  return { id: r.id, username: r.username, password: r.password, role: r.role, fullName: r.full_name };
}
const genId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

// ── health check ─────────────────────────────────────
app.get('/', (req, res) => res.json({ ok: true, service: 'sinan-hr-backend' }));

// ── LOGIN ────────────────────────────────────────────
app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;
  try {
    const r = await pool.query(
      'SELECT * FROM accounts WHERE username=$1 AND password=$2',
      [username, password]
    );
    if (r.rows.length === 0) return res.status(401).json({ error: 'invalid credentials' });
    res.json(accRowToObj(r.rows[0]));
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'server error' });
  }
});

// ── ACCOUNTS ─────────────────────────────────────────
app.get('/api/accounts', async (req, res) => {
  try {
    const r = await pool.query('SELECT * FROM accounts ORDER BY full_name');
    res.json(r.rows.map(accRowToObj));
  } catch (e) { console.error(e); res.status(500).json({ error: 'server error' }); }
});

app.post('/api/accounts', async (req, res) => {
  const { username, password, role, fullName } = req.body;
  if (!username || !password || !fullName) return res.status(400).json({ error: 'missing fields' });
  try {
    const dup = await pool.query('SELECT 1 FROM accounts WHERE username=$1', [username]);
    if (dup.rows.length) return res.status(409).json({ error: 'username exists' });
    const id = genId();
    await pool.query(
      'INSERT INTO accounts (id, username, password, role, full_name) VALUES ($1,$2,$3,$4,$5)',
      [id, username, password, role || 'user', fullName]
    );
    res.json({ id, username, password, role: role || 'user', fullName });
  } catch (e) { console.error(e); res.status(500).json({ error: 'server error' }); }
});

app.delete('/api/accounts/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM accounts WHERE id=$1', [req.params.id]);
    res.json({ ok: true });
  } catch (e) { console.error(e); res.status(500).json({ error: 'server error' }); }
});

// ── STAFF ────────────────────────────────────────────
app.get('/api/staff', async (req, res) => {
  try {
    const r = await pool.query('SELECT * FROM staff ORDER BY name');
    res.json(r.rows.map(staffRowToObj));
  } catch (e) { console.error(e); res.status(500).json({ error: 'server error' }); }
});

// create or full update (upsert)
app.post('/api/staff', async (req, res) => {
  const s = req.body;
  const id = s.id || genId();
  try {
    const dup = await pool.query('SELECT 1 FROM staff WHERE pension=$1 AND id<>$2', [s.pension, id]);
    if (dup.rows.length) return res.status(409).json({ error: 'pension exists' });
    await pool.query(
      `INSERT INTO staff (id,pension,name,gender,dept,hire_year,job_type,phone,carry_type,
        carry_days,annual_leave,total_leave,used_leave,remaining_leave,maternity,sick,note,created_by,created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)
       ON CONFLICT (id) DO UPDATE SET
        pension=$2,name=$3,gender=$4,dept=$5,hire_year=$6,job_type=$7,phone=$8,carry_type=$9,
        carry_days=$10,annual_leave=$11,total_leave=$12,used_leave=$13,remaining_leave=$14,
        maternity=$15,sick=$16,note=$17`,
      [id, s.pension, s.name, s.gender, s.dept, s.hireYear, s.jobType, s.phone, s.carryType,
       s.carryDays || 0, s.annualLeave || 20, s.totalLeave || 0, s.usedLeave || 0, s.remainingLeave || 0,
       s.maternity || 0, s.sick || 0, s.note || '', s.createdBy, s.createdAt]
    );
    res.json({ id });
  } catch (e) { console.error(e); res.status(500).json({ error: 'server error' }); }
});

// partial update (used for applying leave)
app.patch('/api/staff/:id', async (req, res) => {
  const fields = req.body; // e.g. {usedLeave, remainingLeave} or {maternity} or {sick}
  const colMap = { usedLeave: 'used_leave', remainingLeave: 'remaining_leave', maternity: 'maternity', sick: 'sick' };
  const sets = [];
  const vals = [];
  let i = 1;
  for (const k in fields) {
    if (colMap[k]) { sets.push(`${colMap[k]}=$${i}`); vals.push(fields[k]); i++; }
  }
  if (!sets.length) return res.status(400).json({ error: 'no valid fields' });
  vals.push(req.params.id);
  try {
    await pool.query(`UPDATE staff SET ${sets.join(',')} WHERE id=$${i}`, vals);
    res.json({ ok: true });
  } catch (e) { console.error(e); res.status(500).json({ error: 'server error' }); }
});

app.delete('/api/staff/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM staff WHERE id=$1', [req.params.id]);
    res.json({ ok: true });
  } catch (e) { console.error(e); res.status(500).json({ error: 'server error' }); }
});

// ── LEAVE LOG ────────────────────────────────────────
app.get('/api/leave', async (req, res) => {
  try {
    const r = await pool.query('SELECT * FROM leave_log ORDER BY created_at DESC');
    res.json(r.rows.map(leaveRowToObj));
  } catch (e) { console.error(e); res.status(500).json({ error: 'server error' }); }
});

app.post('/api/leave', async (req, res) => {
  const l = req.body;
  const id = genId();
  try {
    await pool.query(
      `INSERT INTO leave_log (id,staff_id,staff_name,type,action,days,reason,leave_date,created_at,by_user)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
      [id, l.staffId, l.staffName, l.type, l.action, l.days, l.reason || '', l.date, Date.now(), l.by]
    );
    res.json({ id });
  } catch (e) { console.error(e); res.status(500).json({ error: 'server error' }); }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Sinan HR backend running on port ${PORT}`));
