import { Server } from 'socket.io';
import { gameService } from '../services/gameService.js';

export function buildAllowedOrigins() {
  const raw = process.env.ALLOWED_ORIGINS || 'http://localhost:5173,http://localhost:3001';
  const list = raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  if (process.env.VERCEL_URL) {
    list.push(`https://${process.env.VERCEL_URL}`);
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    list.push(`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`);
  }
  return Array.from(new Set(list));
}

export function attachGameSocket(httpServer) {
  if (httpServer.__compostIo) {
    return httpServer.__compostIo;
  }

  const allowedOrigins = buildAllowedOrigins();
  const io = new Server(httpServer, {
    cors: {
      origin: (origin, cb) => {
        if (!origin || allowedOrigins.includes(origin) || process.env.NODE_ENV !== 'production') {
          return cb(null, true);
        }
        return cb(new Error('Origin not allowed by CORS'));
      },
      methods: ['GET', 'POST']
    },
    transports: ['websocket', 'polling']
  });

  io.on('connection', (socket) => {
    socket.on('game:join', async (payload = {}) => {
      try {
        if (!payload.playerId) return;
        const player = await gameService.getPlayer(String(payload.playerId).slice(0, 64));
        socket.join(`player:${player.playerId}`);
        socket.emit('game:joined', { playerId: player.playerId, bestScore: player.bestScore });
      } catch (err) {
        socket.emit('game:error', { message: err.message });
      }
    });

    socket.on('game:progress', (payload = {}) => {
      if (!payload.playerId) return;
      socket.emit('game:progress:ack', {
        levelNumber: payload.levelNumber,
        status: payload.status || 'active',
        timestamp: Date.now()
      });
    });

    socket.on('score:update', async (payload = {}) => {
      try {
        if (!payload.playerId || !payload.levelNumber) return;
        io.emit('leaderboard:refresh', {
          playerName: payload.playerName || 'Compost Guardian',
          levelNumber: payload.levelNumber,
          score: payload.score
        });
      } catch {
        // Non-fatal broadcast
      }
    });

    socket.on('level:complete', async (payload = {}) => {
      try {
        if (!payload.playerId || !payload.levelNumber) return;
        const saved = await gameService.submitScore(payload);
        socket.emit('level:complete:ack', { ok: true, entry: saved });
      } catch (err) {
        socket.emit('game:error', { message: err.message });
      }
    });

    socket.on('achievement:unlocked', (payload = {}) => {
      if (!payload.playerId || !payload.achievementId) return;
      socket.emit('achievement:ack', {
        achievementId: payload.achievementId,
        label: payload.label
      });
    });
  });

  httpServer.__compostIo = io;
  return io;
}
