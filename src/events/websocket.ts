// // ==========================================
// // FILE: src/events/websocket.ts
// // ==========================================
// import { Server as HTTPServer } from 'http';
// import { Server, Socket } from 'socket.io';
// import { ObjectId } from 'mongodb';
// import streamController from '../controllers/streamController';
// import { NormalizedChangeEvent } from '../services/streamService';
// import logger from '../utils/logger';

// export interface SocketData {
//   userId: ObjectId;
//   authenticated: boolean;
// }

// export interface StreamMessage {
//   type: 'subscribe' | 'unsubscribe' | 'event' | 'error';
//   payload: any;
// }

// export interface SubscribePayload {
//   connectionId: string;
//   databaseName: string;
//   collectionName?: string;
//   filters?: {
//     operations?: string[];
//     collections?: string[];
//   };
// }

// class WebSocketServer {
//   private io: Server | null = null;
//   private subscriptions = new Map<string, () => void>();

//   initialize(httpServer: HTTPServer): void {
//     this.io = new Server(httpServer, {
//       cors: {
//         origin: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
//         methods: ['GET', 'POST'],
//         credentials: true,
//       },
//       transports: ['websocket', 'polling'],
//     });

//     this.io.on('connection', (socket) => {
//       logger.info(`Client connected: ${socket.id}`);
//       this.handleConnection(socket);
//     });

//     logger.info('WebSocket server initialized');
//   }

//   private handleConnection(socket: Socket<any, any, any, SocketData>): void {
//     // Authenticate the socket
//     this.authenticateSocket(socket);

//     // Handle subscribe event
//     socket.on('subscribe', (payload: SubscribePayload) => {
//       this.handleSubscribe(socket, payload);
//     });

//     // Handle unsubscribe event
//     socket.on('unsubscribe', (payload: SubscribePayload) => {
//       this.handleUnsubscribe(socket, payload);
//     });

//     // Handle disconnect
//     socket.on('disconnect', () => {
//       this.handleDisconnect(socket);
//     });

//     // Handle errors
//     socket.on('error', (error) => {
//       logger.error(`Socket error: ${socket.id}`, error);
//     });
//   }

//   private async authenticateSocket(
//     socket: Socket<any, any, any, SocketData>
//   ): Promise<void> {
//     try {
//       // Extract auth token from handshake
//       const token = socket.handshake.auth.token;
      
//       if (!token) {
//         socket.emit('error', { message: 'Authentication required' });
//         socket.disconnect();
//         return;
//       }

//       // Verify token and get user ID (implement your auth logic)
//       // const userId = await verifyToken(token);
//       const userId = new ObjectId(); // Mock user ID

//       socket.data.userId = userId;
//       socket.data.authenticated = true;

//       socket.emit('authenticated', { success: true });
//       logger.info(`Socket authenticated: ${socket.id} for user ${userId}`);
//     } catch (error) {
//       logger.error(`Authentication failed for socket: ${socket.id}`, error);
//       socket.emit('error', { message: 'Authentication failed' });
//       socket.disconnect();
//     }
//   }

//   private async handleSubscribe(
//     socket: Socket<any, any, any, SocketData>,
//     payload: SubscribePayload
//   ): Promise<void> {
//     try {
//       if (!socket.data.authenticated) {
//         socket.emit('error', { message: 'Not authenticated' });
//         return;
//       }

//       const subscriptionKey = this.getSubscriptionKey(socket.id, payload);
      
//       // Check if already subscribed
//       if (this.subscriptions.has(subscriptionKey)) {
//         logger.warn(`Already subscribed: ${subscriptionKey}`);
//         return;
//       }

//       // Start the stream
//       await streamController.startStream(socket.data.userId, {
//         connectionId: payload.connectionId,
//         databaseName: payload.databaseName,
//         collectionName: payload.collectionName,
//         filters: payload.filters,
//       });

//       // Subscribe to events
//       const unsubscribe = streamController.subscribeToEvents(
//         {
//           connectionId: payload.connectionId,
//           databaseName: payload.databaseName,
//           collectionName: payload.collectionName,
//           filters: payload.filters,
//         },
//         (event: NormalizedChangeEvent) => {
//           socket.emit('event', event);
//         }
//       );

//       this.subscriptions.set(subscriptionKey, unsubscribe);

//       socket.emit('subscribed', {
//         connectionId: payload.connectionId,
//         databaseName: payload.databaseName,
//         collectionName: payload.collectionName,
//       });

//       logger.info(`Subscription created: ${subscriptionKey}`);
//     } catch (error: any) {
//       logger.error('Failed to subscribe', error);
//       socket.emit('error', {
//         message: error.message || 'Failed to subscribe to stream',
//       });
//     }
//   }

//   private async handleUnsubscribe(
//     socket: Socket<any, any, any, SocketData>,
//     payload: SubscribePayload
//   ): Promise<void> {
//     try {
//       const subscriptionKey = this.getSubscriptionKey(socket.id, payload);
      
//       const unsubscribe = this.subscriptions.get(subscriptionKey);
//       if (unsubscribe) {
//         unsubscribe();
//         this.subscriptions.delete(subscriptionKey);

//         await streamController.stopStream(socket.data.userId, {
//           connectionId: payload.connectionId,
//           databaseName: payload.databaseName,
//           collectionName: payload.collectionName,
//         });

//         socket.emit('unsubscribed', {
//           connectionId: payload.connectionId,
//           databaseName: payload.databaseName,
//         });

//         logger.info(`Subscription removed: ${subscriptionKey}`);
//       }
//     } catch (error: any) {
//       logger.error('Failed to unsubscribe', error);
//       socket.emit('error', {
//         message: error.message || 'Failed to unsubscribe from stream',
//       });
//     }
//   }

//   private handleDisconnect(socket: Socket<any, any, any, SocketData>): void {
//     // Clean up all subscriptions for this socket
//     const socketSubscriptions = Array.from(this.subscriptions.keys()).filter(
//       (key) => key.startsWith(socket.id)
//     );

//     for (const key of socketSubscriptions) {
//       const unsubscribe = this.subscriptions.get(key);
//       if (unsubscribe) {
//         unsubscribe();
//         this.subscriptions.delete(key);
//       }
//     }

//     logger.info(`Client disconnected: ${socket.id}`);
//   }

//   private getSubscriptionKey(
//     socketId: string,
//     payload: SubscribePayload
//   ): string {
//     return `${socketId}:${payload.connectionId}:${payload.databaseName}:${
//       payload.collectionName || '*'
//     }`;
//   }

//   broadcast(event: string, data: any): void {
//     if (this.io) {
//       this.io.emit(event, data);
//     }
//   }

//   emitToUser(userId: ObjectId, event: string, data: any): void {
//     if (this.io) {
//       // Find all sockets for this user
//       this.io.sockets.sockets.forEach((socket) => {
//         if (
//           socket.data.userId &&
//           socket.data.userId.toString() === userId.toString()
//         ) {
//           socket.emit(event, data);
//         }
//       });
//     }
//   }
// }

// export default new WebSocketServer();



// ==========================================
// FILE: src/events/websocket.ts
// ==========================================
import { Server as HTTPServer } from 'http';
import { Server, Socket } from 'socket.io';
import streamController from '../controllers/streamController';
import { NormalizedChangeEvent } from '../services/streamService';
import logger from '../utils/logger';
import { MOCK_OWNER_ID } from '../config/constants';

export interface SocketData {
  ownerId: string;
  authenticated: boolean;
}

export interface StreamMessage {
  type: 'subscribe' | 'unsubscribe' | 'event' | 'error';
  payload: any;
}

export interface SubscribePayload {
  connectionId: string;
  databaseName: string;
  collectionName?: string;
  filters?: {
    operations?: string[];
    collections?: string[];
  };
}

class WebSocketServer {
  private io: Server | null = null;
  private subscriptions = new Map<string, () => void>();

  initialize(httpServer: HTTPServer): void {
    this.io = new Server(httpServer, {
      cors: {
        origin: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:4000',
        methods: ['GET', 'POST'],
        credentials: true,
      },
      transports: ['websocket', 'polling'],
    });

    this.io.on('connection', (socket) => {
      logger.info(`Client connected: ${socket.id}`);
      this.handleConnection(socket);
    });

    logger.info('✅ WebSocket server initialized');
  }

  private handleConnection(socket: Socket<any, any, any, SocketData>): void {
    // For now, use mock authentication
    socket.data.ownerId = MOCK_OWNER_ID;
    socket.data.authenticated = true;
    
    socket.emit('authenticated', { success: true });
    logger.info(`Socket authenticated: ${socket.id} for owner ${MOCK_OWNER_ID}`);

    // Handle subscribe event
    socket.on('subscribe', (payload: SubscribePayload) => {
      this.handleSubscribe(socket, payload);
    });

    // Handle unsubscribe event
    socket.on('unsubscribe', (payload: SubscribePayload) => {
      this.handleUnsubscribe(socket, payload);
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      this.handleDisconnect(socket);
    });

    // Handle errors
    socket.on('error', (error) => {
      logger.error(`Socket error: ${socket.id}`, error);
    });
  }

  private async handleSubscribe(
    socket: Socket<any, any, any, SocketData>,
    payload: SubscribePayload
  ): Promise<void> {
    try {
      if (!socket.data.authenticated) {
        socket.emit('error', { message: 'Not authenticated' });
        return;
      }

      const subscriptionKey = this.getSubscriptionKey(socket.id, payload);
      
      // Check if already subscribed
      if (this.subscriptions.has(subscriptionKey)) {
        logger.warn(`Already subscribed: ${subscriptionKey}`);
        return;
      }

      logger.info(`Starting stream for connection: ${payload.connectionId}, database: ${payload.databaseName}`);

      // Start the stream
      await streamController.startStream(socket.data.ownerId, {
        connectionId: payload.connectionId,
        databaseName: payload.databaseName,
        collectionName: payload.collectionName,
        filters: payload.filters,
      });

      // Subscribe to events
      const unsubscribe = streamController.subscribeToEvents(
        {
          connectionId: payload.connectionId,
          databaseName: payload.databaseName,
          collectionName: payload.collectionName,
          filters: payload.filters,
        },
        (event: NormalizedChangeEvent) => {
          socket.emit('event', event);
        }
      );

      this.subscriptions.set(subscriptionKey, unsubscribe);

      socket.emit('subscribed', {
        connectionId: payload.connectionId,
        databaseName: payload.databaseName,
        collectionName: payload.collectionName,
      });

      logger.info(`✅ Subscription created: ${subscriptionKey}`);
    } catch (error: any) {
      logger.error('Failed to subscribe', error);
      socket.emit('error', {
        message: error.message || 'Failed to subscribe to stream',
      });
    }
  }

  private async handleUnsubscribe(
    socket: Socket<any, any, any, SocketData>,
    payload: SubscribePayload
  ): Promise<void> {
    try {
      const subscriptionKey = this.getSubscriptionKey(socket.id, payload);
      
      const unsubscribe = this.subscriptions.get(subscriptionKey);
      if (unsubscribe) {
        unsubscribe();
        this.subscriptions.delete(subscriptionKey);

        await streamController.stopStream(socket.data.ownerId, {
          connectionId: payload.connectionId,
          databaseName: payload.databaseName,
          collectionName: payload.collectionName,
        });

        socket.emit('unsubscribed', {
          connectionId: payload.connectionId,
          databaseName: payload.databaseName,
        });

        logger.info(`Subscription removed: ${subscriptionKey}`);
      }
    } catch (error: any) {
      logger.error('Failed to unsubscribe', error);
      socket.emit('error', {
        message: error.message || 'Failed to unsubscribe from stream',
      });
    }
  }

  private handleDisconnect(socket: Socket<any, any, any, SocketData>): void {
    // Clean up all subscriptions for this socket
    const socketSubscriptions = Array.from(this.subscriptions.keys()).filter(
      (key) => key.startsWith(socket.id)
    );

    for (const key of socketSubscriptions) {
      const unsubscribe = this.subscriptions.get(key);
      if (unsubscribe) {
        unsubscribe();
        this.subscriptions.delete(key);
      }
    }

    logger.info(`Client disconnected: ${socket.id}`);
  }

  private getSubscriptionKey(
    socketId: string,
    payload: SubscribePayload
  ): string {
    return `${socketId}:${payload.connectionId}:${payload.databaseName}:${
      payload.collectionName || '*'
    }`;
  }

  broadcast(event: string, data: any): void {
    if (this.io) {
      this.io.emit(event, data);
    }
  }

  emitToOwner(ownerId: string, event: string, data: any): void {
    if (this.io) {
      this.io.sockets.sockets.forEach((socket) => {
        if (
          socket.data.ownerId &&
          socket.data.ownerId === ownerId
        ) {
          socket.emit(event, data);
        }
      });
    }
  }
}

export default new WebSocketServer();