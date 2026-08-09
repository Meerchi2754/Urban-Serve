import { Server, Socket } from 'socket.io';
import { Server as HttpServer } from 'http';
import { verifyToken } from './jwt.util';

let io: Server;

export const initSocket = (httpServer: HttpServer): Server => {
  io = new Server(httpServer, {
    cors: {
      origin: [
        'http://localhost:3000',
        'http://localhost:5173',
        process.env.FRONTEND_URL || 'http://localhost:3000',
      ],
      credentials: true,
    },
    transports: ['websocket', 'polling'],
    pingTimeout: 60000,
    pingInterval: 25000,
  });

  io.use((socket: Socket, next: (err?: Error) => void) => {
    const token =
      socket.handshake.auth?.token ||
      socket.handshake.headers?.authorization?.split(' ')[1];

    if (!token) {
      return next(new Error('Authentication error: No token provided'));
    }

    try {
      const decoded = verifyToken(token);
      (socket as any).user = decoded;
      next();
    } catch {
      next(new Error('Authentication error: Invalid token'));
    }
  });

  io.on('connection', (socket: Socket) => {
    const user = (socket as any).user;
    const userId = String(user.userId);

    // Join a private room for this user
    socket.join(userId);
    console.log(`🔌 Socket connected: user ${userId} (${socket.id})`);

    socket.on('disconnect', () => {
      console.log(`🔌 Socket disconnected: user ${userId} (${socket.id})`);
    });
  });

  return io;
};

export const getIO = (): Server => {
  if (!io) throw new Error('Socket.io not initialized');
  return io;
};

/**
 * Emit a notification to a specific user's room
 */
export const emitNotification = (
  userId: number,
  notification: {
    id: string;
    message: string;
    type: string;
    isRead: boolean;
    createdAt: Date;
  }
) => {
  if (!io) return;
  io.to(String(userId)).emit('notification', notification);
};
