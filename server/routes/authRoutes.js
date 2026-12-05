import crypto from 'node:crypto';
import express from 'express';
import {
  authenticateToken,
  createRateLimiter,
  hashPassword,
  recordAuditLog,
  requireRole,
  signToken,
  verifyPassword,
} from '../security/auth.js';
import { config } from '../config.js';

export function createAuthRouter(db) {
  const router = express.Router();
  const authLimiter = createRateLimiter({
    windowMs: config.rateLimitWindowMs,
    maxRequests: config.authRateLimitMax,
  });

  router.post('/auth/register', authLimiter, (req, res) => {
    const { username, email, password } = req.body || {};
    if (
      typeof username !== 'string' ||
      !/^[A-Za-z0-9_.-]{3,32}$/.test(username.trim())
    ) {
      return res.status(400).json({
        error: 'Username must be 3-32 characters (letters, numbers, _, ., -).',
        code: 'INVALID_USERNAME',
      });
    }
    if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({ error: 'Valid email address is required.', code: 'INVALID_EMAIL' });
    }
    if (typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({
        error: 'Password must be at least 8 characters.',
        code: 'WEAK_PASSWORD',
      });
    }

    const cleanUser = username.trim();
    const cleanEmail = email.trim().toLowerCase();

    const dup = db
      .prepare('SELECT id FROM users WHERE LOWER(username) = LOWER(?) OR LOWER(email) = LOWER(?)')
      .get(cleanUser, cleanEmail);
    if (dup) {
      return res.status(409).json({
        error: 'Username or email already registered.',
        code: 'USER_EXISTS',
      });
    }

    // First registered account becomes ADMIN; subsequent self-registrations default to OPERATOR
    const userCount = db.prepare('SELECT COUNT(*) AS cnt FROM users').get().cnt;
    const role = userCount === 0 ? 'ADMIN' : 'OPERATOR';
    const id = `usr-${crypto.randomUUID()}`;
    const now = new Date().toISOString();

    db.prepare(
      `INSERT INTO users (id, username, email, password_hash, role, is_active, created_at)
       VALUES (?, ?, ?, ?, ?, 1, ?)`
    ).run(id, cleanUser, cleanEmail, hashPassword(password), role, now);

    recordAuditLog(db, {
      userId: id,
      username: cleanUser,
      action: 'USER_REGISTERED',
      resource: 'users',
      details: `role=${role}`,
      ipAddress: req.ip,
    });

    const token = signToken({ sub: id, username: cleanUser, role });
    res.status(201).json({
      token,
      user: { id, username: cleanUser, email: cleanEmail, role, created_at: now },
    });
  });

  router.post('/auth/login', authLimiter, (req, res) => {
    const { identifier, username, email, password } = req.body || {};
    const loginId = String(identifier || username || email || '').trim();
    if (!loginId || typeof password !== 'string' || !password) {
      return res.status(400).json({
        error: 'Username/email and password are required.',
        code: 'MISSING_CREDENTIALS',
      });
    }

    const user = db
      .prepare(
        'SELECT * FROM users WHERE LOWER(username) = LOWER(?) OR LOWER(email) = LOWER(?)'
      )
      .get(loginId, loginId);

    if (!user || !user.is_active || !verifyPassword(password, user.password_hash)) {
      recordAuditLog(db, {
        username: loginId,
        action: 'LOGIN_FAILED',
        resource: 'auth',
        details: 'Invalid credentials',
        ipAddress: req.ip,
      });
      return res.status(401).json({
        error: 'Invalid credentials.',
        code: 'INVALID_CREDENTIALS',
      });
    }

    const now = new Date().toISOString();
    db.prepare('UPDATE users SET last_login_at = ? WHERE id = ?').run(now, user.id);

    recordAuditLog(db, {
      userId: user.id,
      username: user.username,
      action: 'LOGIN_SUCCESS',
      resource: 'auth',
      ipAddress: req.ip,
    });

    const token = signToken({ sub: user.id, username: user.username, role: user.role });
    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        last_login_at: now,
      },
    });
  });

  router.get('/auth/me', authenticateToken(db), (req, res) => {
    res.json({ user: req.user });
  });

  router.get('/users', authenticateToken(db), requireRole('ADMIN'), (_req, res) => {
    const users = db
      .prepare(
        'SELECT id, username, email, role, is_active, created_at, last_login_at FROM users ORDER BY created_at ASC'
      )
      .all();
    res.json({ users });
  });

  router.patch(
    '/users/:id/role',
    authenticateToken(db),
    requireRole('ADMIN'),
    (req, res) => {
      const { role } = req.body || {};
      if (role !== 'ADMIN' && role !== 'OPERATOR') {
        return res.status(400).json({ error: 'Role must be ADMIN or OPERATOR.', code: 'INVALID_ROLE' });
      }
      const existing = db.prepare('SELECT id, username FROM users WHERE id = ?').get(req.params.id);
      if (!existing) {
        return res.status(404).json({ error: 'User not found.', code: 'NOT_FOUND' });
      }
      db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role, req.params.id);
      recordAuditLog(db, {
        userId: req.user.id,
        username: req.user.username,
        action: 'USER_ROLE_UPDATED',
        resource: `users/${req.params.id}`,
        details: `new_role=${role}`,
        ipAddress: req.ip,
      });
      res.json({ ok: true, id: req.params.id, role });
    }
  );

  return router;
}
