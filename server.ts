import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { closePool } from './src/db/index.ts';
import {
  createCapsuleForUser,
  deleteCapsuleByIdForUser,
  getCapsuleByIdForUser,
  getDatabaseNow,
  getOrCreateUser,
  listCapsulesForUser,
} from './src/db/capsules.ts';
import { requireAuth, type AuthRequest } from './src/middleware/auth.ts';
import { HttpError, errorHandler } from './src/server/errors.ts';
import {
  assertValidUuid,
  parseStatusFilter,
  validateCreateCapsuleBody,
} from './src/server/validation.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env['PORT'] ?? 3000);
const isProd = process.env['NODE_ENV'] === 'production';
const serveStatic = process.env['SERVE_STATIC'] !== 'false';

// Exact allowlist parsed from comma-separated ALLOWED_ORIGINS (never wildcard '*')
const allowedOrigins = new Set(
  (process.env['ALLOWED_ORIGINS'] ?? '')
    .split(',')
    .map((entry) => entry.trim().replace(/\/+$/, ''))
    .filter((entry) => {
      try {
        const parsed = new URL(entry);
        return parsed.protocol === 'https:' || parsed.protocol === 'http:';
      } catch {
        return false;
      }
    }),
);

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', true);

// Strict allowlisted CORS & OPTIONS preflight handling for cross-origin Vercel -> Cloud Run calls
app.use('/api', (req: Request, res: Response, next: NextFunction) => {
  const originHeader = req.headers.origin;
  const normalizedOrigin =
    typeof originHeader === 'string' ? originHeader.trim().replace(/\/+$/, '') : '';

  if (normalizedOrigin) {
    res.vary('Origin');

    if (allowedOrigins.has(normalizedOrigin)) {
      res.setHeader('Access-Control-Allow-Origin', normalizedOrigin);
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
      res.setHeader('Access-Control-Max-Age', '86400');

      if (req.method === 'OPTIONS') {
        res.status(204).end();
        return;
      }
    } else {
      // Allow same-origin requests whose Origin matches Host or X-Forwarded-Host (proxy-safe)
      const host = req.get('host');
      const forwardedHost = req.get('x-forwarded-host')?.split(',')[0]?.trim();
      const candidateHosts = [host, forwardedHost].filter((h): h is string => Boolean(h));
      const isSameOrigin = candidateHosts.some(
        (h) => normalizedOrigin === `https://${h}` || normalizedOrigin === `http://${h}`,
      );

      if (!isSameOrigin) {
        res.status(403).json({ error: 'Origin not allowed.' });
        return;
      }
    }
  } else if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  next();
});

app.use(express.json({ limit: '64kb' }));

const asyncHandler =
  (fn: (req: AuthRequest, res: Response, next: NextFunction) => Promise<void>) =>
  (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req as AuthRequest, res, next)).catch(next);
  };

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', serverTime: new Date().toISOString() });
});

// Create a new time capsule (validated against authoritative PostgreSQL clock)
app.post(
  '/api/capsules',
  requireAuth,
  asyncHandler(async (req, res) => {
    const dbNow = await getDatabaseNow();
    const validated = validateCreateCapsuleBody(req.body, dbNow.getTime());
    const user = await getOrCreateUser(req.user!.uid, req.user!.email ?? '');
    const result = await createCapsuleForUser(user.id, validated);
    res.status(201).json(result);
  }),
);

// List capsules belonging strictly to the signed-in user (masked in SQL when locked)
app.get(
  '/api/capsules',
  requireAuth,
  asyncHandler(async (req, res) => {
    const filter = parseStatusFilter(req.query['status']);
    const user = await getOrCreateUser(req.user!.uid, req.user!.email ?? '');
    const result = await listCapsulesForUser(user.id, filter);
    res.json(result);
  }),
);

// Fetch a single capsule by ID (ownership + DB-clock unlock enforced)
app.get(
  '/api/capsules/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const capsuleId = assertValidUuid(req.params['id']);
    const user = await getOrCreateUser(req.user!.uid, req.user!.email ?? '');
    const result = await getCapsuleByIdForUser(user.id, capsuleId);
    if (!result) {
      throw new HttpError(404, 'Capsule not found.');
    }
    res.json(result);
  }),
);

// Explicitly prohibit modifying unlock_at or capsule contents after creation
app.put('/api/capsules/:id', requireAuth, (_req, _res, next) => {
  next(new HttpError(405, 'Capsules are immutable after sealing and cannot be modified.'));
});

app.patch('/api/capsules/:id', requireAuth, (_req, _res, next) => {
  next(new HttpError(405, 'Capsules are immutable after sealing and cannot be modified.'));
});

// Delete a capsule owned by the signed-in user
app.delete(
  '/api/capsules/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const capsuleId = assertValidUuid(req.params['id']);
    const user = await getOrCreateUser(req.user!.uid, req.user!.email ?? '');
    const deleted = await deleteCapsuleByIdForUser(user.id, capsuleId);
    if (!deleted) {
      throw new HttpError(404, 'Capsule not found.');
    }
    res.status(200).json({ deleted: true, id: capsuleId });
  }),
);

// Return clean 404 JSON for unknown API routes
app.use('/api/*', (_req, _res, next) => {
  next(new HttpError(404, 'API endpoint not found.'));
});

// Centralized API error handler
app.use(errorHandler);

async function startServer() {
  if (!isProd) {
    // Dynamic import keeps Vite out of production API-only containers
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (serveStatic) {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    } else {
      app.get('/', (_req, res) => {
        res.json({ service: 'TimeCapsule API', status: 'ok' });
      });
    }
  } else {
    // API-only production mode (frontend deployed separately on Vercel)
    app.get('/', (_req, res) => {
      res.json({ service: 'TimeCapsule API', status: 'ok' });
    });
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(
      `TimeCapsule server listening on http://0.0.0.0:${PORT} (mode=${isProd ? (serveStatic ? 'production' : 'api-only') : 'development'})`,
    );
  });

  let shuttingDown = false;
  const shutdown = (signal: NodeJS.Signals) => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`Received ${signal}; shutting down gracefully...`);

    const forceExitTimer = setTimeout(() => {
      console.error('Graceful shutdown timed out; exiting.');
      process.exit(1);
    }, 10_000);
    forceExitTimer.unref();

    server.close((closeError) => {
      if (closeError) {
        console.error('Error closing HTTP server:', closeError);
      }
      closePool()
        .catch((poolError) => {
          console.error('Error closing database pool:', poolError);
        })
        .finally(() => {
          clearTimeout(forceExitTimer);
          process.exit(closeError ? 1 : 0);
        });
    });
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

startServer().catch((error) => {
  console.error('Failed to start TimeCapsule server:', error);
  process.exit(1);
});
