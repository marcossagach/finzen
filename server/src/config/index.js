import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// Carrega .env da raiz do monorepo (../../.env) e do proprio server
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

function required(name, fallback = undefined) {
  const v = process.env[name] ?? fallback;
  if (v === undefined || v === '') {
    console.warn(`[config] Variavel de ambiente ausente: ${name}`);
  }
  return v;
}

export const config = {
  port: Number(process.env.PORT || 4000),
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  sessionSecret: required('SESSION_SECRET', 'dev-secret-change-me'),
  google: {
    clientId: required('GOOGLE_CLIENT_ID'),
    clientSecret: required('GOOGLE_CLIENT_SECRET'),
    redirectUri: required('GOOGLE_REDIRECT_URI', 'http://localhost:4000/api/auth/google/callback'),
    sheetId: required('GOOGLE_SHEET_ID'),
    saClientEmail: process.env.GOOGLE_SA_CLIENT_EMAIL || '',
    saPrivateKey: (process.env.GOOGLE_SA_PRIVATE_KEY || '').replace(/\\n/g, '\n'),
  },
};

export const isProd = config.nodeEnv === 'production';
