// Socket Provider - Initialize socket connection
import { useEffect, useState, createContext, useContext, ReactNode } from 'react';
import { socketService } from '@/services';
import { useUserStore } from '@/store';
import { logger } from '@/services';

interface SocketContextType {
  connected: boolean;
  socketId?: string;
}

const SocketContext = createContext<SocketContextType>({ connected: false });

export const useSocket = () => useContext(SocketContext);

interface SocketProviderProps {
  children: ReactNode;
}

export const SocketProvider: React.FC<SocketProviderProps> = ({ children }) => {
  const [connected, setConnected] = useState(false);
  const [socketId, setSocketId] = useState<string>();
  const user = useUserStore((state) => state.user);

  useEffect(() => {
    if (!user) return;

    const connect = async () => {
      try {
        const token = localStorage.getItem('auth_token');
        await socketService.connect(token || undefined);
        setConnected(socketService.connected);
        setSocketId(socketService.socketId);
      } catch (error) {
        logger.error('Failed to connect socket', {}, error as Error);
      }
    };

    connect();

    // Listen to connection changes
    const checkConnection = setInterval(() => {
      setConnected(socketService.connected);
      setSocketId(socketService.socketId);
    }, 1000);

    return () => {
      clearInterval(checkConnection);
      socketService.disconnect();
    };
  }, [user]);

  return (
    <SocketContext.Provider value={{ connected, socketId }}>
      {children}
    </SocketContext.Provider>
  );
};

