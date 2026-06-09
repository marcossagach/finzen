import { google } from 'googleapis';
import { config } from '../config/index.js';

let sheetsClient = null;

/**
 * Cria o cliente do Google Sheets usando Service Account.
 * A Service Account precisa ter acesso de Editor na planilha.
 */
export function getSheetsClient() {
  if (sheetsClient) return sheetsClient;

  if (!config.google.saClientEmail || !config.google.saPrivateKey) {
    throw new Error(
      'Service Account nao configurada. Defina GOOGLE_SA_CLIENT_EMAIL e GOOGLE_SA_PRIVATE_KEY no .env'
    );
  }

  const auth = new google.auth.JWT({
    email: config.google.saClientEmail,
    key: config.google.saPrivateKey,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });

  sheetsClient = google.sheets({ version: 'v4', auth });
  return sheetsClient;
}

export const SHEET_ID = config.google.sheetId;
