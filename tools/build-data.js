// Converte os dados exportados do app original (Supabase) em data.js para o clone estático.
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const raw = JSON.parse(fs.readFileSync(path.join(__dirname, 'raw.json'), 'utf8'));

const settings = {};
for (const s of raw.site_settings.data) settings[s.key] = s.value;

const users = raw.app_users.data.map(u => ({
  id: u.id,
  name: u.name,
  username: u.username,
  role: u.role,
  email: u.email,
  is_active: u.is_active,
  last_login: u.last_login,
  avatar_url: u.avatar_url,
}));

const schools = raw.schools.data.map(s => ({
  id: s.id,
  name: s.name,
  is_active: s.is_active,
  created_at: s.created_at,
}));

const skills = raw.bncc_skills.data.map(s => ({
  id: s.id,
  code: s.code,
  description: s.description,
  axis: s.axis,
  school_year: s.school_year,
}));

const records = raw.records.data.map(r => ({
  id: r.id,
  author_id: r.author_id,
  author_name: r.author ? r.author.name : null,
  activity_date: r.activity_date,
  school_id: r.school_id,
  school_name: r.school ? r.school.name : null,
  school_year: r.school_year,
  skill_id: r.bncc_skill_id,
  effectiveness_level: r.effectiveness_level,
  difficulty_nature: r.difficulty_nature,
  observations: r.observations,
  created_at: r.created_at,
  attachments: (r.attachments || []).map(a => ({
    file_name: a.file_name,
    file_url: a.file_url,
    file_type: a.file_type,
  })),
  extra_schools: (r.record_schools || []).map(rs => rs.school && rs.school.name).filter(function (n) { return n && n !== r.school_name; }),
}));

const calendarEvents = [
  { date: '2026-03-01', label: 'Início do Ano Letivo', type: 'school' },
  { date: '2026-04-21', label: 'Tiradentes', type: 'holiday' },
  { date: '2026-05-01', label: 'Dia do Trabalho', type: 'holiday' },
  { date: '2026-06-12', label: 'Recesso Escolar', type: 'recess' },
  { date: '2026-07-13', label: 'Início das Férias', type: 'recess' },
  { date: '2026-08-03', label: 'Retorno das Férias', type: 'school' },
  { date: '2026-09-07', label: 'Independência do Brasil', type: 'holiday' },
  { date: '2026-10-12', label: 'Nossa Sra. Aparecida', type: 'holiday' },
  { date: '2026-11-02', label: 'Finados', type: 'holiday' },
  { date: '2026-11-15', label: 'Proclamação da República', type: 'holiday' },
  { date: '2026-12-18', label: 'Fim do Ano Letivo', type: 'school' },
];

const resources = [
  { category: 'BNCC e Documentos Oficiais', items: [
    { label: 'Base Nacional Comum Curricular — Computação', url: 'https://www.gov.br/mec/pt-br/escola-em-tempo-integral/BNCC_EI_EF_110518_versaofinal.pdf', type: 'pdf' },
    { label: 'Parecer CNE/CP nº 2/2022 — Computação na BNCC', url: 'https://normativasconselhos.mec.gov.br/normativa/pdf/CNE_PAR_CNECP22022.pdf', type: 'pdf' },
    { label: 'Guia de Implementação da BNCC de Computação', url: 'https://curriculo.consed.org.br/', type: 'link' },
  ]},
  { category: 'Plataformas de Ensino', items: [
    { label: 'Code.org — Atividades de Programação', url: 'https://code.org', type: 'link' },
    { label: 'Scratch — Programação Visual para Crianças', url: 'https://scratch.mit.edu', type: 'link' },
    { label: 'CS Unplugged — Atividades sem Computador', url: 'https://csunplugged.org/pt/', type: 'link' },
    { label: 'Khan Academy — Cursos de Computação', url: 'https://pt.khanacademy.org', type: 'link' },
  ]},
  { category: 'Formação de Professores', items: [
    { label: 'CIEB — Centro de Inovação para Educação Brasileira', url: 'https://cieb.net.br', type: 'link' },
    { label: 'SBC — Sociedade Brasileira de Computação', url: 'https://www.sbc.org.br/educacao', type: 'link' },
    { label: 'Computação na Escola — Portal de Recursos', url: 'https://computacaonaescola.com.br', type: 'link' },
  ]},
  { category: 'Sequências Didáticas', items: [
    { label: 'Nova Escola — Sequências de Computação 1º ao 5º', url: 'https://novaescola.org.br', type: 'link' },
    { label: 'Programaê! — Recursos para o EF II', url: 'https://programae.org.br', type: 'link' },
    { label: 'Escola Digital — Objetos de Aprendizagem', url: 'https://escoladigital.org.br', type: 'link' },
  ]},
];

const axes = [
  { name: 'Pensamento Computacional', description: 'Resolução de problemas, algoritmos, decomposição e abstração. Desenvolve o raciocínio lógico e analítico dos estudantes.', color: 'blue' },
  { name: 'Mundo Digital', description: 'Compreensão de hardware, software, redes, dados e sistemas digitais. Conecta o aluno ao funcionamento da tecnologia.', color: 'green' },
  { name: 'Cultura Digital', description: 'Cidadania digital, ética, segurança, direitos e impactos sociais das tecnologias. Forma cidadãos conscientes e responsáveis.', color: 'purple' },
];

const seed = { settings, users, schools, skills, records, calendarEvents, resources, axes };
const out = '/* Dados extraídos do aplicativo original INOVATECH (by Medo). */\nwindow.SEED = ' + JSON.stringify(seed, null, 2) + ';\n';
fs.writeFileSync(path.join(root, 'data.js'), out, 'utf8');
console.log('data.js gerado:', Buffer.byteLength(out), 'bytes');
