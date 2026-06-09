import { Router } from 'express';
import { getAuthUrl, handleCallback, signSession } from '../services/authService.js';
import { asyncHandler } from '../middleware/errors.js';
import { requireAuth, COOKIE_NAME } from '../middleware/auth.js';
import { config, isProd } from '../config/index.js';

const router = Router();

router.get('/google', (_req, res) => {
  res.redirect(getAuthUrl());
});

router.get(
  '/google/callback',
  asyncHandler(async (req, res) => {
    const { code } = req.query;
    if (!code) return res.status(400).send('Code ausente');
    const user = await handleCallback(code);
    const token = signSession(user);
  res.cookie(COOKIE_NAME, token, {
      httpOnly: true,
      secure: isProd,
      sameSite: isProd ? 'none' : 'lax',
      partitioned: isProd,
      maxAge: 30 * 24 * 60 * 60 * 1000,
    });
    res.redirect(config.clientUrl);
  })
);

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});

router.post('/logout', (_req, res) => {
  res.clearCookie(COOKIE_NAME);
  res.json({ ok: true });
});

export default router;
