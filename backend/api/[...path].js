import app from '../app.js';
import { attachGameSocket } from '../sockets/gameSocket.js';

export default function handler(req, res) {
  if (res?.socket?.server && !res.socket.server.__compostIo) {
    attachGameSocket(res.socket.server);
  }
  return app(req, res);
}
