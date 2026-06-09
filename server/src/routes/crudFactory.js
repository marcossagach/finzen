import { Router } from 'express';
import { asyncHandler } from '../middleware/errors.js';
import { requireAuth } from '../middleware/auth.js';
import {
  readByOwner,
  insert,
  update,
  remove,
  cryptoId,
} from '../services/sheetsDb.js';

/**
 * Cria um router CRUD para uma aba.
 * @param {string} aba - nome da aba (tabela)
 * @param {import('zod').ZodSchema} schema - validacao do corpo
 */
export function crudRouter(aba, schema) {
  const router = Router();
  router.use(requireAuth);

  router.get(
    '/',
    asyncHandler(async (req, res) => {
      const data = await readByOwner(aba, req.user.id);
      res.json(data);
    })
  );

  router.post(
    '/',
    asyncHandler(async (req, res) => {
      const parsed = schema.parse(req.body);
      const record = await insert(aba, {
        id: cryptoId(),
        ownerId: req.user.id,
        criadoEm: new Date().toISOString(),
        ...parsed,
      });
      res.status(201).json(record);
    })
  );

  router.put(
    '/:id',
    asyncHandler(async (req, res) => {
      const parsed = schema.partial().parse(req.body);
      const record = await update(aba, req.params.id, parsed, req.user.id);
      if (!record) return res.status(404).json({ error: 'Registro nao encontrado' });
      res.json(record);
    })
  );

  router.delete(
    '/:id',
    asyncHandler(async (req, res) => {
      const ok = await remove(aba, req.params.id, req.user.id);
      if (!ok) return res.status(404).json({ error: 'Registro nao encontrado' });
      res.json({ ok: true });
    })
  );

  return router;
}
