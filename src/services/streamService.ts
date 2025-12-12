// ==========================================
// FILE: src/services/streamService.ts
// ==========================================
import {
  ChangeStream,
  ChangeStreamDocument,
  ChangeStreamOptions,
} from 'mongodb';
import dbService from './dbService';
import logger from '../utils/logger';
import { calculateDiff } from '../utils/diff';

export interface NormalizedChangeEvent {
  id: string;
  db: string;
  collection: string;
  operation: 'insert' | 'update' | 'delete' | 'replace';
  fullDocument?: any;
  documentKey: any;
  updateDescription?: {
    updatedFields?: any;
    removedFields?: string[];
    truncatedArrays?: any[];
  };
  diff?: any;
  timestamp: string;
  connectionId: string;
}

export type ChangeEventHandler = (event: NormalizedChangeEvent) => void;

class StreamService {
  private handlers: Map<string, Set<ChangeEventHandler>> = new Map();
  private activeStreams: Map<string, ChangeStream> = new Map();

  async startWatching(
    connectionId: string,
    databaseName: string,
    collectionName?: string
  ): Promise<void> {
    const streamKey = `${connectionId}:${databaseName}:${collectionName || '*'}`;
    
    if (this.activeStreams.has(streamKey)) {
      logger.debug(`Stream already active: ${streamKey}`);
      return;
    }

    const manager = dbService.getConnection(connectionId);
    if (!manager) {
      throw new Error(`Connection not found: ${connectionId}`);
    }

    const db = manager.databases.get(databaseName);
    if (!db) {
      throw new Error(`Database not found: ${databaseName}`);
    }

    const options: ChangeStreamOptions = {
      fullDocument: 'updateLookup',
      fullDocumentBeforeChange: 'whenAvailable',
    };

    let changeStream: ChangeStream;
    
    if (collectionName) {
      const collection = db.collection(collectionName);
      changeStream = collection.watch([], options);
    } else {
      changeStream = db.watch([], options);
    }

    this.activeStreams.set(streamKey, changeStream);

    changeStream.on('change', (change: ChangeStreamDocument) => {
      const normalized = this.normalizeChangeEvent(
        change,
        connectionId,
        databaseName
      );
      this.emitEvent(streamKey, normalized);
    });

    changeStream.on('error', (error) => {
      logger.error(`Change stream error: ${streamKey}`, error);
      this.handleStreamError(streamKey, connectionId, databaseName, collectionName);
    });

    logger.info(`Started watching: ${streamKey}`);
  }

  async stopWatching(
    connectionId: string,
    databaseName: string,
    collectionName?: string
  ): Promise<void> {
    const streamKey = `${connectionId}:${databaseName}:${collectionName || '*'}`;
    const stream = this.activeStreams.get(streamKey);
    
    if (stream) {
      await stream.close();
      this.activeStreams.delete(streamKey);
      logger.info(`Stopped watching: ${streamKey}`);
    }
  }

  subscribe(streamKey: string, handler: ChangeEventHandler): () => void {
    if (!this.handlers.has(streamKey)) {
      this.handlers.set(streamKey, new Set());
    }
    
    this.handlers.get(streamKey)!.add(handler);
    
    return () => {
      const handlers = this.handlers.get(streamKey);
      if (handlers) {
        handlers.delete(handler);
        if (handlers.size === 0) {
          this.handlers.delete(streamKey);
        }
      }
    };
  }

  private normalizeChangeEvent(
    change: ChangeStreamDocument,
    connectionId: string,
    databaseName: string
  ): NormalizedChangeEvent {
    const event: NormalizedChangeEvent = {
      id: change._id.toString(),
      db: databaseName,
      collection: change.ns?.coll || 'unknown',
      operation: change.operationType as any,
      documentKey: change.documentKey,
      timestamp: new Date().toISOString(),
      connectionId,
    };

    if (change.operationType === 'insert' || change.operationType === 'replace') {
      event.fullDocument = change.fullDocument;
    }

    if (change.operationType === 'update') {
      event.fullDocument = change.fullDocument;
      event.updateDescription = change.updateDescription as any;
      
      // Calculate diff if we have before document
      if ((change as any).fullDocumentBeforeChange && change.fullDocument) {
        event.diff = calculateDiff(
          (change as any).fullDocumentBeforeChange,
          change.fullDocument
        );
      }
    }

    return event;
  }

  private emitEvent(streamKey: string, event: NormalizedChangeEvent): void {
    const handlers = this.handlers.get(streamKey);
    if (handlers) {
      handlers.forEach(handler => {
        try {
          handler(event);
        } catch (error) {
          logger.error('Error in change event handler', error);
        }
      });
    }
  }

  private async handleStreamError(
    streamKey: string,
    connectionId: string,
    databaseName: string,
    collectionName?: string
  ): Promise<void> {
    this.activeStreams.delete(streamKey);
    
    // Attempt to reconnect after delay
    setTimeout(async () => {
      try {
        logger.info(`Attempting to reconnect stream: ${streamKey}`);
        await this.startWatching(connectionId, databaseName, collectionName);
      } catch (error) {
        logger.error(`Failed to reconnect stream: ${streamKey}`, error);
      }
    }, 5000);
  }
}

export default new StreamService();