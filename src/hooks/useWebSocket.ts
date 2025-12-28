'use client';

import { useEffect, useState, useCallback } from 'react';
import io, { Socket } from 'socket.io-client';

export interface ChangeEvent {
  id: string;
  db: string;
  collection: string;
  operation: 'insert' | 'update' | 'delete' | 'replace';
  fullDocument?: any;
  documentKey: any;
  updateDescription?: any;
  diff?: any;
  timestamp: string;
  connectionId: string;
}

export function useWebSocket(url: string) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const [events, setEvents] = useState<ChangeEvent[]>([]);

  useEffect(() => {
    const token = typeof window !== 'undefined' 
      ? localStorage.getItem('auth_token') || 'demo-token'
      : 'demo-token';
    
    const newSocket = io(url, {
      auth: { token },
      transports: ['websocket', 'polling'],
    });

    newSocket.on('connect', () => {
      console.log('WebSocket connected');
      setConnected(true);
    });

    newSocket.on('disconnect', () => {
      console.log('WebSocket disconnected');
      setConnected(false);
    });

    newSocket.on('authenticated', (data) => {
      console.log('Authenticated:', data);
    });

    newSocket.on('event', (event: ChangeEvent) => {
      console.log('Received event:', event);
      setEvents(prev => [...prev, event].slice(-100));
    });

    newSocket.on('error', (error) => {
      console.error('WebSocket error:', error);
    });

    setSocket(newSocket);

    return () => {
      newSocket.close();
    };
  }, [url]);

  const subscribe = useCallback((connectionId: string, databaseName: string, filters?: any) => {
    if (socket && connected) {
      console.log('Subscribing to:', { connectionId, databaseName, filters });
      socket.emit('subscribe', {
        connectionId,
        databaseName,
        filters,
      });
    }
  }, [socket, connected]);

  const unsubscribe = useCallback((connectionId: string, databaseName: string) => {
    if (socket && connected) {
      console.log('Unsubscribing from:', { connectionId, databaseName });
      socket.emit('unsubscribe', {
        connectionId,
        databaseName,
      });
    }
  }, [socket, connected]);

  return {
    socket,
    connected,
    events,
    subscribe,
    unsubscribe,
    setEvents,
  };
}