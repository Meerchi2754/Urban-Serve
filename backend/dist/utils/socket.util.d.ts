import { Server } from 'socket.io';
import { Server as HttpServer } from 'http';
export declare const initSocket: (httpServer: HttpServer) => Server;
export declare const getIO: () => Server;
/**
 * Emit a notification to a specific user's room
 */
export declare const emitNotification: (userId: number, notification: {
    id: string;
    message: string;
    type: string;
    isRead: boolean;
    createdAt: Date;
}) => void;
//# sourceMappingURL=socket.util.d.ts.map