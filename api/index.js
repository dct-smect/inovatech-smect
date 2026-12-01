/* API do INOVATECH — Cloudflare Worker + D1 (SQLite) */

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Content-Type': 'application/json; charset=utf-8',
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: CORS });
}
function err(message, status = 400) {
  return json({ ok: false, error: message }, status);
}
function s(v) { return v == null ? null : String(v); }
function num(v) { return v == null || v === '' ? null : Number(v); }

function userRow(r) {
  return {
    id: r.id, name: r.name, username: r.username, role: r.role,
    email: r.email, is_active: !!r.is_active, last_login: r.last_login,
    avatar_url: r.avatar_url,
  };
}
function schoolRow(r) {
  return { id: r.id, name: r.name, is_active: !!r.is_active, created_at: r.created_at };
}
function recordRow(r) {
  let attachments = [], extra = [];
  try { attachments = JSON.parse(r.attachments || '[]'); } catch (e) {}
  try { extra = JSON.parse(r.extra_schools || '[]'); } catch (e) {}
  return {
    id: r.id, author_id: r.author_id, author_name: r.author_name,
    activity_date: r.activity_date, school_id: r.school_id, school_name: r.school_name,
    school_year: r.school_year, skill_id: r.skill_id,
    effectiveness_level: r.effectiveness_level, difficulty_nature: r.difficulty_nature,
    observations: r.observations, created_at: r.created_at,
    attachments, extra_schools: extra,
  };
}

async function getState(env) {
  const [u, sc, sk, rc, st] = await Promise.all([
    env.DB.prepare('SELECT * FROM users ORDER BY name').all(),
    env.DB.prepare('SELECT * FROM schools ORDER BY name').all(),
    env.DB.prepare('SELECT * FROM skills ORDER BY school_year, code').all(),
    env.DB.prepare('SELECT * FROM records ORDER BY created_at DESC').all(),
    env.DB.prepare('SELECT * FROM settings ORDER BY key').all(),
  ]);
  const settings = {};
  for (const row of st.results) settings[row.key] = row.value;
  return {
    users: u.results.map(userRow),
    schools: sc.results.map(schoolRow),
    skills: sk.results.map(r => ({
      id: r.id, code: r.code, description: r.description,
      axis: r.axis, school_year: r.school_year,
    })),
    records: rc.results.map(recordRow),
    settings,
  };
}

async function putState(request, env) {
  const body = await request.json();
  const users = body.users || [], schools = body.schools || [];
  const records = body.records || [], settings = body.settings || {};
  const passwords = body.passwords || {};

  const statements = [
    env.DB.prepare('DELETE FROM users'),
    env.DB.prepare('DELETE FROM schools'),
    env.DB.prepare('DELETE FROM records'),
    env.DB.prepare('DELETE FROM settings'),
  ];
  for (const u of users) {
    statements.push(env.DB.prepare(
      'INSERT INTO users (id,name,username,role,email,is_active,last_login,avatar_url,password) VALUES (?,?,?,?,?,?,?,?,?)'
    ).bind(s(u.id), s(u.name), s(u.username), s(u.role), s(u.email), u.is_active === false ? 0 : 1, s(u.last_login), s(u.avatar_url), s(passwords[u.username] || '123456')));
  }
  for (const x of schools) {
    statements.push(env.DB.prepare(
      'INSERT INTO schools (id,name,is_active,created_at) VALUES (?,?,?,?)'
    ).bind(s(x.id), s(x.name), x.is_active === false ? 0 : 1, s(x.created_at)));
  }
  for (const r of records) {
    statements.push(env.DB.prepare(
      'INSERT INTO records (id,author_id,author_name,activity_date,school_id,school_name,school_year,skill_id,effectiveness_level,difficulty_nature,observations,created_at,attachments,extra_schools) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)'
    ).bind(
      s(r.id), s(r.author_id), s(r.author_name), s(r.activity_date),
      s(r.school_id), s(r.school_name), num(r.school_year), s(r.skill_id),
      s(r.effectiveness_level), s(r.difficulty_nature), s(r.observations), s(r.created_at),
      JSON.stringify(r.attachments || []), JSON.stringify(r.extra_schools || [])
    ));
  }
  for (const [key, value] of Object.entries(settings)) {
    statements.push(env.DB.prepare('INSERT INTO settings (key,value) VALUES (?,?)').bind(s(key), s(value)));
  }
  await env.DB.batch(statements);
  return json({ ok: true, counts: { users: users.length, schools: schools.length, records: records.length } });
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') return new Response(null, { headers: CORS });
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method;

    try {
      if (path === '/api/health' && method === 'GET') return json({ ok: true, db: 'D1' });

      if (path === '/api/state') {
        if (method === 'GET') return json(await getState(env));
        if (method === 'PUT') return await putState(request, env);
      }

      if (path === '/api/login' && method === 'POST') {
        const b = await request.json();
        const username = String(b.username || '').trim();
        const row = await env.DB.prepare('SELECT * FROM users WHERE username = ?').bind(username).first();
        if (!row || row.is_active !== 1) return err('Usuário ou senha incorretos.', 401);
        if ((row.password || '123456') !== String(b.password || '')) return err('Usuário ou senha incorretos.', 401);
        await env.DB.prepare('UPDATE users SET last_login = ? WHERE id = ?').bind(new Date().toISOString(), row.id).run();
        return json({ ok: true, user: userRow(row) });
      }

      var recMatch = path.match(/^\/api\/records\/(.+)$/);
      if (recMatch && method === 'PUT') {
        var rid = decodeURIComponent(recMatch[1]);
        var b = await request.json();
        await env.DB.prepare(
          'UPDATE records SET author_id=?, author_name=?, activity_date=?, school_id=?, school_name=?, school_year=?, skill_id=?, effectiveness_level=?, difficulty_nature=?, observations=?, attachments=?, extra_schools=? WHERE id=?'
        ).bind(
          s(b.author_id), s(b.author_name), s(b.activity_date),
          s(b.school_id), s(b.school_name), num(b.school_year), s(b.skill_id),
          s(b.effectiveness_level), s(b.difficulty_nature), s(b.observations),
          JSON.stringify(b.attachments || []), JSON.stringify(b.extra_schools || []),
          rid
        ).run();
        return json({ ok: true, id: rid });
      }

      if (path === '/api/password' && method === 'POST') {
        const b = await request.json();
        const r = await env.DB.prepare('UPDATE users SET password = ? WHERE username = ?')
          .bind(String(b.newPassword || ''), String(b.username || '')).run();
        if (!r.success) return err('Não foi possível alterar a senha.', 500);
        return json({ ok: true });
      }

      return err('Endpoint não encontrado: ' + path, 404);
    } catch (e) {
      return err(e.message || String(e), 500);
    }
  },
};
