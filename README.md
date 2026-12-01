# INOVATECH — clone do sistema de Gestão Pedagógica

**Site publicado:** https://inovatech-smect.pages.dev
**Repositório:** https://github.com/dct-smect/inovatech-smect
**API:** https://inovatech-api.dct-075.workers.dev

Clone do aplicativo **INOVATECH** (Secretaria Municipal de Educação, Ciência e Tecnologia de Hortolândia), originalmente criado na plataforma Medo.

## Acesso

- Usuário: `admin`
- Senha: `123456`

> Os demais usuários também entram com `123456`, salvo se a senha tiver sido alterada em *Perfil → Alterar Senha*.

## Arquitetura com banco de dados

| Camada | Tecnologia | Onde está |
| --- | --- | --- |
| Interface | HTML/CSS/JS (site estático) | Cloudflare Pages — `inovatech-smect` |
| API | Cloudflare Worker | `inovatech-api.dct-075.workers.dev` |
| Banco de dados | Cloudflare D1 (SQLite) | `inovatech-db` (ID `39e1a5d2-49d6-4ec1-90a9-2b30f57a1fe3`) |

O banco possui 5 tabelas: `users`, `schools`, `skills`, `records` e `settings`, já populadas com os dados originais (18 usuários, 60 escolas, 36 habilidades, 55 registros e as configurações do site).

Qualquer alteração feita no sistema é enviada ao banco. Por isso **os dados aparecem em qualquer computador ou navegador** — não ficam presos a um dispositivo. O `localStorage` é usado apenas como cópia de segurança caso a internet falhe.

### Endpoints da API

- `GET /api/health` — verificação
- `GET /api/state` — lê todos os dados
- `PUT /api/state` — salva todos os dados
- `POST /api/login` — valida usuário/senha no banco
- `POST /api/password` — altera senha

## Arquivos

| Arquivo | Função |
| --- | --- |
| `index.html`, `styles.css`, `app.js` | Site (interface) |
| `data.js` | Dados originais usados na restauração |
| `assets/logo.png` | Brasão de Hortolândia |
| `api/index.js` | API (Worker) |
| `api/wrangler.toml` | Configuração do Worker e vínculo com o D1 |
| `db/schema.sql`, `db/seed.sql` | Estrutura e carga inicial do banco |
| `tools/build-sql.js` | Gera os SQL a partir de `data.js` |
| `tools/raw.json` | Exportação bruta do app original |
| `_redirects` | Regras de rota do Cloudflare Pages |

## Atualizando o projeto

### Código

```powershell
git add -A
git commit -m "Descrição da alteração"
git push origin main
```

```powershell
$env:CLOUDFLARE_API_TOKEN="TOKEN_COM_PERMISSAO_PAGES"
npx wrangler pages deploy . --project-name=inovatech-smect --branch=main
```

### API (quando `api/index.js` mudar)

```powershell
$env:CLOUDFLARE_API_TOKEN="TOKEN_COM_PERMISSAO_WORKERS_E_D1"
npx wrangler deploy --config api/wrangler.toml
```

### Banco de dados (quando `db/*.sql` mudar)

```powershell
$env:CLOUDFLARE_API_TOKEN="TOKEN_COM_PERMISSAO_D1"
npx wrangler d1 execute inovatech-db --remote --file=db/schema.sql
npx wrangler d1 execute inovatech-db --remote --file=db/seed.sql
```

> Os tokens foram criados na conta Cloudflare (`inovatech-deploy-token` e `inovatech-db-token`) e **não** estão salvos neste repositório por segurança. Se precisar, crie outro em *My Profile → API tokens*: template *Edit Cloudflare Workers* e acrescente a permissão **D1: Edit**.

## Restaurar dados originais

No site: **Gerenciar Site → Restaurar dados originais**. Isso apaga alterações e recarrega o banco com os 55 registros iniciais.
