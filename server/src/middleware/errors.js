/** Envolve handlers async para encaminhar erros ao errorHandler. */
export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

export function errorHandler(err, _req, res, _next) {
  console.error('[error]', err.message);
  const status = err.status || 500;
  res.status(status).json({
    error: err.message || 'Erro interno do servidor',
  });
}

export function notFound(_req, res) {
  res.status(404).json({ error: 'Rota nao encontrada' });
}
