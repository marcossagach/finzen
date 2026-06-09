# Guia de deploy

O brief pedia Vercel. Importante saber: a **Vercel hospeda o frontend muito bem**,
mas **não roda um servidor Express de longa duração** — ela trabalha com funções
serverless. Há duas estratégias:

- **Recomendada (mais simples e estável):** frontend na **Vercel** + backend num
  host de servidor Node como **Render** ou **Railway** (ambos têm plano gratuito).
- **Alternativa (tudo na Vercel):** adaptar o Express para rodar como função
  serverless. Funciona, mas exige mais ajustes e tem limitações de cold start.

Este guia cobre a rota recomendada.

---

## Parte 1 — Backend no Render

1. Suba o projeto para um repositório no GitHub.
2. Em [render.com](https://render.com), crie um **New → Web Service** apontando
   para o repositório.
3. Configure:
   - **Root Directory:** `server`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
4. Em **Environment**, adicione todas as variáveis do `.env` (exceto as do client):
   `SESSION_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`,
   `GOOGLE_REDIRECT_URI`, `GOOGLE_SHEET_ID`, `GOOGLE_SA_CLIENT_EMAIL`,
   `GOOGLE_SA_PRIVATE_KEY`, e:
   - `NODE_ENV=production`
   - `CLIENT_URL=https://SEU-APP.vercel.app` (preencha depois de criar na Vercel)
   - `GOOGLE_REDIRECT_URI=https://SEU-BACKEND.onrender.com/api/auth/google/callback`
5. Deploy. Anote a URL pública (ex: `https://finzen-api.onrender.com`).

> **Cookies cross-domain:** o backend já está configurado para, em produção,
> enviar o cookie de sessão com `SameSite=None; Secure`. Por isso frontend e
> backend **precisam** estar em HTTPS (Vercel e Render já fornecem).

---

## Parte 2 — Frontend na Vercel

1. Em [vercel.com](https://vercel.com), **Add New → Project**, importe o repositório.
2. Configure:
   - **Root Directory:** `client`
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Em **Environment Variables**, adicione:
   ```
   VITE_API_URL=https://SEU-BACKEND.onrender.com/api
   ```
4. Deploy. Anote a URL (ex: `https://finzen.vercel.app`).

---

## Parte 3 — Conectar as pontas

1. **No Render**, atualize `CLIENT_URL` para a URL real da Vercel e
   redeploy o backend.
2. **No Google Cloud → Credenciais → seu OAuth Client**, adicione a URI de
   redirecionamento de produção:
   ```
   https://SEU-BACKEND.onrender.com/api/auth/google/callback
   ```
3. Ainda no Google Cloud, se a tela de consentimento estiver como "Externo" em
   modo de teste, adicione os e-mails que vão usar o app como **usuários de teste**
   (ou publique o app).

Pronto. Acesse a URL da Vercel e faça login.

---

## Alternativa: tudo na Vercel (serverless)

Se quiser mesmo rodar o backend na Vercel:

1. Crie `server/api/index.js` que importa o app Express e o exporta como handler:
   ```js
   import app from '../src/index.js';
   export default app;
   ```
   (Remova o `app.listen(...)` em produção — a Vercel cuida disso. Exporte o `app`.)
2. Adicione um `vercel.json` na pasta `server` roteando tudo para `api/index.js`.
3. Configure as mesmas variáveis de ambiente no projeto Vercel do backend.

Essa rota tem cold starts e a inicialização da planilha (`initDatabase`) precisa
ser tratada com cuidado para não rodar a cada invocação. Para a maioria dos casos,
Render/Railway é mais previsível.

---

## Checklist final

- [ ] Planilha compartilhada com o e-mail da service account (Editor)
- [ ] Variáveis de ambiente no backend (Render) preenchidas
- [ ] `CLIENT_URL` aponta para a URL da Vercel
- [ ] `VITE_API_URL` aponta para a URL do backend + `/api`
- [ ] URI de redirecionamento de produção cadastrada no Google Cloud
- [ ] Frontend e backend ambos em HTTPS
