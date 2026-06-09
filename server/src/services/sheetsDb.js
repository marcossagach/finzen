import { getSheetsClient, SHEET_ID } from './googleClient.js';

/**
 * Definicao das abas (tabelas) e suas colunas.
 * A primeira coluna de cada aba de dados e sempre 'id'.
 * 'ownerId' guarda o id do usuario dono do registro (multiusuario).
 */
export const SCHEMA = {
  Usuarios: ['id', 'googleId', 'nome', 'email', 'avatar', 'criadoEm'],
  Categorias: ['id', 'ownerId', 'nome', 'tipo', 'cor', 'icone'],
  Receitas: ['id', 'ownerId', 'data', 'descricao', 'categoria', 'valor', 'conta', 'criadoEm'],
  Despesas: ['id', 'ownerId', 'data', 'descricao', 'categoria', 'valor', 'tipo', 'criadoEm'],
  Metas: ['id', 'ownerId', 'nome', 'valorObjetivo', 'valorAtual', 'dataLimite', 'criadoEm'],
  Orcamentos: ['id', 'ownerId', 'categoria', 'limite', 'mes', 'criadoEm'],
  Notificacoes: ['id', 'ownerId', 'tipo', 'titulo', 'mensagem', 'lida', 'criadoEm'],
  Configuracoes: ['id', 'ownerId', 'chave', 'valor'],
};

const ABAS = Object.keys(SCHEMA);

/** Garante que todas as abas existam e tenham cabecalho. Roda na inicializacao. */
export async function initDatabase() {
  const sheets = getSheetsClient();
  const meta = await sheets.spreadsheets.get({ spreadsheetId: SHEET_ID });
  const existentes = new Set(meta.data.sheets.map((s) => s.properties.title));

  const requests = [];
  for (const aba of ABAS) {
    if (!existentes.has(aba)) {
      requests.push({ addSheet: { properties: { title: aba } } });
    }
  }
  if (requests.length) {
    await sheets.spreadsheets.batchUpdate({
      spreadsheetId: SHEET_ID,
      requestBody: { requests },
    });
  }

  // Garante cabecalhos
  for (const aba of ABAS) {
    const header = SCHEMA[aba];
    const res = await sheets.spreadsheets.values.get({
      spreadsheetId: SHEET_ID,
      range: `${aba}!1:1`,
    });
    const atual = res.data.values?.[0] || [];
    if (atual.length === 0) {
      await sheets.spreadsheets.values.update({
        spreadsheetId: SHEET_ID,
        range: `${aba}!A1`,
        valueInputOption: 'RAW',
        requestBody: { values: [header] },
      });
    }
  }
  console.log('[db] Planilha inicializada com abas:', ABAS.join(', '));
}

function rowToObject(header, row) {
  const obj = {};
  header.forEach((key, i) => {
    obj[key] = row[i] ?? '';
  });
  return obj;
}

function objectToRow(header, obj) {
  return header.map((key) => (obj[key] ?? '').toString());
}

/** Le todas as linhas de uma aba como objetos. */
export async function readAll(aba) {
  const header = SCHEMA[aba];
  const sheets = getSheetsClient();
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: SHEET_ID,
    range: `${aba}!A2:Z`,
  });
  const rows = res.data.values || [];
  return rows
    .filter((r) => r.length && r[0])
    .map((r) => rowToObject(header, r));
}

/** Le registros de uma aba filtrando por ownerId. */
export async function readByOwner(aba, ownerId) {
  const all = await readAll(aba);
  return all.filter((r) => String(r.ownerId) === String(ownerId));
}

/** Insere um registro (gera id se ausente). Retorna o objeto criado. */
export async function insert(aba, obj) {
  const header = SCHEMA[aba];
  const sheets = getSheetsClient();
  const record = { id: obj.id || cryptoId(), ...obj };
  const row = objectToRow(header, record);
  await sheets.spreadsheets.values.append({
    spreadsheetId: SHEET_ID,
    range: `${aba}!A:Z`,
    valueInputOption: 'RAW',
    insertDataOption: 'INSERT_ROWS',
    requestBody: { values: [row] },
  });
  return record;
}

/** Encontra o indice da linha (base 1, considerando header) por id. */
async function findRowIndex(aba, id) {
  const sheets = getSheetsClient();
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: SHEET_ID,
    range: `${aba}!A2:A`,
  });
  const ids = (res.data.values || []).map((r) => r[0]);
  const idx = ids.findIndex((v) => String(v) === String(id));
  return idx === -1 ? -1 : idx + 2; // +2: header + base 1
}

/** Atualiza um registro por id (merge com o existente). */
export async function update(aba, id, patch, ownerId) {
  const header = SCHEMA[aba];
  const sheets = getSheetsClient();
  const rowIndex = await findRowIndex(aba, id);
  if (rowIndex === -1) return null;

  const current = await sheets.spreadsheets.values.get({
    spreadsheetId: SHEET_ID,
    range: `${aba}!A${rowIndex}:Z${rowIndex}`,
  });
  const existing = rowToObject(header, current.data.values?.[0] || []);
  if (ownerId && String(existing.ownerId) !== String(ownerId)) return null;

  const merged = { ...existing, ...patch, id: existing.id };
  await sheets.spreadsheets.values.update({
    spreadsheetId: SHEET_ID,
    range: `${aba}!A${rowIndex}`,
    valueInputOption: 'RAW',
    requestBody: { values: [objectToRow(header, merged)] },
  });
  return merged;
}

/** Remove um registro por id (limpa a linha). */
export async function remove(aba, id, ownerId) {
  const sheets = getSheetsClient();
  const rowIndex = await findRowIndex(aba, id);
  if (rowIndex === -1) return false;

  if (ownerId) {
    const header = SCHEMA[aba];
    const current = await sheets.spreadsheets.values.get({
      spreadsheetId: SHEET_ID,
      range: `${aba}!A${rowIndex}:Z${rowIndex}`,
    });
    const existing = rowToObject(header, current.data.values?.[0] || []);
    if (String(existing.ownerId) !== String(ownerId)) return false;
  }

  // Pega o sheetId numerico da aba para deletar a dimensao
  const meta = await sheets.spreadsheets.get({ spreadsheetId: SHEET_ID });
  const sheet = meta.data.sheets.find((s) => s.properties.title === aba);
  await sheets.spreadsheets.batchUpdate({
    spreadsheetId: SHEET_ID,
    requestBody: {
      requests: [
        {
          deleteDimension: {
            range: {
              sheetId: sheet.properties.sheetId,
              dimension: 'ROWS',
              startIndex: rowIndex - 1,
              endIndex: rowIndex,
            },
          },
        },
      ],
    },
  });
  return true;
}

export function cryptoId() {
  return (
    Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
  );
}

/** Cria categorias padrao para um novo usuario. */
export async function seedDefaultCategories(ownerId) {
  const padrao = [
    ['Alimentacao', 'despesa', '#22C55E', 'utensils'],
    ['Transporte', 'despesa', '#3B82F6', 'car'],
    ['Moradia', 'despesa', '#8B5CF6', 'home'],
    ['Saude', 'despesa', '#EF4444', 'heart'],
    ['Educacao', 'despesa', '#F59E0B', 'book'],
    ['Lazer', 'despesa', '#EC4899', 'gamepad-2'],
    ['Investimentos', 'receita', '#14B8A6', 'trending-up'],
    ['Assinaturas', 'despesa', '#6366F1', 'repeat'],
    ['Salario', 'receita', '#22C55E', 'wallet'],
    ['Outros', 'ambos', '#64748B', 'circle'],
  ];
  for (const [nome, tipo, cor, icone] of padrao) {
    await insert('Categorias', { ownerId, nome, tipo, cor, icone });
  }
}
