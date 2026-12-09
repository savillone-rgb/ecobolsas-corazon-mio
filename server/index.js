import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  parseOrderRequestSchema,
  draftReplyRequestSchema,
} from './validation.js';
import {
  getAiStatus,
  parseOrderHybrid,
  draftReplyHybrid,
} from './aiService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

function createRateLimiter({ windowMs = 60_000, maxRequests = 30 } = {}) {
  const hits = new Map();
  return (req, res, next) => {
    const ip = req.ip || req.socket?.remoteAddress || 'local';
    const now = Date.now();
    const record = hits.get(ip);

    if (!record || now > record.resetAt) {
      hits.set(ip, { count: 1, resetAt: now + windowMs });
      return next();
    }

    if (record.count >= maxRequests) {
      return res.status(429).json({
        error: 'Demasiadas consultas en poco tiempo. Esperá unos segundos y volvé a intentar.',
      });
    }

    record.count += 1;
    return next();
  };
}

export function createApp() {
  const app = express();
  app.disable('x-powered-by');

  // Cabeceras HTTP de seguridad
  app.use((_req, res, next) => {
    res.setHeader(
      'Content-Security-Policy',
      [
        "default-src 'self'",
        "script-src 'self'",
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
        "font-src 'self' https://fonts.gstatic.com data:",
        "img-src 'self' data: blob:",
        "connect-src 'self'",
        "object-src 'none'",
        "base-uri 'self'",
        "frame-ancestors 'none'",
      ].join('; ')
    );
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader(
      'Permissions-Policy',
      'camera=(), microphone=(), geolocation=()'
    );
    next();
  });

  app.use(express.json({ limit: '64kb' }));

  const aiRateLimiter = createRateLimiter({ windowMs: 60_000, maxRequests: 30 });

  app.get('/api/health', (_req, res) => {
    const ai = getAiStatus();
    res.json({
      status: 'ok',
      app: 'Ecobolsas Corazón Mío — Studio de Pedidos',
      ...ai,
      security: {
        serverSideProxy: true,
        secretsExposedToClient: false,
        cspEnabled: true,
        rateLimitEnabled: true,
      },
    });
  });

  app.post('/api/ai/parse-order', aiRateLimiter, async (req, res) => {
    const parsed = parseOrderRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Solicitud inválida.',
      });
    }

    const result = await parseOrderHybrid(parsed.data.text);
    return res.json(result);
  });

  app.post('/api/ai/draft-reply', aiRateLimiter, async (req, res) => {
    const parsed = draftReplyRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Datos de pedido inválidos.',
      });
    }

    const result = await draftReplyHybrid(parsed.data);
    return res.json(result);
  });

  // 404 limpio para rutas API inexistentes
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Endpoint no encontrado.' });
  });

  // Servir build de Vite si existe
  if (fs.existsSync(DIST_DIR)) {
    app.use(express.static(DIST_DIR, { maxAge: '1h' }));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(DIST_DIR, 'index.html'));
    });
  }

  // Manejo de JSON malformado y errores sin exponer stack traces
  app.use((err, _req, res, _next) => {
    if (err?.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'JSON inválido en el cuerpo de la petición.' });
    }
    return res.status(500).json({ error: 'Error interno del servidor.' });
  });

  return app;
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === __filename;

if (isDirectRun) {
  const port = Number(process.env.PORT) || 3000;
  const app = createApp();
  app.listen(port, () => {
    const status = getAiStatus();
    console.log(
      `[Ecobolsas Corazón Mío] Servidor listo en http://localhost:${port} | Modo IA: ${status.aiMode} (${status.model})`
    );
  });
}
