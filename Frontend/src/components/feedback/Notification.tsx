// Notification Component
import React, { useEffect } from 'react';
import { useUIStore } from '@/store';
import { clsx } from '@/utils';

export const NotificationContainer: React.FC = () => {
  const notifications = useUIStore((state) => state.notifications);
  const removeNotification = useUIStore((state) => state.removeNotification);

  return (
    <div className="notifications-container">
      {notifications.map((notification) => (
        <Notification
          key={notification.id}
          notification={notification}
          onClose={() => removeNotification(notification.id)}
        />
      ))}
    </div>
  );
};

interface NotificationProps {
  notification: {
    id: string;
    type: 'info' | 'success' | 'warning' | 'error';
    message: string;
    duration?: number;
  };
  onClose: () => void;
}

const Notification: React.FC<NotificationProps> = ({ notification, onClose }) => {
  useEffect(() => {
    if (notification.duration) {
      const timer = setTimeout(onClose, notification.duration);
      return () => clearTimeout(timer);
    }
  }, [notification.duration, onClose]);

  return (
    <div
      className={clsx('notification', `notification--${notification.type}`)}
      onClick={onClose}
    >
      <span>{notification.message}</span>
      <button className="notification-close" onClick={onClose}>×</button>
    </div>
  );
};

