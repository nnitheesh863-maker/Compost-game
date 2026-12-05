import 'dotenv/config';
import { createServer } from 'http';
import app from './app.js';
import { connectDatabase } from './config/database.js';
import { attachGameSocket } from './sockets/gameSocket.js';

const PORT = Number(process.env.PORT) || 3001;
const httpServer = createServer(app);
attachGameSocket(httpServer);

async function start() {
  const db = await connectDatabase();
  console.log(
    `[Database] ${db.connected ? 'Connected to MongoDB' : `Offline fallback (${db.reason})`}`
  );

  httpServer.listen(PORT, () => {
    console.log(`[Server] Compost Master backend listening on http://localhost:${PORT}`);
  });
}

start();

process.on('SIGTERM', () => {
  httpServer.close(() => process.exit(0));
});
