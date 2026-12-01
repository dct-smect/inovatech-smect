// Gera db/schema.sql e db/seed.sql a partir de data.js
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');

let src = fs.readFileSync(path.join(root, 'data.js'), 'utf8');
src = src.slice(src.indexOf('window.SEED = ') + 'window.SEED = '.length).trim().replace(/;\s*$/, '');
const seed = JSON.parse(src);

const q = v => "'" + String(v == null ? '' : v).replace(/'/g, "''") + "'";
const n = v => v == null ? 'NULL' : String(v);

const schema = `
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
`.trim() + '\n';

let sql = '-- Dados iniciais extraidos do app original\n';
sql += 'DELETE FROM users; DELETE FROM schools; DELETE FROM skills; DELETE FROM records; DELETE FROM settings;\n';
for (const u of seed.users) {
  sql += `INSERT INTO users (id,name,username,role,email,is_active,last_login,avatar_url,password) VALUES (${q(u.id)},${q(u.name)},${q(u.username)},${q(u.role)},${q(u.email)},${n(u.is_active ? 1 : 0)},${q(u.last_login)},${q(u.avatar_url)},'123456');\n`;
}
for (const s of seed.schools) {
  sql += `INSERT INTO schools (id,name,is_active,created_at) VALUES (${q(s.id)},${q(s.name)},${n(s.is_active ? 1 : 0)},${q(s.created_at)});\n`;
}
for (const s of seed.skills) {
  sql += `INSERT INTO skills (id,code,description,axis,school_year) VALUES (${q(s.id)},${q(s.code)},${q(s.description)},${q(s.axis)},${n(s.school_year)});\n`;
}
for (const r of seed.records) {
  sql += `INSERT INTO records (id,author_id,author_name,activity_date,school_id,school_name,school_year,skill_id,effectiveness_level,difficulty_nature,observations,created_at,attachments,extra_schools) VALUES (` +
    [q(r.id), q(r.author_id), q(r.author_name), q(r.activity_date), q(r.school_id), q(r.school_name), n(r.school_year), q(r.skill_id), q(r.effectiveness_level), q(r.difficulty_nature), q(r.observations), q(r.created_at), q(JSON.stringify(r.attachments || [])), q(JSON.stringify(r.extra_schools || []))].join(',') + ');\n';
}
for (const [key, value] of Object.entries(seed.settings)) {
  sql += `INSERT INTO settings (key,value) VALUES (${q(key)},${q(value)});\n`;
}

fs.mkdirSync(path.join(root, 'db'), { recursive: true });
fs.writeFileSync(path.join(root, 'db', 'schema.sql'), schema, 'utf8');
fs.writeFileSync(path.join(root, 'db', 'seed.sql'), sql, 'utf8');
console.log('SQL gerado:', Buffer.byteLength(schema) + Buffer.byteLength(sql), 'bytes');
