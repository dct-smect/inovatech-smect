CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  username TEXT NOT NULL UNIQUE,
  role TEXT,
  email TEXT,
  is_active INTEGER DEFAULT 1,
  last_login TEXT,
  avatar_url TEXT,
  password TEXT DEFAULT '123456'
);
CREATE TABLE IF NOT EXISTS schools (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  is_active INTEGER DEFAULT 1,
  created_at TEXT
);
CREATE TABLE IF NOT EXISTS skills (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL,
  description TEXT,
  axis TEXT,
  school_year INTEGER
);
CREATE TABLE IF NOT EXISTS records (
  id TEXT PRIMARY KEY,
  author_id TEXT,
  author_name TEXT,
  activity_date TEXT,
  school_id TEXT,
  school_name TEXT,
  school_year INTEGER,
  skill_id TEXT,
  effectiveness_level TEXT,
  difficulty_nature TEXT,
  observations TEXT,
  created_at TEXT,
  attachments TEXT DEFAULT '[]',
  extra_schools TEXT DEFAULT '[]'
);
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT
);
CREATE INDEX IF NOT EXISTS idx_records_date ON records(activity_date);
CREATE INDEX IF NOT EXISTS idx_records_school ON records(school_id);
CREATE INDEX IF NOT EXISTS idx_skills_year ON skills(school_year);
