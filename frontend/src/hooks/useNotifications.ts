import { useEffect } from 'react';
import toast from 'react-hot-toast';
import { connectSocket, disconnectSocket } from '../services/socket.service';

export interface LiveNotification {
  id: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
}

export function useNotifications(userId: number | undefined, token: string | null) {
  useEffect(() => {
    if (!userId || !token) return;

    const socket = connectSocket(token);

    const onConnect = () => {
      console.log('🔌 Socket connected:', socket.id);
    };

    const onNotification = (data: LiveNotification) => {
      console.log('🔔 Live notification:', data);
      if (data.type === 'success') toast.success(data.message);
      else if (data.type === 'error') toast.error(data.message);
      else toast(data.message);
    };

    const onConnectError = (err: Error) => {
      console.error('Socket connection error:', err.message);
    };

    socket.on('connect', onConnect);
    socket.on('notification', onNotification);
    socket.on('connect_error', onConnectError);

    // Only remove these specific listeners on cleanup — don't disconnect
    // the socket itself (it's a singleton that should stay alive)
    return () => {
      socket.off('connect', onConnect);
      socket.off('notification', onNotification);
      socket.off('connect_error', onConnectError);
    };
  }, [userId, token]);

  // Disconnect only when user logs out (userId becomes undefined)
  useEffect(() => {
    if (!userId) {
      disconnectSocket();
    }
  }, [userId]);
}
