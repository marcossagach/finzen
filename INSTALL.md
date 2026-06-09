# Guia de instalação

Este guia leva você do zero até a aplicação rodando localmente. Reserve uns 15–20
minutos na primeira vez, principalmente por causa da configuração do Google Cloud.

## Pré-requisitos

- **Node.js 18+** e npm
- Uma **conta Google**
- Uma **planilha Google** vazia (será o banco)

---

## Parte 1 — Criar a planilha (banco)

1. Acesse [sheets.google.com](https://sheets.google.com) e crie uma planilha em branco.
2. Na URL, copie o ID da planilha:
   `https://docs.google.com/spreadsheets/d/`**`ESTE_PEDACO_É_O_ID`**`/edit`
3. Guarde esse ID — vai no `.env` como `GOOGLE_SHEET_ID`.

As abas e cabeçalhos são criados automaticamente pelo servidor; você não precisa
montar nada na planilha.

---

## Parte 2 — Configurar o Google Cloud

### 2.1 Criar o projeto e ativar APIs

1. Acesse o [Google Cloud Console](https://console.cloud.google.com).
2. Crie um novo projeto (ou use um existente).
3. Em **APIs e serviços → Biblioteca**, ative a **Google Sheets API**.

### 2.2 Criar a Service Account (para escrever na planilha)

1. Em **APIs e serviços → Credenciais → Criar credenciais → Conta de serviço**.
2. Dê um nome (ex: `finzen-sheets`) e finalize.
3. Abra a conta de serviço criada → aba **Chaves → Adicionar chave → Criar nova
   chave → JSON**. Um arquivo `.json` será baixado.
4. Abra o JSON e copie:
   - `client_email` → vai no `.env` como `GOOGLE_SA_CLIENT_EMAIL`
   - `private_key` → vai no `.env` como `GOOGLE_SA_PRIVATE_KEY` (mantenha as
     aspas e os `\n`)
5. **Importante:** abra sua planilha, clique em **Compartilhar** e adicione o
   `client_email` da service account como **Editor**. Sem isso, o servidor não
   consegue gravar.

### 2.3 Criar o OAuth Client (para login dos usuários)

1. Em **APIs e serviços → Tela de consentimento OAuth**, configure como
   **Externo**, preencha o básico e adicione seu e-mail como usuário de teste.
2. Em **Credenciais → Criar credenciais → ID do cliente OAuth → Aplicativo da Web**.
3. Em **URIs de redirecionamento autorizados**, adicione:
   ```
   http://localhost:4000/api/auth/google/callback
   ```
4. Copie o **Client ID** e o **Client Secret** para o `.env`
   (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`).

---

## Parte 3 — Configurar o projeto

```bash
# Na raiz do projeto
cp .env.example .env
cp client/client.env.example client/.env
```

Edite o `.env` da raiz e preencha:

```env
SESSION_SECRET=uma-string-longa-e-aleatoria
GOOGLE_CLIENT_ID=...apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=...
GOOGLE_REDIRECT_URI=http://localhost:4000/api/auth/google/callback
GOOGLE_SHEET_ID=...
GOOGLE_SA_CLIENT_EMAIL=...@...iam.gserviceaccount.com
GOOGLE_SA_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
```

> Dica: ao colar a `private_key`, ela deve ficar entre aspas duplas e com os
> `\n` literais, exatamente como vem no JSON.

---

## Parte 4 — Instalar e rodar

```bash
npm install
npm install --workspace client
npm install --workspace server

npm run dev
```

- Frontend: http://localhost:5173
- API: http://localhost:4000 (teste: http://localhost:4000/api/health)

Abra o frontend, clique em **Continuar com Google**, autorize, e você cai no
dashboard. Na primeira entrada o sistema cria seu usuário e as categorias padrão.

---

## Solução de problemas

| Sintoma | Causa provável |
|---------|----------------|
| `Service Account nao configurada` no log | `GOOGLE_SA_CLIENT_EMAIL` ou `GOOGLE_SA_PRIVATE_KEY` ausentes/errados |
| Erro 403 ao gravar na planilha | Você não compartilhou a planilha com o e-mail da service account |
| `redirect_uri_mismatch` no login | A URI no Google Cloud não bate com `GOOGLE_REDIRECT_URI` |
| Login funciona mas `/auth/me` dá 401 | Cookie não está sendo enviado — confira se `CLIENT_URL` no `.env` é exatamente `http://localhost:5173` |
| `private_key` inválida | Faltam os `\n` ou as aspas ao colar a chave |
