import { OAuth2Client } from 'google-auth-library';
import jwt from 'jsonwebtoken';
import { config } from '../config/index.js';
import { readAll, insert, seedDefaultCategories, cryptoId } from './sheetsDb.js';

const oauth = new OAuth2Client(
  config.google.clientId,
  config.google.clientSecret,
  config.google.redirectUri
);

export function getAuthUrl() {
  return oauth.generateAuthUrl({
    access_type: 'offline',
    prompt: 'consent',
    scope: [
      'https://www.googleapis.com/auth/userinfo.profile',
      'https://www.googleapis.com/auth/userinfo.email',
    ],
  });
}

/** Troca o code por tokens e retorna o perfil do usuario. */
export async function handleCallback(code) {
  const { tokens } = await oauth.getToken(code);
  const ticket = await oauth.verifyIdToken({
    idToken: tokens.id_token,
    audience: config.google.clientId,
  });
  const payload = ticket.getPayload();

  // Encontra ou cria o usuario na planilha
  const usuarios = await readAll('Usuarios');
  let user = usuarios.find((u) => u.googleId === payload.sub);

  if (!user) {
    user = await insert('Usuarios', {
      id: cryptoId(),
      googleId: payload.sub,
      nome: payload.name || '',
      email: payload.email || '',
      avatar: payload.picture || '',
      criadoEm: new Date().toISOString(),
    });
    await seedDefaultCategories(user.id);
  }

  return user;
}

export function signSession(user) {
  return jwt.sign(
    { id: user.id, email: user.email, nome: user.nome, avatar: user.avatar },
    config.sessionSecret,
    { expiresIn: '30d' }
  );
}

export function verifySession(token) {
  try {
    return jwt.verify(token, config.sessionSecret);
  } catch {
    return null;
  }
}
