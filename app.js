/* INOVATECH — aplicação do clone (sem backend, dados salvos no navegador) */
(function () {
  'use strict';

  var STORE_KEY = 'inovatech_clone_v1';
  var API = 'https://inovatech-api.dct-075.workers.dev';
  var seed = window.SEED;
  var S = loadState();
  var route = '';
  var recordFilters = { ano: '', eixo: '', nivel: '', escola: '', agente: '', busca: '' };
  var showFilters = false;
  var calMonth = new Date(2026, 11, 1);
  var skillListFilter = { ano: '', eixo: '' };
  var schoolSearch = '';
  var userSearch = '';
  var heicConverting = {}; // url -> true while converting

  /* ---------------- Estado ---------------- */
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function loadState() {
    var saved = {};
    try { saved = JSON.parse(localStorage.getItem(STORE_KEY) || '{}'); } catch (e) { saved = {}; }
    return {
      session: saved.session || null,
      users: saved.users || clone(seed.users),
      schools: saved.schools || clone(seed.schools),
      skills: saved.skills || clone(seed.skills),
      records: saved.records || clone(seed.records),
      settings: Object.assign({}, seed.settings, saved.settings || {}),
      axes: clone(seed.axes),
      passwords: saved.passwords || {},
    };
  }
  function saveState() {
    // Cache local + gravação no banco de dados (Cloudflare D1)
    localStorage.setItem(STORE_KEY, JSON.stringify(S));
    fetch(API + '/api/state', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        users: S.users, schools: S.schools, records: S.records,
        settings: S.settings, passwords: S.passwords,
      }),
    }).then(function (r) {
      if (!r.ok) toast('Atenção: não foi possível salvar no banco de dados.', 'err');
    }).catch(function () {
      toast('Atenção: sem conexão com o banco de dados.', 'err');
    });
  }
  function currentUser() {
    if (!S.session) return null;
    return S.users.find(function (u) { return u.username === S.session.username; }) || null;
  }

  /* ---------------- Utilidades ---------------- */
  function logoMark(st, extraClass) {
    var url = st.logo_url || '';
    return '<div class="mark ' + (extraClass || '') + '">' +
      (url ? '<img src="' + esc(url) + '" alt="' + esc(st.site_name || 'INOVATECH') + '" />' : 'IN') +
      '</div>';
  }
  function applyFavicon() {
    var link = document.getElementById('favicon');
    if (!link) return;
    var url = S.settings.favicon_url || 'assets/favicon.svg';
    link.href = url;
    if (/\.svg($|\?)/.test(url) || url.indexOf('data:image/svg') === 0) {
      link.type = 'image/svg+xml';
    } else {
      link.removeAttribute('type');
    }
  }
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fmtDate(v) {
    if (!v) return '—';
    var p = String(v).slice(0, 10).split('-');
    return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : String(v);
  }
  function yearLabel(n) { return n + 'º Ano'; }
  function uid() { return 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8); }
  function toast(msg, type) {
    var t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.className = 'toast ' + (type || '');
    t.hidden = false;
    clearTimeout(toast._timer);
    toast._timer = setTimeout(function () { t.hidden = true; }, 3200);
  }

  var P = {
    home: '<path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
    sparkles: '<path d="m12 3-1.5 4.5L6 9l4.5 1.5L12 15l1.5-4.5L18 9l-4.5-1.5z"/><path d="m19 15-.7 2.3L16 18l2.3.7L19 21l.7-2.3L22 18l-2.3-.7z"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h8"/>',
    folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 3h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    school: '<path d="m3 10 9-6 9 6-9 6z"/><path d="M5 11v7c0 1 3 3 7 3s7-2 7-3v-7M21 10v7"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1 1.55V21a2 2 0 1 1-4 0v-.09A1.7 1.7 0 0 0 8.96 19.4a1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.55-1H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.6 8.96a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-1.55V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1 1.55 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 19.4 9c.12.4.49.69.91.7H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.51 1z"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    filter: '<path d="M22 3H2l8 9.46V19l4 2v-8.54z"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/>',
    trash: '<path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>',
    chevL: '<path d="m15 18-6-6 6-6"/>',
    chevR: '<path d="m9 18 6-6-6-6"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5M12 3v12"/>',
    menu: '<path d="M3 12h18M3 6h18M3 18h18"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    chart: '<path d="M3 3v18h18"/><path d="m7 14 4-4 3 3 5-6"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',
    check: '<path d="m20 6-11 11-5-5"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  };
  function ic(name, size) {
    return '<svg width="' + (size || 17) + '" height="' + (size || 17) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[name] || '') + '</svg>';
  }

  function levelLabel(v) {
    return ({ plenamente: 'Plenamente', satisfatoriamente: 'Satisfatoriamente', parcialmente: 'Parcialmente', insatisfatoriamente: 'Insatisfatoriamente', nao_efetivada: 'Não Efetivada' })[v] || v || '—';
  }
  function levelBadge(v) { return '<span class="badge ' + esc(v) + '">' + esc(levelLabel(v)) + '</span>'; }
  function axisClass(axis) { return 'axis-' + String(axis || '').split(' ')[0].toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function axisBadge(axis) { return '<span class="badge ' + axisClass(axis) + '">' + esc(axis) + '</span>'; }
  function roleLabel(r) { return ({ administrador: 'Administrador', coordenador: 'Coordenador', assistente: 'Assistente', usuario: 'Agente' })[r] || r; }
  function skillById(id) { return S.skills.find(function (s) { return s.id === id; }); }
  function schoolById(id) { return S.schools.find(function (s) { return s.id === id; }); }
  function userById(id) { return S.users.find(function (u) { return u.id === id; }); }

  /* ---------------- Roteador ---------------- */
  function navigate(path) { location.hash = '#' + path; }
  function currentRoute() {
    var h = location.hash.replace(/^#/, '');
    return h || '/inicio';
  }
  function render() {
    route = currentRoute();
    applyFavicon();
    var app = document.getElementById('app');
    if (!S.session && route !== '/login') { location.hash = '#/login'; return; }
    if (S.session && (route === '/login' || route === '/')) { location.hash = '#/inicio'; return; }
    if (route === '/login') { app.innerHTML = loginPage(); bindLogin(); return; }
    app.innerHTML = shell(pageForRoute(route));
    bindPage();
    window.scrollTo(0, 0);
  }

  function pageForRoute(r) {
    if (r === '/inicio') return pageDashboard();
    if (r === '/curriculo') return pageCurriculo();
    if (r === '/habilidades') return pageHabilidades();
    if (r === '/calendario') return pageCalendario();
    if (r === '/recursos') return pageRecursos();
    if (r === '/perfil') return pagePerfil();
    if (r === '/admin/usuarios') return pageUsuarios();
    if (r === '/admin/escolas') return pageEscolas();
    if (r === '/admin/site') return pageSite();
    if (r === '/registros') return pageRegistros();
    if (r === '/registros/novo') return pageRecordForm(null);
    if (r.indexOf('/registros/editar/') === 0) return pageRecordForm(r.split('/').pop());
    if (r.indexOf('/registros/ver/') === 0) return pageRecordView(r.split('/').pop());
    return '<div class="card"><div class="empty">Página não encontrada. <a href="#/inicio">Voltar ao início</a></div></div>';
  }

  /* ---------------- Login ---------------- */
  function loginPage() {
    var st = S.settings;
    return '<div class="login-page">' +
      '<div class="login-brand">' +
        '<div class="login-logo">' + logoMark(st) + '<div><h1>' + esc(st.site_name || 'INOVATECH') + '</h1><p>Gestão Pedagógica</p></div></div>' +
        '<div class="tagline">Sistema de Gestão Pedagógica · Inovação e Tecnologia</div>' +
        '<div class="meta"><p>' + esc(st.site_subtitle || '') + '</p><p>Hortolândia — SP</p><p>Inovação e Tecnologia · 1º ao 9º Ano</p><p>Pensamento Computacional · Mundo Digital · Cultura Digital</p></div>' +
      '</div>' +
      '<div class="login-side"><div class="login-card">' +
        '<h2>Entrar no sistema</h2><p>Informe suas credenciais de acesso</p>' +
        '<form id="login-form">' +
          '<label for="login-user">Usuário</label><input id="login-user" name="username" autocomplete="username" required />' +
          '<label for="login-pass">Senha</label><div class="password-wrap"><input id="login-pass" name="password" type="password" autocomplete="current-password" required /><button type="button" data-act="toggle-pass" aria-label="Mostrar senha">' + ic('eye') + '</button></div>' +
          '<div class="error" id="login-error" hidden></div>' +
          '<button class="btn btn-primary" type="submit">Entrar</button>' +
        '</form>' +
        '<p class="login-hint">Esqueceu sua senha? Entre em contato com o administrador do sistema.</p>' +
      '</div></div></div>';
  }
  function bindLogin() {
    var f = document.getElementById('login-form');
    f.addEventListener('submit', async function (e) {
      e.preventDefault();
      var u = f.username.value.trim();
      var p = f.password.value;
      var err = document.getElementById('login-error');
      var ok = false;
      try {
        var res = await fetch(API + '/api/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: u, password: p }),
        });
        if (res.ok) {
          var data = await res.json();
          var local = S.users.find(function (x) { return x.username === u; });
          if (local) local.last_login = data.user.last_login;
          ok = true;
        }
      } catch (e2) {
        // Sem conexão: validação local de reserva
        var found = S.users.find(function (x) { return x.username === u && x.is_active !== false; });
        ok = !!(found && (S.passwords[u] || '123456') === p);
        if (ok) found.last_login = new Date().toISOString();
      }
      if (ok) {
        S.session = { username: u };
        saveState();
        location.hash = '#/inicio';
      } else {
        err.textContent = 'Usuário ou senha incorretos.';
        err.hidden = false;
      }
    });
  }

  /* ---------------- Casca ---------------- */
  function navLink(href, label, icon, active) {
    return '<a href="#' + href + '" class="' + (active ? 'active' : '') + '">' + ic(icon) + '<span>' + label + '</span></a>';
  }
  function shell(content) {
    var u = currentUser() || { name: 'Usuário', role: 'usuario' };
    var nav =
      navLink('/inicio', 'Início', 'home', route === '/inicio') +
      navLink('/curriculo', 'Currículo', 'book', route === '/curriculo') +
      navLink('/habilidades', 'Habilidades BNCC', 'sparkles', route === '/habilidades') +
      navLink('/calendario', 'Calendário', 'calendar', route === '/calendario') +
      navLink('/registros', 'Registros', 'file', route.indexOf('/registros') === 0) +
      navLink('/recursos', 'Recursos', 'folder', route === '/recursos') +
      navLink('/perfil', 'Perfil', 'user', route === '/perfil') +
      '<div class="nav-section">ADMINISTRAÇÃO</div>' +
      navLink('/admin/usuarios', 'Gerenciar Usuários', 'users', route === '/admin/usuarios') +
      navLink('/admin/escolas', 'Gerenciar Escolas', 'school', route === '/admin/escolas') +
      navLink('/admin/site', 'Gerenciar Site', 'settings', route === '/admin/site');
    return '<div class="shell">' +
      '<button class="btn btn-icon mobile-toggle" data-act="menu">' + ic('menu') + '</button>' +
      '<aside class="sidebar" id="sidebar">' +
        '<div class="sidebar-head">' + logoMark(S.settings) + '<div><strong>' + esc(S.settings.site_name || 'INOVATECH') + '</strong><small>Gestão Pedagógica</small></div></div>' +
        '<nav>' + nav + '</nav>' +
        '<div class="sidebar-user"><div class="avatar">' + esc((u.name || 'U').slice(0, 1).toUpperCase()) + '</div><div class="who"><strong>' + esc(u.name) + '</strong><small>' + esc(roleLabel(u.role)) + '</small></div></div>' +
        '<button class="logout" data-act="logout">' + ic('logout') + ' Sair</button>' +
      '</aside>' +
      '<main class="main"><div class="content">' + content + '</div></main>' +
      '</div>';
  }

  /* ---------------- Dashboard ---------------- */
  function pieSVG(counts) {
    var colors = { plenamente: '#15803d', satisfatoriamente: '#22c55e', parcialmente: '#f59e0b', insatisfatoriamente: '#ef4444', nao_efetivada: '#94a3b8' };
    var total = counts.reduce(function (a, c) { return a + c.v; }, 0);
    var angle = -Math.PI / 2;
    var parts = '';
    if (total > 0) {
      counts.forEach(function (c) {
        if (!c.v) return;
        var a0 = angle, a1 = angle + (2 * Math.PI * c.v / total);
        angle = a1;
        var large = (a1 - a0) > Math.PI ? 1 : 0;
        var x0 = 60 + 48 * Math.cos(a0), y0 = 60 + 48 * Math.sin(a0);
        var x1 = 60 + 48 * Math.cos(a1), y1 = 60 + 48 * Math.sin(a1);
        parts += '<path d="M60 60 L' + x0.toFixed(2) + ' ' + y0.toFixed(2) + ' A48 48 0 ' + large + ' 1 ' + x1.toFixed(2) + ' ' + y1.toFixed(2) + ' Z" fill="' + colors[c.k] + '"/>';
      });
    } else {
      parts = '<circle cx="60" cy="60" r="48" fill="#e2e8f0"/>';
    }
    return '<svg width="120" height="120" viewBox="0 0 120 120">' + parts + '<circle cx="60" cy="60" r="48" fill="none" stroke="#fff" stroke-width="2"/></svg>';
  }
  function barRow(label, value, max) {
    var pct = max ? Math.round(value / max * 100) : 0;
    return '<div class="bar-row"><div class="label" title="' + esc(label) + '">' + esc(label) + '</div><div class="bar-track"><div class="bar-fill" style="width:' + pct + '%"></div></div><div class="value">' + value + '</div></div>';
  }
  function pageDashboard() {
    var u = currentUser();
    var recs = S.records;
    var levels = ['plenamente', 'satisfatoriamente', 'parcialmente', 'insatisfatoriamente', 'nao_efetivada'];
    var counts = levels.map(function (k) { return { k: k, v: recs.filter(function (r) { return r.effectiveness_level === k; }).length }; });
    var axes = ['Pensamento Computacional', 'Mundo Digital', 'Cultura Digital'];
    var axisCounts = axes.map(function (a) {
      return { name: a, v: recs.filter(function (r) { var s = skillById(r.skill_id); return s && s.axis === a; }).length };
    });
    var axisMax = Math.max.apply(null, axisCounts.map(function (a) { return a.v; }).concat([1]));
    var bySchool = {};
    recs.forEach(function (r) { var n = r.school_name || '—'; bySchool[n] = (bySchool[n] || 0) + 1; });
    var schoolCounts = Object.keys(bySchool).map(function (k) { return { name: k, v: bySchool[k] }; }).sort(function (a, b) { return b.v - a.v; }).slice(0, 6);
    var schoolMax = Math.max.apply(null, schoolCounts.map(function (s) { return s.v; }).concat([1]));
    var coef = S.axes || seed.axes;
    return '<div class="page-head"><h1>Bem-vindo, ' + esc(u ? (u.name.split(' ')[0] || u.name) : 'Usuário') + '</h1><p>Sistema de Gestão Pedagógica · Inovação e Tecnologia</p></div>' +
      '<div class="section-row"><h2 class="section-title">Dashboard de Efetivação</h2><a class="btn btn-sm" href="#/registros">' + ic('file', 15) + ' Ver Todos os Registros</a></div>' +
      '<div class="grid grid-3">' +
        '<div class="card stat-card"><div class="stat-icon">' + ic('file', 22) + '</div><div><div class="stat-value">' + recs.length + '</div><div class="stat-label">Total de Registros</div></div></div>' +
        '<div class="card stat-card"><div class="stat-icon green">' + ic('chart', 22) + '</div><div><div class="stat-value">' + counts[0].v + '</div><div class="stat-label">Plenamente Efetivados</div></div></div>' +
        '<div class="card stat-card"><div class="stat-icon orange">' + ic('school', 22) + '</div><div><div class="stat-value">' + Object.keys(bySchool).length + '</div><div class="stat-label">Escolas com Registros</div></div></div>' +
      '</div>' +
      '<div class="grid grid-2 mt-16">' +
        '<div class="card"><div class="card-head">Efetivação das Habilidades</div><div class="card-body chart-body"><div class="pie-wrap">' + pieSVG(counts) + '<div class="legend">' + counts.map(function (c) { return '<div><span class="dot" style="background:' + ({ plenamente: '#15803d', satisfatoriamente: '#22c55e', parcialmente: '#f59e0b', insatisfatoriamente: '#ef4444', nao_efetivada: '#94a3b8' })[c.k] + '"></span>' + levelLabel(c.k) + ' (' + c.v + ')</div>'; }).join('') + '</div></div></div></div>' +
        '<div class="card"><div class="card-head">Registros por Eixo BNCC</div><div class="card-body chart-body">' + axisCounts.map(function (a) { return barRow(a.name === 'Pensamento Computacional' ? 'P.Computacional' : a.name, a.v, axisMax); }).join('') + '</div></div>' +
      '</div>' +
      '<div class="card mt-16"><div class="card-head">Registros por Escola</div><div class="card-body chart-body">' + schoolCounts.map(function (s) { return barRow(s.name, s.v, schoolMax); }).join('') + '</div></div>' +
      '<div class="section-row"><h2 class="section-title">Currículo de Inovação e Tecnologia</h2><a class="btn btn-sm" href="#/curriculo">' + ic('book', 15) + ' Ver Currículo Completo</a></div>' +
      '<div class="grid grid-3">' + coef.map(function (a) {
        return '<div class="axiscard ' + a.color + '">' + ic(a.color === 'blue' ? 'sparkles' : a.color === 'green' ? 'image' : 'users', 22) + '<h3>' + esc(a.name) + '</h3><p>' + esc(a.description) + '</p></div>';
      }).join('') + '</div>' +
      '<div class="section-title">Acesso Rápido</div>' +
      '<div class="grid grid-4">' +
        '<a class="quick-btn" href="#/registros/novo">' + ic('plus', 22) + 'Novo Registro</a>' +
        '<a class="quick-btn" href="#/registros">' + ic('file', 22) + 'Meus Registros</a>' +
        '<a class="quick-btn" href="#/habilidades">' + ic('sparkles', 22) + 'Habilidades BNCC</a>' +
        '<a class="quick-btn" href="#/calendario">' + ic('calendar', 22) + 'Calendário</a>' +
      '</div>';
  }

  /* ---------------- Currículo ---------------- */
  function pageCurriculo() {
    var grouped = {};
    S.skills.forEach(function (s) { (grouped[s.school_year] = grouped[s.school_year] || []).push(s); });
    function yearBlock(n) {
      var list = grouped[n] || [];
      return '<details class="year"><summary><span>' + yearLabel(n) + '</span><span class="muted small">' + list.length + ' habilidades · ' + ic('chevR', 14) + '</span></summary><div class="year-list">' +
        list.map(function (s) { return '<div class="year-item"><code>' + esc(s.code) + '</code><span>' + esc(s.description) + '</span>' + axisBadge(s.axis) + '</div>'; }).join('') + '</div></details>';
    }
    var axisCounts = S.axes.map(function (a) { return { a: a, n: S.skills.filter(function (s) { return s.axis === a.name; }).length }; });
    return '<div class="page-head"><h1>Currículo de Inovação e Tecnologia</h1><p>Ensino Fundamental · 1º ao 9º Ano · Alinhado à BNCC de Computação</p></div>' +
      '<div class="card"><div class="card-body"><strong>Base Normativa</strong><p class="muted mt-8 mb-0">Matriz Curricular da BNCC de Computação — organizada em três eixos complementares que estruturam a formação digital dos estudantes do Ensino Fundamental no município de Hortolândia.</p>' +
      '<div class="grid grid-3 mt-16">' + axisCounts.map(function (x) { return '<div class="card stat-card" style="box-shadow:none"><div class="stat-icon">' + ic('book', 20) + '</div><div><div class="stat-value">' + x.n + '</div><div class="stat-label">' + esc(x.a.name) + ' · 1º ao 9º ano</div></div></div>'; }).join('') + '</div></div></div>' +
      '<div class="section-title">Anos Iniciais</div><div class="stack">' + [1, 2, 3, 4, 5].map(yearBlock).join('') + '</div>' +
      '<div class="section-title">Anos Finais</div><div class="stack">' + [6, 7, 8, 9].map(yearBlock).join('') + '</div>';
  }

  /* ---------------- Habilidades ---------------- */
  function pageHabilidades() {
    var list = S.skills.filter(function (s) {
      return (!skillListFilter.ano || s.school_year === Number(skillListFilter.ano)) &&
        (!skillListFilter.eixo || s.axis === skillListFilter.eixo);
    });
    var years = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    var axes = S.axes.map(function (a) { return a.name; });
    return '<div class="page-head"><h1>Habilidades BNCC de Computação</h1><p>' + S.skills.length + ' habilidades · Ensino Fundamental 1º ao 9º ano</p></div>' +
      '<div class="card filter-panel"><div class="filter-grid">' +
        '<div class="field"><label>Todos os anos</label><select data-change="skill-ano"><option value="">Todos os anos</option>' + years.map(function (n) { return '<option value="' + n + '"' + (skillListFilter.ano == n ? ' selected' : '') + '>' + yearLabel(n) + '</option>'; }).join('') + '</select></div>' +
        '<div class="field"><label>Todos os eixos</label><select data-change="skill-eixo"><option value="">Todos os eixos</option>' + axes.map(function (a) { return '<option value="' + esc(a) + '"' + (skillListFilter.eixo === a ? ' selected' : '') + '>' + esc(a) + '</option>'; }).join('') + '</select></div>' +
        '<div class="field"><label>Resultados</label><div class="stat-label" style="padding-top:8px">' + list.length + ' resultado(s)</div></div>' +
      '</div></div>' +
      '<div class="grid grid-3">' + list.map(function (s) {
        return '<div class="card skill-card"><div class="spread"><span class="code">' + esc(s.code) + '</span><span class="badge year">' + yearLabel(s.school_year) + '</span></div><div class="desc">' + esc(s.description) + '</div><div>' + axisBadge(s.axis) + '</div></div>';
      }).join('') + '</div>' + (list.length ? '' : '<div class="card empty">Nenhuma habilidade encontrada com esses filtros.</div>');
  }

  /* ---------------- Calendário ---------------- */
  function pageCalendario() {
    var year = calMonth.getFullYear(), month = calMonth.getMonth();
    var first = new Date(year, month, 1);
    var startPad = first.getDay();
    var days = new Date(year, month + 1, 0).getDate();
    var monthName = first.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
    var today = new Date();
    var events = seed.calendarEvents;
    var cells = '';
    for (var i = 0; i < startPad; i++) cells += '<div class="cal-day"></div>';
    for (var d = 1; d <= days; d++) {
      var dateStr = year + '-' + String(month + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0');
      var evs = events.filter(function (e) { return e.date === dateStr; });
      var isToday = today.getFullYear() === year && today.getMonth() === month && today.getDate() === d;
      cells += '<div class="cal-day ' + (evs.length ? 'has-event' : '') + ' ' + (isToday ? 'today' : '') + '"><span class="num">' + d + '</span>' +
        evs.map(function (e) { return '<div class="cal-event ' + e.type + '" title="' + esc(e.label) + '">' + esc(e.label) + '</div>'; }).join('') + '</div>';
    }
    var monthEvents = events.filter(function (e) { var p = e.date.split('-'); return Number(p[0]) === year && Number(p[1]) === month + 1; });
    return '<div class="page-head"><h1>Calendário Escolar</h1><p>Ano letivo 2026 · Hortolândia</p></div>' +
      '<div class="grid" style="grid-template-columns:2fr 1fr">' +
        '<div class="card"><div class="card-head"><div class="spread"><span style="text-transform:capitalize">' + esc(monthName) + '</span><div class="row"><button class="btn btn-icon btn-sm" data-act="cal-prev">' + ic('chevL', 15) + '</button><button class="btn btn-icon btn-sm" data-act="cal-next">' + ic('chevR', 15) + '</button></div></div></div>' +
          '<div class="card-body"><div class="calendar-grid">' + ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(function (x) { return '<div class="cal-dow">' + x + '</div>'; }).join('') + cells + '</div></div></div>' +
        '<div class="stack"><div class="card"><div class="card-head">Eventos do Mês</div><div class="card-body">' + (monthEvents.length ? monthEvents.map(function (e) { return '<div class="event-item"><span class="event-date">' + e.date.slice(8) + '/' + e.date.slice(5, 7) + '</span><span>' + esc(e.label) + '</span></div>'; }).join('') : '<p class="muted small">Nenhum evento neste mês.</p>') + '</div></div>' +
        '<div class="card"><div class="card-head">Legenda</div><div class="card-body"><div class="event-item"><span class="cal-event school">&nbsp;</span> Início/Fim de Período</div><div class="event-item"><span class="cal-event holiday">&nbsp;</span> Feriado Nacional</div><div class="event-item"><span class="cal-event recess">&nbsp;</span> Recesso / Férias</div></div></div>' +
        '</div></div>';
  }

  /* ---------------- Registros ---------------- */
  function filteredRecords() {
    return S.records.filter(function (r) {
      var sk = skillById(r.skill_id) || {};
      if (recordFilters.ano && r.school_year !== Number(recordFilters.ano)) return false;
      if (recordFilters.eixo && sk.axis !== recordFilters.eixo) return false;
      if (recordFilters.nivel && r.effectiveness_level !== recordFilters.nivel) return false;
      if (recordFilters.escola && r.school_id !== recordFilters.escola) return false;
      if (recordFilters.agente && r.author_id !== recordFilters.agente) return false;
      if (recordFilters.busca) {
        var q = recordFilters.busca.toLowerCase();
        var txt = [sk.code, sk.description, r.author_name, r.school_name, r.observations].join(' ').toLowerCase();
        if (txt.indexOf(q) < 0) return false;
      }
      return true;
    });
  }
  function pageRegistros() {
    var list = filteredRecords();
    var years = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    var axes = S.axes.map(function (a) { return a.name; });
    var levels = ['plenamente', 'satisfatoriamente', 'parcialmente', 'insatisfatoriamente', 'nao_efetivada'];
    var filterPanel = showFilters ? '<div class="card filter-panel"><div class="filter-grid">' +
      '<div class="field"><label>Ano escolar</label><select data-change="rec-ano" data-key="ano"><option value="">Todos</option>' + years.map(function (n) { return '<option value="' + n + '"' + (recordFilters.ano == n ? ' selected' : '') + '>' + yearLabel(n) + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label>Eixo BNCC</label><select data-change="rec-eixo" data-key="eixo"><option value="">Todos</option>' + axes.map(function (a) { return '<option value="' + esc(a) + '"' + (recordFilters.eixo === a ? ' selected' : '') + '>' + esc(a) + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label>Nível de efetivação</label><select data-change="rec-nivel" data-key="nivel"><option value="">Todos</option>' + levels.map(function (l) { return '<option value="' + l + '"' + (recordFilters.nivel === l ? ' selected' : '') + '>' + levelLabel(l) + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label>Escola</label><select data-change="rec-escola" data-key="escola"><option value="">Todas</option>' + S.schools.map(function (s) { return '<option value="' + s.id + '"' + (recordFilters.escola === s.id ? ' selected' : '') + '>' + esc(s.name) + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label>Agente</label><select data-change="rec-agente" data-key="agente"><option value="">Todos</option>' + S.users.map(function (u) { return '<option value="' + u.id + '"' + (recordFilters.agente === u.id ? ' selected' : '') + '>' + esc(u.name) + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label>Buscar</label><input data-change="rec-busca" data-key="busca" value="' + esc(recordFilters.busca) + '" placeholder="Código, descrição, observação..." /></div>' +
      '</div><div class="row mt-8"><button class="btn btn-sm" data-act="clear-filters">Limpar filtros</button><span class="muted small">' + list.length + ' registro(s) encontrado(s)</span></div></div>' : '';
    return '<div class="page-head"><h1>Registros de Atividades</h1><p>' + S.records.length + ' registro(s) encontrado(s)</p></div>' +
      '<div class="row" style="margin-bottom:16px"><button class="btn" data-act="toggle-filters">' + ic('filter', 15) + ' Filtros</button><a class="btn btn-primary" href="#/registros/novo">' + ic('plus', 15) + ' Novo Registro</a></div>' +
      filterPanel +
      '<label class="checkbox-label" style="margin-bottom:12px"><input type="checkbox" data-act="select-all" /> Selecionar todos</label>' +
      '<div class="stack">' + (list.length ? list.map(function (r) {
        var sk = skillById(r.skill_id) || {};
        return '<div class="card record-card"><input type="checkbox" class="row-check" data-id="' + r.id + '" />' +
          '<div class="body"><div class="row"><span class="badge code">' + esc(sk.code || '—') + '</span>' + levelBadge(r.effectiveness_level) + '<span class="badge year">' + yearLabel(r.school_year) + '</span></div>' +
          '<p class="desc">' + esc(sk.description || '') + '</p>' +
          '<div class="meta"><span>' + esc(r.author_name || '—') + '</span><span>·</span><span>' + esc(r.school_name || '—') + '</span><span>·</span><span>' + fmtDate(r.activity_date) + '</span>' + ((r.attachments || []).length ? '<span>·</span><span>' + ic('file', 12) + ' ' + (r.attachments.length) + ' anexo(s)</span>' : '') + '</div>' +
          (r.observations ? '<div class="obs">' + esc(r.observations) + '</div>' : '') + '</div>' +
          '<div class="actions no-print"><button class="btn btn-icon btn-sm" title="Visualizar" data-act="rec-view" data-id="' + r.id + '">' + ic('eye', 15) + '</button>' +
          '<button class="btn btn-icon btn-sm" title="Editar" data-act="rec-edit" data-id="' + r.id + '">' + ic('edit', 15) + '</button>' +
          '<button class="btn btn-icon btn-sm" title="Exportar PDF" data-act="rec-pdf" data-id="' + r.id + '">' + ic('download', 15) + '</button>' +
          '<button class="btn btn-icon btn-sm btn-danger" title="Excluir" data-act="rec-del" data-id="' + r.id + '">' + ic('trash', 15) + '</button></div></div>';
      }).join('') : '<div class="card empty">Nenhum registro encontrado.</div>') + '</div>';
  }
  function options(list, value, labelFn, placeholder) {
    return '<option value="">' + esc(placeholder) + '</option>' + list.map(function (x) { return '<option value="' + esc(x.id) + '"' + (value === x.id ? ' selected' : '') + '>' + esc(labelFn(x)) + '</option>'; }).join('');
  }
  function pageRecordForm(id) {
    var r = id ? S.records.find(function (x) { return x.id === id; }) : null;
    if (id && !r) return '<div class="card empty">Registro não encontrado.</div>';
    var agents = S.users.filter(function (u) { return u.role !== 'administrador'; });
    var years = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    var levels = ['plenamente', 'satisfatoriamente', 'parcialmente', 'insatisfatoriamente', 'nao_efetivada'];
    var natures = [{ k: 'teoricas', l: 'Teóricas' }, { k: 'praticas', l: 'Práticas' }, { k: 'teoricas_e_praticas', l: 'Teóricas e Práticas' }, { k: 'nenhuma', l: 'Nenhuma' }];
    var skillsForYear = S.skills.filter(function (s) { return !r || s.school_year === r.school_year; });
    return '<div class="page-head"><h1>' + (r ? 'Editar Registro' : 'Novo Registro') + '</h1><p>Ficha de Acompanhamento Pedagógico</p></div>' +
      '<form id="record-form" data-id="' + (r ? r.id : '') + '"><div class="card"><div class="card-body">' +
      '<div class="form-section">IDENTIFICAÇÃO</div>' +
      '<div class="grid grid-2">' +
        '<div class="field"><label>Agente</label><select name="author_id">' + options(agents, r && r.author_id, function (u) { return u.name; }, 'Selecione o agente') + '</select></div>' +
        '<div class="field"><label>Data da Atividade <span class="req">*</span></label><input type="date" name="activity_date" value="' + esc(r ? r.activity_date : new Date().toISOString().slice(0, 10)) + '" required /></div>' +
      '</div>' +
      '<div class="field"><label>Unidade(s) Escolar(es) <span class="req">*</span></label><select name="school_ids" multiple required size="6">' + S.schools.map(function (s) {
        var sel = r && (r.school_id === s.id || (r.extra_schools || []).indexOf(s.name) >= 0);
        return '<option value="' + s.id + '"' + (sel ? ' selected' : '') + '>' + esc(s.name) + '</option>';
      }).join('') + '</select><span class="hint">Selecione uma ou mais escolas (Ctrl/Cmd + clique).</span></div>' +
      '<div class="field"><label>Ano Escolar <span class="req">*</span></label><select name="school_year" id="rec-year" required><option value="">Selecione o ano</option>' + years.map(function (n) { return '<option value="' + n + '"' + (r && r.school_year === n ? ' selected' : '') + '>' + yearLabel(n) + '</option>'; }).join('') + '</select></div>' +
      '<div class="form-section">CURRÍCULO</div>' +
      '<div class="field"><label>Habilidade BNCC <span class="req">*</span></label><select name="skill_id" id="rec-skill" required><option value="">' + (r ? 'Selecione a habilidade' : 'Selecione o ano escolar primeiro') + '</option>' + skillsForYear.map(function (s) { return '<option value="' + s.id + '"' + (r && r.skill_id === s.id ? ' selected' : '') + '>' + esc(s.code) + ' — ' + esc(s.description) + '</option>'; }).join('') + '</select></div>' +
      '<div class="form-section">ACOMPANHAMENTO</div>' +
      '<div class="grid grid-2">' +
        '<div class="field"><label>Nível de Efetivação <span class="req">*</span></label><select name="effectiveness_level" required><option value="">Selecione o nível</option>' + levels.map(function (l) { return '<option value="' + l + '"' + (r && r.effectiveness_level === l ? ' selected' : '') + '>' + levelLabel(l) + '</option>'; }).join('') + '</select></div>' +
        '<div class="field"><label>Natureza das Dificuldades <span class="req">*</span></label><select name="difficulty_nature" required><option value="">Selecione a natureza</option>' + natures.map(function (n) { return '<option value="' + n.k + '"' + (r && r.difficulty_nature === n.k ? ' selected' : '') + '>' + n.l + '</option>'; }).join('') + '</select></div>' +
      '</div>' +
      '<div class="field"><label>Observações Complementares</label><textarea name="observations" rows="4" placeholder="Descreva as atividades, resultados e dificuldades observadas...">' + esc(r ? r.observations : '') + '</textarea></div>' +
      '<div class="form-section">EVIDÊNCIAS</div>' +
      '<div class="field"><label>Anexos</label><input type="file" name="attachments" multiple /><span class="hint">Tamanho máximo por arquivo: ' + esc(S.settings.max_upload_mb || '20') + ' MB · PDF, imagens, vídeos e documentos Office. Os arquivos são apenas simulados neste clone.</span></div>' +
      '</div></div>' +
      '<div class="form-actions"><a class="btn" href="#/registros">Cancelar</a><button class="btn btn-primary" type="submit">' + (r ? 'Salvar Alterações' : 'Criar Registro') + '</button></div></form>';
  }
  async function convertOneHeic(att) {
    if (!att || !att.file_url) return false;
    if (att.file_url.indexOf('data:') === 0) return false;
    if (!/\.heic(\?|$)/i.test(att.file_url)) return false;
    if (typeof heic2any !== 'function') return false;
    try {
      var res = await fetch(att.file_url);
      var blob = await res.blob();
      var converted = await heic2any({ blob: blob, toType: 'image/jpeg', quality: 0.85 });
      var reader = new FileReader();
      var dataUrl = await new Promise(function (resolve, reject) {
        reader.onload = function () { resolve(reader.result); };
        reader.onerror = function () { reject(new Error('read failed')); };
        reader.readAsDataURL(converted);
      });
      att.file_url = dataUrl;
      att.file_name = String(att.file_name || 'imagem').replace(/\.heic$/i, '.jpg');
      att.file_type = 'imagem';
      return true;
    } catch (e) {
      console.warn('Falha ao converter HEIC:', e);
      return false;
    }
  }
  async function convertHeicAttachment(att, record) {
    if (heicConverting[att.file_url]) return;
    heicConverting[att.file_url] = true;
    var ok = await convertOneHeic(att);
    delete heicConverting[att.file_url];
    if (ok) {
      // Grava apenas este registro no banco (mais leve que salvar tudo)
      try {
        await fetch(API + '/api/records/' + encodeURIComponent(record.id), {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(record),
        });
      } catch (e) {}
      localStorage.setItem(STORE_KEY, JSON.stringify(S));
      render();
    }
  }
  async function convertAllHeic() {
    if (typeof heic2any !== 'function') return;
    var count = 0;
    for (var i = 0; i < S.records.length; i++) {
      var rec = S.records[i];
      if (!rec.attachments) continue;
      var changed = false;
      for (var j = 0; j < rec.attachments.length; j++) {
        var a = rec.attachments[j];
        if (a.file_url && a.file_url.indexOf('data:') !== 0 && /\.heic(\?|$)/i.test(a.file_url)) {
          var ok = await convertOneHeic(a);
          if (ok) { changed = true; count++; }
        }
      }
      if (changed) {
        try {
          await fetch(API + '/api/records/' + encodeURIComponent(rec.id), {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(rec),
          });
        } catch (e) {}
      }
    }
    if (count > 0) {
      localStorage.setItem(STORE_KEY, JSON.stringify(S));
      render();
      toast(count + ' imagem(ns) HEIC convertida(s) para JPG.', 'ok');
    }
  }
  function isImageFile(name, url) {
    var n = String(name || url || '').toLowerCase();
    return /\.(jpe?g|png|gif|webp|svg)(\?|$)/.test(n);
  }
  function attachmentView(a) {
    var url = a.file_url || '';
    var name = esc(a.file_name || 'arquivo');
    var link = url
      ? '<a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer" download="' + esc(a.file_name) + '" class="btn btn-sm">' + ic('download', 13) + ' Baixar / Abrir</a>'
      : '<span class="muted small">(arquivo não disponível)</span>';
    var preview;
    if (url && isImageFile(a.file_name, url)) {
      preview = '<a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer"><img src="' + esc(url) + '" alt="' + esc(a.file_name) + '" class="att-img" /></a>';
    } else if (url && /\.heic(\?|$)/i.test(url)) {
      preview = '<div class="row" style="gap:8px"><span style="color:var(--primary)">' + ic('file', 24) + '</span><span class="small muted">Convertendo imagem HEIC para JPG...</span></div>';
    } else {
      var typeLabel = (a.file_type === 'imagem') ? 'Imagem' : (a.file_type || 'arquivo');
      preview = '<div class="row" style="gap:8px"><span style="color:var(--primary)">' + ic('file', 24) + '</span><span class="small muted">' + esc(typeLabel) + '</span></div>';
    }
    return '<div class="att-card">' + preview + '<div class="row" style="justify-content:space-between;gap:8px"><span class="small muted" style="word-break:break-all">' + name + '</span>' + link + '</div></div>';
  }
  function pageRecordView(id) {
    var r = S.records.find(function (x) { return x.id === id; });
    if (!r) return '<div class="card empty">Registro não encontrado.</div>';
    var sk = skillById(r.skill_id) || {};
    var nature = ({ teoricas: 'Teóricas', praticas: 'Práticas', teoricas_e_praticas: 'Teóricas e Práticas', nenhuma: 'Nenhuma' })[r.difficulty_nature] || r.difficulty_nature || '—';
    var _html = '<div class="page-head"><h1>Detalhes do Registro</h1><p>Ficha de Acompanhamento Pedagógico</p></div>' +
      '<div class="card"><div class="card-body">' +
      '<div class="row"><span class="badge code">' + esc(sk.code || '—') + '</span>' + levelBadge(r.effectiveness_level) + '<span class="badge year">' + yearLabel(r.school_year) + '</span></div>' +
      '<h3 style="margin:18px 0 8px">' + esc(sk.description || '') + '</h3>' +
      '<div class="grid grid-2 mt-16">' +
        '<div><strong class="small muted">AGENTE</strong><div>' + esc(r.author_name || '—') + '</div></div>' +
        '<div><strong class="small muted">DATA DA ATIVIDADE</strong><div>' + fmtDate(r.activity_date) + '</div></div>' +
        '<div><strong class="small muted">UNIDADE(S) ESCOLAR(ES)</strong><div>' + esc((function(){var list=[r.school_name].concat(r.extra_schools||[]).filter(Boolean);var seen={};return list.filter(function(n){if(seen[n])return false;seen[n]=true;return true;});})().join(', ')) + '</div></div>' +
        '<div><strong class="small muted">NATUREZA DAS DIFICULDADES</strong><div>' + esc(nature) + '</div></div>' +
        '<div><strong class="small muted">EIXO BNCC</strong><div>' + axisBadge(sk.axis) + '</div></div>' +
      '</div>' +
      '<div class="form-section">OBSERVAÇÕES COMPLEMENTARES</div><p>' + esc(r.observations || 'Nenhuma observação registrada.') + '</p>' +
      '<div class="form-section">EVIDÊNCIAS</div>' + ((r.attachments || []).length ? '<div class="grid grid-2">' + r.attachments.map(attachmentView).join('') + '</div>' : '<p class="muted">Nenhum anexo.</p>') +
      '</div></div>' +
      '<div class="form-actions"><a class="btn" href="#/registros">Voltar</a><button class="btn" data-act="rec-pdf" data-id="' + r.id + '">' + ic('download', 15) + ' Exportar PDF</button><a class="btn btn-primary" href="#/registros/editar/' + r.id + '">' + ic('edit', 15) + ' Editar</a></div>';
    // Converte anexos HEIC para JPG automaticamente
    (function (rid) {
      setTimeout(function () {
        var rec = S.records.find(function (x) { return x.id === rid; });
        if (!rec || !rec.attachments) return;
        rec.attachments.forEach(function (a) {
          if (a.file_url && a.file_url.indexOf('data:') !== 0 && /\.heic(\?|$)/i.test(a.file_url)) {
            convertHeicAttachment(a, rec);
          }
        });
      }, 100);
    })(id);
    return _html;
  }

  /* ---------------- Recursos ---------------- */
  function pageRecursos() {
    return '<div class="page-head"><h1>Recursos Pedagógicos</h1><p>Materiais de apoio para o currículo de Inovação e Tecnologia</p></div>' +
      '<div class="grid grid-2">' + seed.resources.map(function (g, i) {
        var icon = i === 0 ? 'file' : i === 1 ? 'chart' : i === 2 ? 'users' : 'link';
        return '<div class="card"><div class="card-head"><span class="row" style="color:var(--primary)">' + ic(icon, 16) + esc(g.category) + '</span></div><div class="card-body"><ul style="margin:0;padding-left:0;list-style:none;display:grid;gap:10px">' +
          g.items.map(function (it) { return '<li><a href="' + esc(it.url) + '" target="_blank" rel="noopener noreferrer" class="row resource-link" style="color:var(--primary);font-size:13px">' + ic('link', 13) + '<span>' + esc(it.label) + '</span></a></li>'; }).join('') +
          '</ul></div></div>';
      }).join('') + '</div>' +
      '<div class="card mt-16" style="border-left:4px solid #38bdf8"><div class="card-body"><strong>Quer sugerir um recurso?</strong><p class="muted mt-8 mb-0">Entre em contato com o administrador do sistema para incluir novos materiais pedagógicos nesta seção.</p></div></div>';
  }

  /* ---------------- Perfil ---------------- */
  function pagePerfil() {
    var u = currentUser() || S.users[0];
    return '<div class="page-head"><h1>Meu Perfil</h1><p>Gerencie suas informações pessoais</p></div>' +
      '<div class="card" style="max-width:760px"><div class="card-body">' +
      '<div class="row"><div class="avatar" style="width:56px;height:56px;font-size:20px">' + esc((u.name || 'U').slice(0, 1).toUpperCase()) + '</div><div><strong>' + esc(u.name) + '</strong><div class="muted small">@' + esc(u.username) + '</div></div><span class="badge role">' + esc(roleLabel(u.role)) + '</span></div>' +
      '<form id="profile-form" class="mt-24">' +
      '<div class="form-section">INFORMAÇÕES PESSOAIS</div>' +
      '<div class="grid grid-2"><div class="field"><label>Nome completo</label><input name="name" value="' + esc(u.name) + '" /></div><div class="field"><label>Nome de usuário</label><input name="username" value="' + esc(u.username) + '" /></div></div>' +
      '<div class="field"><label>E-mail (opcional)</label><input name="email" type="email" value="' + esc(u.email || '') + '" /></div>' +
      '<button class="btn btn-primary" type="submit">Salvar Alterações</button></form>' +
      '<form id="password-form" class="mt-24">' +
      '<div class="form-section">ALTERAR SENHA</div>' +
      '<div class="grid grid-2"><div class="field"><label>Nova senha</label><input name="newpass" type="password" required /></div><div class="field"><label>Confirmar nova senha</label><input name="confirm" type="password" required /></div></div>' +
      '<button class="btn btn-primary" type="submit">Alterar Senha</button></form>' +
      '</div></div>';
  }

  /* ---------------- Admin: usuários ---------------- */
  function pageUsuarios() {
    var list = S.users.filter(function (u) { return !userSearch || (u.name + ' ' + u.username).toLowerCase().indexOf(userSearch.toLowerCase()) >= 0; });
    return '<div class="page-head"><h1>Gerenciar Usuários</h1><p>' + S.users.length + ' usuário(s) cadastrado(s)</p></div>' +
      '<div class="row" style="margin-bottom:16px"><input style="max-width:280px" data-change="user-search" value="' + esc(userSearch) + '" placeholder="Buscar usuário..." /><button class="btn btn-primary" data-act="new-user">' + ic('plus', 15) + ' Novo Usuário</button></div>' +
      '<div class="card table-wrap"><table><thead><tr><th>NOME</th><th>USUÁRIO</th><th>PAPEL</th><th>E-MAIL</th><th>STATUS</th><th>ÚLTIMO ACESSO</th><th>AÇÕES</th></tr></thead><tbody>' +
      list.map(function (u) { return '<tr><td class="strong">' + esc(u.name) + '</td><td>' + esc(u.username) + '</td><td><span class="badge role">' + esc(roleLabel(u.role)) + '</span></td><td>' + esc(u.email || '—') + '</td><td><span class="badge ' + (u.is_active === false ? 'inactive' : 'active') + '">' + (u.is_active === false ? 'Inativo' : 'Ativo') + '</span></td><td>' + fmtDate(u.last_login) + '</td><td><div class="row"><button class="btn btn-icon btn-sm" data-act="edit-user" data-id="' + u.id + '">' + ic('edit', 14) + '</button><button class="btn btn-icon btn-sm btn-danger" data-act="del-user" data-id="' + u.id + '">' + ic('trash', 14) + '</button></div></td></tr>'; }).join('') +
      '</tbody></table></div>';
  }
  function userModal(u) {
    var roles = [['administrador', 'Administrador'], ['coordenador', 'Coordenador'], ['assistente', 'Assistente'], ['usuario', 'Agente']];
    openModal(u ? 'Editar Usuário' : 'Novo Usuário',
      '<form id="user-form" data-id="' + (u ? u.id : '') + '">' +
      '<div class="field"><label>Nome completo <span class="req">*</span></label><input name="name" value="' + esc(u ? u.name : '') + '" required /></div>' +
      '<div class="grid grid-2"><div class="field"><label>Nome de usuário <span class="req">*</span></label><input name="username" value="' + esc(u ? u.username : '') + '" required /></div>' +
      '<div class="field"><label>Senha ' + (u ? '' : '<span class="req">*</span>') + '</label><input name="password" type="password" ' + (u ? '' : 'required') + ' /></div></div>' +
      '<div class="grid grid-2"><div class="field"><label>Papel <span class="req">*</span></label><select name="role">' + roles.map(function (r) { return '<option value="' + r[0] + '"' + (u && u.role === r[0] ? ' selected' : '') + '>' + r[1] + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label>E-mail (opcional)</label><input name="email" type="email" value="' + esc(u ? u.email : '') + '" /></div></div>' +
      '<div class="field checkbox-label"><input type="checkbox" name="is_active" ' + (!u || u.is_active !== false ? 'checked' : '') + ' /> Usuário ativo</div>' +
      '<div class="form-actions"><button type="button" class="btn" data-act="close-modal">Cancelar</button><button class="btn btn-primary" type="submit">Salvar</button></div></form>');
  }

  /* ---------------- Admin: escolas ---------------- */
  function pageEscolas() {
    var list = S.schools.filter(function (s) { return !schoolSearch || s.name.toLowerCase().indexOf(schoolSearch.toLowerCase()) >= 0; });
    return '<div class="page-head"><h1>Gerenciar Escolas</h1><p>' + S.schools.length + ' escola(s) cadastrada(s)</p></div>' +
      '<div class="row" style="margin-bottom:16px"><input style="max-width:300px" data-change="school-search" value="' + esc(schoolSearch) + '" placeholder="Buscar escola..." /><button class="btn" data-act="import-csv">' + ic('upload', 15) + ' Importar CSV</button><button class="btn btn-primary" data-act="new-school">' + ic('plus', 15) + ' Nova Escola</button></div>' +
      '<div class="card table-wrap"><table><thead><tr><th>NOME DA ESCOLA</th><th>STATUS</th><th>CADASTRADO EM</th><th>AÇÕES</th></tr></thead><tbody>' +
      list.map(function (s) { return '<tr><td class="strong">' + esc(s.name) + '</td><td><span class="badge ' + (s.is_active === false ? 'inactive' : 'active') + '">' + (s.is_active === false ? 'Inativa' : 'Ativa') + '</span></td><td>' + fmtDate(s.created_at) + '</td><td><div class="row"><button class="btn btn-icon btn-sm" data-act="edit-school" data-id="' + s.id + '">' + ic('edit', 14) + '</button><button class="btn btn-icon btn-sm btn-danger" data-act="del-school" data-id="' + s.id + '">' + ic('trash', 14) + '</button></div></td></tr>'; }).join('') +
      '</tbody></table></div>';
  }
  function schoolModal(s) {
    openModal(s ? 'Editar Escola' : 'Nova Escola',
      '<form id="school-form" data-id="' + (s ? s.id : '') + '">' +
      '<div class="field"><label>Nome da escola <span class="req">*</span></label><input name="name" value="' + esc(s ? s.name : '') + '" required /></div>' +
      '<div class="form-actions"><button type="button" class="btn" data-act="close-modal">Cancelar</button><button class="btn btn-primary" type="submit">Salvar</button></div></form>');
  }
  function importModal() {
    openModal('Importar Escolas (CSV)',
      '<p class="muted small">Cole uma linha por escola. Colunas separadas por vírgula ou ponto e vírgula; a primeira coluna é o nome.</p>' +
      '<form id="import-form"><div class="field"><label>Conteúdo CSV</label><textarea name="csv" rows="10" placeholder="EMEF NOVA ESCOLA\nEMEI OUTRA ESCOLA"></textarea></div>' +
      '<div class="form-actions"><button type="button" class="btn" data-act="close-modal">Cancelar</button><button class="btn btn-primary" type="submit">Importar</button></div></form>');
  }

  /* ---------------- Admin: site ---------------- */
  function pageSite() {
    var st = S.settings;
    return '<div class="page-head"><h1>Gerenciar Site</h1><p>Configurações institucionais e de sistema</p></div>' +
      '<div class="card" style="max-width:760px;margin-bottom:16px"><div class="card-body row"><div class="stat-icon green">' + ic('check', 20) + '</div><div><strong>Banco de dados conectado</strong><div class="hint">Cloudflare D1 (SQLite) via API inovatech-api. Os dados são compartilhados entre todos os usuários e dispositivos.</div></div></div></div>' +
      '<form id="site-form" style="max-width:760px"><div class="card"><div class="card-body">' +
      '<div class="form-section">IDENTIDADE INSTITUCIONAL</div>' +
      '<div class="field"><label>Nome do Sistema</label><input name="site_name" value="' + esc(st.site_name) + '" /></div>' +
      '<div class="field"><label>Descrição / Subtítulo</label><input name="site_description" value="' + esc(st.site_description) + '" /></div>' +
      '<div class="field"><label>Subtítulo da Secretaria</label><input name="site_subtitle" value="' + esc(st.site_subtitle) + '" /></div>' +
      '<div class="form-section">LOGOTIPO</div>' +
      '<div class="row"><div style="width:64px;height:64px;background:#f1f5f9;border:1px solid var(--border);border-radius:10px;display:grid;place-items:center;overflow:hidden">' + (st.logo_url ? '<img src="' + esc(st.logo_url) + '" alt="Logotipo" style="max-width:100%;max-height:100%" />' : '<span class="muted">IN</span>') + '</div><div><strong>Logotipo atual</strong><div class="hint">PNG, JPG, SVG ou WebP — máx. 5 MB. Recomendado: PNG transparente 256×256 px.</div><input type="file" name="logo_file" accept="image/*" class="mt-8" /></div></div>' +
      '<div class="form-section">FAVICON</div>' +
      '<div class="row"><div style="width:48px;height:48px;background:#f1f5f9;border:1px solid var(--border);border-radius:10px;display:grid;place-items:center;overflow:hidden">' + (st.favicon_url ? '<img src="' + esc(st.favicon_url) + '" alt="Favicon" style="max-width:100%;max-height:100%" />' : '<img src="assets/favicon.svg" alt="Favicon padrão" style="max-width:100%;max-height:100%" />') + '</div><div><strong>Favicon atual</strong><div class="hint">Ícone exibido na aba do navegador. PNG, SVG, ICO ou WebP — recomendado: 32×32 px.</div><div class="row mt-8"><input type="file" name="favicon_file" accept="image/*,.ico" /><button type="button" class="btn btn-sm" data-act="remove-favicon">Remover favicon</button></div></div></div>' +
      '<div class="form-section">COR INSTITUCIONAL</div>' +
      '<div class="field"><label>Cor Primária</label><div class="row"><input type="color" name="primary_color" value="' + esc(st.primary_color || '#1E3A5F') + '" style="width:70px" /><input name="primary_color_text" value="' + esc(st.primary_color || '#1E3A5F') + '" /></div><div class="hint">A mudança de cor é salva como configuração e aplicada à interface neste clone.</div></div>' +
      '<div class="form-section">ARMAZENAMENTO</div>' +
      '<div class="field"><label>Tamanho máximo de upload</label><select name="max_upload_mb">' + ['1', '20', '100'].map(function (n) { return '<option value="' + n + '"' + (String(st.max_upload_mb) === n ? ' selected' : '') + '>' + n + ' MB</option>'; }).join('') + '</select><div class="hint">Limite validado antes de processar arquivos enviados.</div></div>' +
      '</div></div>' +
      '<div class="form-actions"><button type="button" class="btn btn-danger" data-act="reset-data">Restaurar dados originais</button><button class="btn btn-primary" type="submit">Salvar Configurações</button></div></form>';
  }

  /* ---------------- Modal ---------------- */
  function openModal(title, body) {
    closeModal();
    var wrap = document.createElement('div');
    wrap.className = 'modal-backdrop';
    wrap.id = 'modal-root';
    wrap.innerHTML = '<div class="modal"><div class="modal-head"><h2>' + esc(title) + '</h2><button class="btn btn-icon btn-sm" data-act="close-modal">' + ic('x', 16) + '</button></div><div class="modal-body">' + body + '</div></div>';
    document.body.appendChild(wrap);
    wrap.addEventListener('click', function (e) { if (e.target === wrap) closeModal(); });
  }
  function closeModal() { var m = document.getElementById('modal-root'); if (m) m.remove(); }

  /* ---------------- Eventos ---------------- */
  function bindPage() {
    var sidebar = document.getElementById('sidebar');
    var toggle = document.querySelector('[data-act="menu"]');
    if (toggle) toggle.addEventListener('click', function () { sidebar.classList.toggle('open'); });
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]');
    if (!b) return;
    var act = b.getAttribute('data-act');
    var id = b.getAttribute('data-id');

    if (act === 'logout') { S.session = null; saveState(); location.hash = '#/login'; return; }
    if (act === 'menu') return;
    if (act === 'close-modal') { closeModal(); return; }
    if (act === 'toggle-pass') {
      var inp = document.getElementById('login-pass');
      inp.type = inp.type === 'password' ? 'text' : 'password';
      return;
    }
    if (act === 'toggle-filters') { showFilters = !showFilters; render(); return; }
    if (act === 'clear-filters') { recordFilters = { ano: '', eixo: '', nivel: '', escola: '', agente: '', busca: '' }; render(); return; }
    if (act === 'select-all') {
      document.querySelectorAll('.row-check').forEach(function (c) { c.checked = b.checked; });
      return;
    }
    if (act === 'cal-prev') { calMonth = new Date(calMonth.getFullYear(), calMonth.getMonth() - 1, 1); render(); return; }
    if (act === 'cal-next') { calMonth = new Date(calMonth.getFullYear(), calMonth.getMonth() + 1, 1); render(); return; }

    if (act === 'rec-view') { navigate('/registros/ver/' + id); return; }
    if (act === 'rec-edit') { navigate('/registros/editar/' + id); return; }
    if (act === 'rec-pdf') {
      var target = '/registros/ver/' + id;
      if (location.hash !== '#' + target) {
        location.hash = '#' + target;
        setTimeout(function () { window.print(); }, 300);
      } else {
        window.print();
      }
      return;
    }
    if (act === 'rec-del') {
      if (confirm('Excluir este registro?')) {
        S.records = S.records.filter(function (r) { return r.id !== id; });
        saveState(); toast('Registro excluído.', 'ok'); render();
      }
      return;
    }

    if (act === 'new-user') { userModal(null); return; }
    if (act === 'edit-user') { userModal(S.users.find(function (u) { return u.id === id; })); return; }
    if (act === 'del-user') {
      if (confirm('Excluir este usuário?')) {
        S.users = S.users.filter(function (u) { return u.id !== id; });
        saveState(); toast('Usuário excluído.', 'ok'); render();
      }
      return;
    }
    if (act === 'new-school') { schoolModal(null); return; }
    if (act === 'edit-school') { schoolModal(S.schools.find(function (s) { return s.id === id; })); return; }
    if (act === 'del-school') {
      if (confirm('Excluir esta escola?')) {
        S.schools = S.schools.filter(function (s) { return s.id !== id; });
        saveState(); toast('Escola excluída.', 'ok'); render();
      }
      return;
    }
    if (act === 'remove-favicon') {
      S.settings.favicon_url = '';
      applyFavicon(); saveState(); toast('Favicon removido. O ícone padrão será usado.', 'ok'); render();
      return;
    }
    if (act === 'import-csv') { importModal(); return; }
    if (act === 'reset-data') {
      if (confirm('Restaurar todos os dados originais? Suas alterações serão perdidas.')) {
        localStorage.removeItem(STORE_KEY);
        S = loadState(); saveState(); toast('Dados restaurados.', 'ok'); location.hash = '#/inicio'; render();
      }
      return;
    }
  });

  document.addEventListener('change', function (e) {
    var t = e.target;
    var k = t.getAttribute && t.getAttribute('data-change');
    var key = t.getAttribute && t.getAttribute('data-key');
    if (k === 'skill-ano') { skillListFilter.ano = t.value; render(); }
    else if (k === 'skill-eixo') { skillListFilter.eixo = t.value; render(); }
    else if (k && k.indexOf('rec-') === 0 && key) { recordFilters[key] = t.value; render(); }
    else if (k === 'user-search') { userSearch = t.value; render(); }
    else if (k === 'school-search') { schoolSearch = t.value; render(); }
    else if (k === 'rec-year') {
      var sel = document.getElementById('rec-skill');
      var list = S.skills.filter(function (s) { return !t.value || s.school_year === Number(t.value); });
      sel.innerHTML = '<option value="">' + (t.value ? 'Selecione a habilidade' : 'Selecione o ano escolar primeiro') + '</option>' + list.map(function (s) { return '<option value="' + s.id + '">' + esc(s.code) + ' — ' + esc(s.description) + '</option>'; }).join('');
    }
  });
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t.getAttribute && t.getAttribute('data-change') === 'rec-busca') { recordFilters.busca = t.value; render(); }
  });

  document.addEventListener('submit', function (e) {
    var f = e.target;
    if (f.id === 'login-form') return;
    e.preventDefault();
    var fd = new FormData(f);

    if (f.id === 'record-form') {
      var year = Number(fd.get('school_year'));
      var skillId = fd.get('skill_id');
      var schoolIds = fd.getAll('school_ids');
      var date = fd.get('activity_date');
      if (!year || !skillId || !schoolIds.length || !date) { toast('Preencha os campos obrigatórios.', 'err'); return; }
      var id = f.getAttribute('data-id');
      var fileInput = f.querySelector('input[type=file]');
      var files = fileInput && fileInput.files ? Array.prototype.slice.call(fileInput.files) : [];
      function finish(attachments) {
        var r = id ? S.records.find(function (x) { return x.id === id; }) : null;
        if (!r) { r = { id: uid() }; S.records.unshift(r); }
        r.author_id = fd.get('author_id');
        r.author_name = (userById(r.author_id) || {}).name || null;
        r.activity_date = date;
        r.school_id = schoolIds[0];
        r.school_name = (schoolById(schoolIds[0]) || {}).name || null;
        r.extra_schools = schoolIds.slice(1).map(function (sid) { return (schoolById(sid) || {}).name; }).filter(Boolean);
        r.school_year = year;
        r.skill_id = skillId;
        r.effectiveness_level = fd.get('effectiveness_level');
        r.difficulty_nature = fd.get('difficulty_nature');
        r.observations = fd.get('observations');
        if (attachments.length) r.attachments = (r.attachments || []).concat(attachments);
        r.created_at = new Date().toISOString();
        saveState(); toast(id ? 'Registro atualizado.' : 'Registro criado.', 'ok'); navigate('/registros');
      }
      if (!files.length) { finish([]); return; }
      var attachments = [];
      var pending = files.length;
      files.forEach(function (file) {
        if (file.size > 2 * 1024 * 1024) {
          attachments.push({ file_name: file.name, file_url: '', file_type: file.type.split('/')[0] || 'arquivo' });
          if (--pending === 0) finish(attachments);
          return;
        }
        var reader = new FileReader();
        reader.onload = function () {
          attachments.push({ file_name: file.name, file_url: reader.result, file_type: file.type.split('/')[0] || 'arquivo' });
          if (--pending === 0) finish(attachments);
        };
        reader.onerror = function () {
          attachments.push({ file_name: file.name, file_url: '', file_type: file.type.split('/')[0] || 'arquivo' });
          if (--pending === 0) finish(attachments);
        };
        reader.readAsDataURL(file);
      });
      return;
    }

    if (f.id === 'user-form') {
      var uidVal = f.getAttribute('data-id');
      var username = String(fd.get('username') || '').trim();
      var pass = fd.get('password');
      if (!username) { toast('Informe o nome de usuário.', 'err'); return; }
      var u = uidVal ? S.users.find(function (x) { return x.id === uidVal; }) : null;
      if (!u) { u = { id: uid() }; S.users.push(u); }
      u.name = fd.get('name'); u.username = username; u.role = fd.get('role');
      u.email = fd.get('email') || null; u.is_active = fd.get('is_active') === 'on';
      if (!uidVal) u.last_login = null;
      if (pass) S.passwords[username] = pass;
      saveState(); closeModal(); toast('Usuário salvo.', 'ok'); render();
      return;
    }

    if (f.id === 'school-form') {
      var sid = f.getAttribute('data-id');
      var name = String(fd.get('name') || '').trim();
      if (!name) { toast('Informe o nome da escola.', 'err'); return; }
      var s = sid ? S.schools.find(function (x) { return x.id === sid; }) : null;
      if (!s) { s = { id: uid(), created_at: new Date().toISOString() }; S.schools.push(s); }
      s.name = name; s.is_active = true;
      S.schools.sort(function (a, b) { return a.name.localeCompare(b.name, 'pt-BR'); });
      saveState(); closeModal(); toast('Escola salva.', 'ok'); render();
      return;
    }

    if (f.id === 'import-form') {
      var lines = String(fd.get('csv') || '').split(/\r?\n/).map(function (l) { return l.trim().split(/[;,]/)[0].trim(); }).filter(Boolean);
      if (!lines.length) { toast('Nenhuma escola informada.', 'err'); return; }
      lines.forEach(function (n) {
        if (!S.schools.some(function (s) { return s.name.toUpperCase() === n.toUpperCase(); })) {
          S.schools.push({ id: uid(), name: n, is_active: true, created_at: new Date().toISOString() });
        }
      });
      S.schools.sort(function (a, b) { return a.name.localeCompare(b.name, 'pt-BR'); });
      saveState(); closeModal(); toast(lines.length + ' linha(s) processada(s).', 'ok'); render();
      return;
    }

    if (f.id === 'profile-form') {
      var u2 = currentUser();
      var newUsername = String(fd.get('username') || '').trim();
      if (newUsername !== u2.username && S.users.some(function (x) { return x.username === newUsername; })) { toast('Nome de usuário já existe.', 'err'); return; }
      if (S.passwords[u2.username]) { S.passwords[newUsername] = S.passwords[u2.username]; delete S.passwords[u2.username]; }
      u2.name = fd.get('name'); u2.username = newUsername; u2.email = fd.get('email') || null;
      S.session.username = newUsername;
      saveState(); toast('Perfil atualizado.', 'ok'); render();
      return;
    }

    if (f.id === 'password-form') {
      var p1 = fd.get('newpass'), p2 = fd.get('confirm');
      if (p1 !== p2) { toast('As senhas não coincidem.', 'err'); return; }
      if (String(p1).length < 6) { toast('A senha deve ter ao menos 6 caracteres.', 'err'); return; }
      S.passwords[S.session.username] = p1;
      fetch(API + '/api/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: S.session.username, newPassword: p1 }),
      }).catch(function () {});
      saveState(); toast('Senha alterada.', 'ok'); f.reset();
      return;
    }

    if (f.id === 'site-form') {
      var color = fd.get('primary_color_text') || fd.get('primary_color');
      S.settings.site_name = fd.get('site_name');
      S.settings.site_description = fd.get('site_description');
      S.settings.site_subtitle = fd.get('site_subtitle');
      S.settings.primary_color = color;
      S.settings.max_upload_mb = fd.get('max_upload_mb');
      var files = [
        { input: f.querySelector('input[name=logo_file]'), key: 'logo_url' },
        { input: f.querySelector('input[name=favicon_file]'), key: 'favicon_url' },
      ].filter(function (x) { return x.input && x.input.files && x.input.files[0]; });
      function finish() {
        document.documentElement.style.setProperty('--primary', color);
        applyFavicon();
        saveState(); toast('Configurações salvas.', 'ok'); render();
      }
      if (!files.length) { finish(); return; }
      var pending = files.length;
      files.forEach(function (x) {
        var reader = new FileReader();
        reader.onload = function () {
          S.settings[x.key] = reader.result;
          if (--pending === 0) finish();
        };
        reader.onerror = function () { if (--pending === 0) finish(); };
        reader.readAsDataURL(x.input.files[0]);
      });
      return;
    }
  });

  window.addEventListener('hashchange', render);

  /* Cor primária salva */
  if (S.settings.primary_color) document.documentElement.style.setProperty('--primary', S.settings.primary_color);

  /* Carrega os dados do banco de dados antes de mostrar a interface */
  document.getElementById('app').innerHTML = '<div class="empty">Carregando dados do banco...</div>';
  (async function boot() {
    try {
      var res = await fetch(API + '/api/state');
      if (res.ok) {
        var d = await res.json();
        S.users = d.users;
        S.schools = d.schools;
        S.skills = d.skills;
        S.records = d.records;
        S.settings = Object.assign({}, seed.settings, d.settings || {});
        localStorage.setItem(STORE_KEY, JSON.stringify(S));
      }
    } catch (e) {
      // Banco indisponível: usa a última cópia salva no navegador
    }
    if (S.settings.primary_color) document.documentElement.style.setProperty('--primary', S.settings.primary_color);
    applyFavicon();
    render();
    // Converte automaticamente todos os anexos HEIC para JPG em segundo plano
    setTimeout(function () { convertAllHeic(); }, 500);
  })();
})();
