"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.emitNotification = exports.getIO = exports.initSocket = void 0;
const socket_io_1 = require("socket.io");
const jwt_util_1 = require("./jwt.util");
let io;
const initSocket = (httpServer) => {
    io = new socket_io_1.Server(httpServer, {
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
    io.use((socket, next) => {
        var _a, _b, _c;
        const token = ((_a = socket.handshake.auth) === null || _a === void 0 ? void 0 : _a.token) ||
            ((_c = (_b = socket.handshake.headers) === null || _b === void 0 ? void 0 : _b.authorization) === null || _c === void 0 ? void 0 : _c.split(' ')[1]);
        if (!token) {
            return next(new Error('Authentication error: No token provided'));
        }
        try {
            const decoded = (0, jwt_util_1.verifyToken)(token);
            socket.user = decoded;
            next();
        }
        catch (_d) {
            next(new Error('Authentication error: Invalid token'));
        }
    });
    io.on('connection', (socket) => {
        const user = socket.user;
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
exports.initSocket = initSocket;
const getIO = () => {
    if (!io)
        throw new Error('Socket.io not initialized');
    return io;
};
exports.getIO = getIO;
/**
 * Emit a notification to a specific user's room
 */
const emitNotification = (userId, notification) => {
    if (!io)
        return;
    io.to(String(userId)).emit('notification', notification);
};
exports.emitNotification = emitNotification;
//# sourceMappingURL=socket.util.js.map