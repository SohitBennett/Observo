// // ==========================================
// // FILE: src/controllers/streamController.ts
// // ==========================================
// import { ObjectId } from 'mongodb';
// import streamService, {
//   NormalizedChangeEvent,
//   ChangeEventHandler,
// } from '../services/streamService';
// import logger from '../utils/logger';

// export interface StreamSubscription {
//   connectionId: string;
//   databaseName: string;
//   collectionName?: string;
//   filters?: StreamFilters;
// }

// export interface StreamFilters {
//   operations?: ('insert' | 'update' | 'delete')[];
//   collections?: string[];
// }

// class StreamController {
//   async startStream(
//     userId: ObjectId,
//     subscription: StreamSubscription
//   ): Promise<void> {
//     // Verify user owns this connection
//     // const connection = await connectionsCollection.findOne({
//     //   _id: new ObjectId(subscription.connectionId),
//     //   userId
//     // });

//     await streamService.startWatching(
//       subscription.connectionId,
//       subscription.databaseName,
//       subscription.collectionName
//     );

//     logger.info(
//       `Stream started for user ${userId}: ${subscription.connectionId}/${subscription.databaseName}`
//     );
//   }

//   async stopStream(
//     userId: ObjectId,
//     subscription: StreamSubscription
//   ): Promise<void> {
//     await streamService.stopWatching(
//       subscription.connectionId,
//       subscription.databaseName,
//       subscription.collectionName
//     );

//     logger.info(
//       `Stream stopped for user ${userId}: ${subscription.connectionId}/${subscription.databaseName}`
//     );
//   }

//   subscribeToEvents(
//     subscription: StreamSubscription,
//     handler: ChangeEventHandler
//   ): () => void {
//     const streamKey = `${subscription.connectionId}:${subscription.databaseName}:${
//       subscription.collectionName || '*'
//     }`;

//     const wrappedHandler: ChangeEventHandler = (event) => {
//       if (this.matchesFilters(event, subscription.filters)) {
//         handler(event);
//       }
//     };

//     return streamService.subscribe(streamKey, wrappedHandler);
//   }

//   private matchesFilters(
//     event: NormalizedChangeEvent,
//     filters?: StreamFilters
//   ): boolean {
//     if (!filters) return true;

//     if (filters.operations && !filters.operations.includes(event.operation)) {
//       return false;
//     }

//     if (
//       filters.collections &&
//       !filters.collections.includes(event.collection)
//     ) {
//       return false;
//     }

//     return true;
//   }
// }

// export default new StreamController();





// ==========================================
// FILE: src/controllers/streamController.ts
// ==========================================
import streamService, {
  NormalizedChangeEvent,
  ChangeEventHandler,
} from '../services/streamService';
import appDatabase from '../config/appDatabase';
import { ObjectId } from 'mongodb';
import logger from '../utils/logger';

export interface StreamSubscription {
  connectionId: string;
  databaseName: string;
  collectionName?: string;
  filters?: StreamFilters;
}

export interface StreamFilters {
  operations?: ('insert' | 'update' | 'delete')[];
  collections?: string[];
}

class StreamController {
  async startStream(
    ownerId: string,
    subscription: StreamSubscription
  ): Promise<void> {
    // Verify user owns this connection
    const connection = await appDatabase.connections().findOne({
      _id: new ObjectId(subscription.connectionId),
      ownerId,
    });

    if (!connection) {
      throw new Error('Connection not found or access denied');
    }

    await streamService.startWatching(
      subscription.connectionId,
      subscription.databaseName,
      subscription.collectionName
    );

    logger.info(
      `Stream started for owner ${ownerId}: ${subscription.connectionId}/${subscription.databaseName}`
    );
  }

  async stopStream(
    ownerId: string,
    subscription: StreamSubscription
  ): Promise<void> {
    await streamService.stopWatching(
      subscription.connectionId,
      subscription.databaseName,
      subscription.collectionName
    );

    logger.info(
      `Stream stopped for owner ${ownerId}: ${subscription.connectionId}/${subscription.databaseName}`
    );
  }

  subscribeToEvents(
    subscription: StreamSubscription,
    handler: ChangeEventHandler
  ): () => void {
    const streamKey = `${subscription.connectionId}:${subscription.databaseName}:${
      subscription.collectionName || '*'
    }`;

    const wrappedHandler: ChangeEventHandler = (event) => {
      if (this.matchesFilters(event, subscription.filters)) {
        handler(event);
      }
    };

    return streamService.subscribe(streamKey, wrappedHandler);
  }

  private matchesFilters(
    event: NormalizedChangeEvent,
    filters?: StreamFilters
  ): boolean {
    if (!filters) return true;

    if (filters.operations && !filters.operations.includes(event.operation)) {
      return false;
    }

    if (
      filters.collections &&
      !filters.collections.includes(event.collection)
    ) {
      return false;
    }

    return true;
  }
}

export default new StreamController();