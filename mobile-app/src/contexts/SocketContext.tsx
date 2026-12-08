import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { io, Socket } from 'socket.io-client';
import { useStore } from '../stores/useStore';
import { Task, DesktopStatus } from '../types';

interface SocketContextValue {
  connected: boolean;
  connect: () => Promise<void>;
  disconnect: () => void;
  status: DesktopStatus | null;
}

const SocketContext = createContext<SocketContextValue | undefined>(undefined);

interface SocketProviderProps {
  children: ReactNode;
  wsUrl: string;
}

export function SocketProvider({ children, wsUrl }: SocketProviderProps) {
  const [connected, setConnected] = useState(false);
  const [status, setStatus] = useState<DesktopStatus | null>(null);
  const { addTask, setConnected: setStoreConnected } = useStore();
  
  const [socket, setSocket] = useState<Socket | null>(null);

  const connect = async () => {
    try {
      const newSocket = io(wsUrl, {
        transports: ['websocket'],
        path: '/socket.io/',
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
        timeout: 20000,
      });

      newSocket.on('connect', () => {
        console.log('Socket connected');
        setConnected(true);
        setStoreConnected(true);
      });

      newSocket.on('disconnect', () => {
        console.log('Socket disconnected');
        setConnected(false);
        setStoreConnected(false);
      });

      newSocket.on('task_update', (task: Task) => {
        addTask(task);
      });

      newSocket.on('agent_status', (agentStatus: DesktopStatus) => {
        setStatus(agentStatus);
      });

      setSocket(newSocket);
    } catch (error) {
      console.error('Socket connection error:', error);
    }
  };

  const disconnect = () => {
    if (socket) {
      socket.disconnect();
      setSocket(null);
      setConnected(false);
      setStoreConnected(false);
    }
  };

  useEffect(() => {
    let mounted = true;
    
    (async () => {
      await connect();
    })();

    return () => {
      mounted = false;
      disconnect();
    };
  }, [wsUrl]);

  return (
    <SocketContext.Provider value={{ connected, connect, disconnect, status }}>
      {children}
    </SocketContext.Provider>
  );
}

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};