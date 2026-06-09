# FinZen — Gestão financeira pessoal

Aplicação web para controlar receitas, despesas, metas e orçamento, com dashboard
visual, score de saúde financeira, alertas automáticos e gamificação. Usa **Google
Sheets como banco de dados** e login via **Google OAuth**.

> Feito para quem tem dificuldade de controlar dinheiro: registrar um gasto leva
> menos de 10 segundos.

## Recursos

- **Dashboard** com saldo, receitas/despesas do mês, economia, % de economia e nº de lançamentos
- **Gráficos** (Recharts): gastos por categoria, evolução do saldo, receitas × despesas
- **Receitas e despesas** com busca, edição e exclusão
- **Categorias** padrão criadas automaticamente para cada usuário
- **Metas** com barra de progresso, % concluído e prazo
- **Orçamento mensal** com monitoramento automático de consumo
- **Score financeiro** 0–100 em 4 pilares (economia, controle, metas, reserva)
- **Assistente financeiro** com dicas baseadas nos seus próprios dados
- **Alertas** de orçamento estourado, meta atrasada, queda de receita etc.
- **Gamificação**: conquistas desbloqueáveis
- **Tema claro/escuro** e layout **responsivo** (mobile-first)

## Stack

| Camada      | Tecnologia                                   |
|-------------|----------------------------------------------|
| Frontend    | React + TypeScript + Vite + Tailwind + Recharts |
| Componentes | Padrão shadcn/ui (Radix UI)                  |
| Backend     | Node.js + Express                            |
| Banco       | Google Sheets API                            |
| Auth        | Google OAuth 2.0 + sessão JWT (cookie httpOnly) |

## Estrutura

```
finzen/
├── client/                 # Frontend React
│   └── src/
│       ├── components/      # UI e componentes compartilhados
│       │   └── ui/          # Primitivos shadcn-style
│       ├── context/         # AuthContext, DataContext
│       ├── hooks/           # useTheme
│       ├── layouts/         # AppLayout (sidebar + bottom nav)
│       ├── pages/           # Login, Dashboard, Receitas, Despesas, Metas, Orçamento, Conquistas
│       ├── services/        # api.ts
│       ├── types/           # tipos do domínio
│       └── utils/           # formatação BRL, datas
├── server/                  # Backend Express
│   └── src/
│       ├── config/          # variáveis de ambiente
│       ├── middleware/      # auth, tratamento de erros
│       ├── routes/          # auth, CRUD, insights
│       └── services/        # Google Sheets, OAuth, analytics
├── .env.example
├── INSTALL.md               # guia de instalação passo a passo
├── DEPLOY.md                # guia de deploy
└── README.md
```

## Início rápido

Veja o passo a passo completo em **[INSTALL.md](./INSTALL.md)**. Resumo:

```bash
# 1. Instalar dependências
npm install
npm install --workspace client
npm install --workspace server

# 2. Configurar credenciais
cp .env.example .env       # preencha as variáveis
cp client/client.env.example client/.env

# 3. Rodar em desenvolvimento (client + server juntos)
npm run dev
```

Frontend em `http://localhost:5173`, API em `http://localhost:4000`.

## Como o "banco" funciona

Na primeira vez que o servidor sobe com as credenciais válidas, ele cria
automaticamente as abas na sua planilha: **Usuários, Categorias, Receitas,
Despesas, Metas, Orçamentos, Notificações, Configurações**, cada uma com seus
cabeçalhos. Cada registro guarda o `ownerId` do usuário, então a mesma planilha
suporta vários usuários com dados isolados.

## Limitações conhecidas

- O Google Sheets tem limite de cota (cerca de 60 leituras/min por usuário) e
  latência maior que um banco tradicional. Para muitos lançamentos ou vários
  usuários simultâneos, considere migrar para Postgres (Supabase/Neon).
- O deploy do backend Express não roda nativamente na Vercel sem adaptação —
  veja [DEPLOY.md](./DEPLOY.md).

## Licença

Uso pessoal. Adapte à vontade.
