-- Sinan HR Leave System — Neon Postgres Schema
-- Neon Console -> SQL Editor ላይ ይህንን ሙሉውን ኮፒ አድርገው ይለጥፉ እና ያስኪዱ (Run)

CREATE TABLE IF NOT EXISTS accounts (
  id TEXT PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user',
  full_name TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS staff (
  id TEXT PRIMARY KEY,
  pension TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  gender TEXT,
  dept TEXT,
  hire_year TEXT,
  job_type TEXT,
  phone TEXT,
  carry_type TEXT,
  carry_days NUMERIC DEFAULT 0,
  annual_leave NUMERIC DEFAULT 20,
  total_leave NUMERIC DEFAULT 0,
  used_leave NUMERIC DEFAULT 0,
  remaining_leave NUMERIC DEFAULT 0,
  maternity NUMERIC DEFAULT 0,
  sick NUMERIC DEFAULT 0,
  note TEXT,
  created_by TEXT,
  created_at TEXT
);

CREATE TABLE IF NOT EXISTS leave_log (
  id TEXT PRIMARY KEY,
  staff_id TEXT REFERENCES staff(id) ON DELETE CASCADE,
  staff_name TEXT,
  type TEXT,
  action TEXT,
  days NUMERIC,
  reason TEXT,
  leave_date TEXT,
  created_at BIGINT,
  by_user TEXT
);

-- ነባሪ አካውንቶች (የመጀመሪያ መግቢያ፦ admin/admin123, user1/user123)
INSERT INTO accounts (id, username, password, role, full_name) VALUES
  ('a1', 'admin', 'admin123', 'admin', 'ዋና አስተዳዳሪ'),
  ('a2', 'user1', 'user123', 'user', 'ባለሙያ አንድ')
ON CONFLICT (id) DO NOTHING;
