// ==========================================
// FILE: src/hooks/useWebSocket.ts
// ==========================================
'use client';

import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';

interface ChangeEvent {
  id: string;
  db: string;
  collection: string;
  operation: 'insert' | 'update' | 'delete' | 'replace';
  timestamp: string;
  fullDocument?: any;
  documentKey?: any;
  updateDescription?: any;
  diff?: any;
  connectionId: string;
}

interface SubscribePayload {
  connectionId: string;
  databaseName: string;
  collectionName?: string;
  filters?: {
    operations?: string[];
    collections?: string[];
  };
}

export function useWebSocket() {
  const [connected, setConnected] = useState(false);
  const [events, setEvents] = useState<ChangeEvent[]>([]);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:4000';
    
    const socket = io(wsUrl, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('WebSocket connected');
      setConnected(true);
    });

    socket.on('disconnect', () => {
      console.log('WebSocket disconnected');
      setConnected(false);
    });

    socket.on('authenticated', (data) => {
      console.log('WebSocket authenticated:', data);
    });

    socket.on('event', (event: ChangeEvent) => {
      console.log('Received event:', event);
      setEvents((prev) => [...prev, event].slice(-100)); // Keep last 100 events
    });

    socket.on('subscribed', (data) => {
      console.log('Subscribed to stream:', data);
    });

    socket.on('unsubscribed', (data) => {
      console.log('Unsubscribed from stream:', data);
    });

    socket.on('error', (error) => {
      console.error('WebSocket error:', error);
    });

    socket.on('connect_error', (error) => {
      console.error('Connection error:', error);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const subscribe = (payload: SubscribePayload) => {
    if (socketRef.current?.connected) {
      console.log('Subscribing to:', payload);
      socketRef.current.emit('subscribe', payload);
    } else {
      console.error('Socket not connected, cannot subscribe');
    }
  };

  const unsubscribe = (payload: SubscribePayload) => {
    if (socketRef.current?.connected) {
      console.log('Unsubscribing from:', payload);
      socketRef.current.emit('unsubscribe', payload);
    }
  };

  const clearEvents = () => {
    setEvents([]);
  };

  return {
    connected,
    events,
    subscribe,
    unsubscribe,
    clearEvents,
  };
}