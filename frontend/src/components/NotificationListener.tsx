import React from 'react';
import { useNotifications } from '../hooks/useNotifications';
import { useAppSelector } from '../store/hooks';

const NotificationListener: React.FC = () => {
  const { user, token } = useAppSelector((state) => state.auth);
  useNotifications(user?.id, token);
  return null;
};

export default NotificationListener;
