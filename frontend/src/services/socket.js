import { io } from 'socket.io-client';

class SocketService {
  constructor() {
    this.socket = null;
    this.connected = false;
    this.listeners = new Set();
  }

  connect(playerProfile) {
    if (this.socket) return;

    const env = typeof import.meta !== 'undefined' ? import.meta.env : undefined;
    const url = env?.VITE_SOCKET_URL || window.location.origin;
    const rawTransports = env?.VITE_SOCKET_TRANSPORTS || 'websocket,polling';
    const transports = rawTransports
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      this.socket = io(url, {
        transports: transports.length ? transports : ['websocket'],
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1200,
        reconnectionDelayMax: 10000,
        timeout: 5000,
        autoConnect: true
      });

      this.socket.on('connect', () => {
        this.connected = true;
        this._notifyStatus(true);
        if (playerProfile?.playerId) {
          this.socket.emit('game:join', {
            playerId: playerProfile.playerId,
            playerName: playerProfile.name
          });
        }
      });

      this.socket.on('disconnect', () => {
        this.connected = false;
        this._notifyStatus(false);
      });

      this.socket.on('connect_error', () => {
        this.connected = false;
        this._notifyStatus(false);
      });
    } catch {
      this.connected = false;
    }
  }

  onStatusChange(cb) {
    this.listeners.add(cb);
    cb(this.connected);
    return () => this.listeners.delete(cb);
  }

  _notifyStatus(status) {
    for (const cb of this.listeners) {
      cb(status);
    }
  }

  emit(event, payload) {
    if (!this.socket || !this.connected) return;
    this.socket.emit(event, payload);
  }
}

export const socketService = new SocketService();
