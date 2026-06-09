import { verifySession } from '../services/authService.js';

const COOKIE = 'finzen_token';

/** Le o token do cookie ou do header Authorization. */
function extractToken(req) {
  if (req.cookies?.[COOKIE]) return req.cookies[COOKIE];
  const auth = req.headers.authorization;
  if (auth?.startsWith('Bearer ')) return auth.slice(7);
  return null;
}

export function requireAuth(req, res, next) {
  const token = extractToken(req);
  const session = token ? verifySession(token) : null;
  if (!session) {
    return res.status(401).json({ error: 'Nao autenticado' });
  }
  req.user = session;
  next();
}

export const COOKIE_NAME = COOKIE;
