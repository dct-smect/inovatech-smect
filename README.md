# INOVATECH — clone do sistema de Gestão Pedagógica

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

## Publicar no GitHub + Cloudflare Pages

### 1. GitHub (GitHub Desktop)

1. Abra o **GitHub Desktop**.
2. `File > Add Local Repository...` e selecione esta pasta.
3. Clique em **Publish repository**, escolha seu usuário e marque **Public** (necessário para Pages gratuito).
4. Nome sugerido: `inovatech-smect`.

### 2. Cloudflare Pages

1. Acesse https://dash.cloudflare.com → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Escolha **GitHub** e autorize o acesso ao repositório `inovatech-smect`.
3. Configure o build:
   - **Framework preset:** `None`
   - **Build command:** *(deixe em branco)*
   - **Build output directory:** `/` (raiz)
4. Clique em **Save and Deploy**.
5. O site ficará em `https://inovatech-smect.<seu-usuario>.pages.dev`.

Para usar um domínio próprio, entre em **Custom domains** no projeto do Pages e adicione o domínio.

## Observações

- Este é um clone funcional local: não há integração com o Supabase original. Dados alterados não aparecem no app da Medo.
- Para voltar aos dados originais: **Gerenciar Site → Restaurar dados originais**.
