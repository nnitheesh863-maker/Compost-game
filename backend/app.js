import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import { existsSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

import { connectDatabase, isDatabaseConnected } from './config/database.js';
import levelRoutes from './routes/levelRoutes.js';
import scoreRoutes from './routes/scoreRoutes.js';
import playerRoutes from './routes/playerRoutes.js';
import { errorHandler, NotFoundError } from './middleware/errorHandler.js';
import { attachGameSocket, buildAllowedOrigins } from './sockets/gameSocket.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();

app.set('trust proxy', 1);

app.use(
  helmet({
    contentSecurityPolicy: false
  })
);
app.use(compression());

const allowedOrigins = buildAllowedOrigins();
app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin || allowedOrigins.includes(origin) || process.env.NODE_ENV !== 'production') {
        return cb(null, true);
      }
      return cb(new Error('Not allowed by CORS'));
    },
    credentials: true
  })
);

app.use(express.json({ limit: '256kb' }));
app.use(express.urlencoded({ extended: true, limit: '256kb' }));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false
});
app.use('/api', apiLimiter);

app.get('/api/health', async (_req, res) => {
  const db = await connectDatabase();
  res.json({
    ok: true,
    service: 'compost-master-api',
    dbConnected: db.connected || isDatabaseConnected(),
    timestamp: new Date().toISOString()
  });
});

app.use('/api', levelRoutes);
app.use('/api', scoreRoutes);
app.use('/api', playerRoutes);

// Ensure Socket.IO attaches when invoked via Vercel Express service entrypoint
app.all('/socket.io/*', (req, res, next) => {
  if (req.socket?.server) {
    const io = attachGameSocket(req.socket.server);
    if (io?.engine?.handleRequest) {
      return io.engine.handleRequest(req, res);
    }
  }
  return next();
});

// Serve built frontend when running standalone Express server in production
const distDir = resolve(__dirname, '../frontend/dist');
if (existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/socket.io')) {
      return next();
    }
    return res.sendFile(resolve(distDir, 'index.html'));
  });
}

app.use('/api/*', (req, _res, next) => {
  next(new NotFoundError(`Endpoint not found: ${req.originalUrl}`));
});

app.use(errorHandler);

export default app;
