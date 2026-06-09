import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { config } from './config/index.js';
import { initDatabase } from './services/sheetsDb.js';
import { errorHandler, notFound } from './middleware/errors.js';
import { crudRouter } from './routes/crudFactory.js';
import {
  receitaSchema,
  despesaSchema,
  categoriaSchema,
  metaSchema,
  orcamentoSchema,
  notificacaoSchema,
} from './routes/schemas.js';
import authRoutes from './routes/auth.js';
import insightsRoutes from './routes/insights.js';

const app = express();

app.use(
  cors({
    origin: config.clientUrl,
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

app.use('/api/auth', authRoutes);
app.use('/api/receitas', crudRouter('Receitas', receitaSchema));
app.use('/api/despesas', crudRouter('Despesas', despesaSchema));
app.use('/api/categorias', crudRouter('Categorias', categoriaSchema));
app.use('/api/metas', crudRouter('Metas', metaSchema));
app.use('/api/orcamentos', crudRouter('Orcamentos', orcamentoSchema));
app.use('/api/notificacoes', crudRouter('Notificacoes', notificacaoSchema));
app.use('/api/insights', insightsRoutes);

app.use(notFound);
app.use(errorHandler);

async function start() {
  try {
    if (config.google.sheetId && config.google.saClientEmail) {
      await initDatabase();
    } else {
      console.warn('[start] Google Sheets nao configurado. Configure o .env antes de usar.');
    }
  } catch (err) {
    console.error('[start] Falha ao inicializar a planilha:', err.message);
  }
  app.listen(config.port, () => {
    console.log(`[finzen] API rodando em http://localhost:${config.port}`);
  });
}

// Em ambiente serverless (ex: Vercel) nao chamamos listen; apenas exportamos o app.
if (process.env.VERCEL !== '1') {
  start();
}

export default app;
