# INOVATECH — clone do sistema de Gestão Pedagógica

**Site publicado:** https://inovatech-smect.pages.dev
**Repositório:** https://github.com/dct-smect/inovatech-smect

Clone estático do aplicativo **INOVATECH** (Secretaria Municipal de Educação, Ciência e Tecnologia de Hortolândia), originalmente criado na plataforma Medo.

O site funciona **sem servidor e sem banco de dados**: todos os dados foram extraídos do aplicativo original e ficam embutidos em `data.js`. As alterações feitas no sistema (registros, usuários, escolas, configurações) são salvas no `localStorage` do navegador.

## Acesso

- Usuário: `admin`
- Senha: `123456`

> Os demais usuários também entram com a senha `123456`, salvo se a senha tiver sido alterada pelo Painel (Perfil → Alterar Senha).

## O que está incluído

- Login com os usuários originais (18 usuários)
- Dashboard de efetivação (cards, gráfico de pizza e barras)
- Currículo com as 36 habilidades BNCC de Computação (1º ao 9º ano)
- Habilidades BNCC com filtros por ano e eixo
- Calendário escolar de 2026
- 55 registros de atividades com filtros, visualização, edição, exclusão e impressão/PDF
- Recursos pedagógicos (links oficiais)
- Perfil com alteração de senha
- Administração de usuários, escolas (60) e configurações do site
- Layout responsivo (celular e desktop)

## Arquivos

| Arquivo | Função |
| --- | --- |
| `index.html` | Página única (SPA) |
| `styles.css` | Estilos visuais |
| `app.js` | Lógica, rotas e interações |
| `data.js` | Dados extraídos do app original |
| `assets/logo.png` | Brasão de Hortolândia |
| `_redirects` | Regras de rota para Cloudflare Pages |
| `tools/build-data.js` | Script que gera `data.js` a partir de `tools/raw.json` |
| `tools/raw.json` | Exportação bruta das tabelas do app original |

## Rodar no computador

Basta abrir `index.html` no navegador. Se preferir um servidor local:

```powershell
npx serve .
```

## Publicação já realizada

- **GitHub:** repositório público `dct-smect/inovatech-smect`, branch `main`.
- **Cloudflare Pages:** projeto `inovatech-smect`, deploy direto dos arquivos via Wrangler.
- **URL:** https://inovatech-smect.pages.dev

Foi criado o token `inovatech-deploy-token` no Cloudflare (permissão *Cloudflare Pages: Edit*) para permitir novos deploys.

### Fazer uma nova publicação depois de alterar arquivos

```powershell
git add -A
git commit -m "Descrição da alteração"
git push
```

```powershell
$env:CLOUDFLARE_API_TOKEN="cole-aqui-o-seu-token"
npx wrangler pages deploy . --project-name=inovatech-smect --branch=main
```

> O token não está salvo neste repositório por segurança. Se perder, crie outro em
> Cloudflare → My Profile → API tokens (template *Edit Cloudflare Workers*).

Para usar um domínio próprio, entre em **Custom domains** no projeto do Pages e adicione o domínio.

## Observações

- Este é um clone funcional local: não há integração com o Supabase original. Dados alterados não aparecem no app da Medo.
- Para voltar aos dados originais: **Gerenciar Site → Restaurar dados originais**.
