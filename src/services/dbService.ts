// ==========================================
// FILE: src/services/dbService.ts
// ==========================================
import { MongoClient, Db, ChangeStream, ChangeStreamDocument } from 'mongodb';
import { createMongoClient } from '../config/mongo';
import logger from '../utils/logger';
import { decrypt } from '../utils/encryption';

export interface ConnectionManager {
  client: MongoClient;
  databases: Map<string, Db>;
  streams: Map<string, ChangeStream>;
}

class DatabaseService {
  private connections: Map<string, ConnectionManager> = new Map();

  async connect(
    connectionId: string,
    uri: string,
    encryptedCredentials?: string
  ): Promise<void> {
    try {
      let finalUri = uri;
      
      if (encryptedCredentials) {
        const credentials = JSON.parse(decrypt(encryptedCredentials));
        finalUri = this.injectCredentials(uri, credentials);
      }

      const client = createMongoClient(finalUri);
      await client.connect();
      
      logger.info(`Connected to MongoDB: ${connectionId}`);
      
      const admin = client.db().admin();
      const { databases } = await admin.listDatabases();
      
      const manager: ConnectionManager = {
        client,
        databases: new Map(),
        streams: new Map(),
      };
      
      for (const dbInfo of databases) {
        manager.databases.set(dbInfo.name, client.db(dbInfo.name));
      }
      
      this.connections.set(connectionId, manager);
    } catch (error) {
      logger.error(`Failed to connect to MongoDB: ${connectionId}`, error);
      throw error;
    }
  }

  async disconnect(connectionId: string): Promise<void> {
    const manager = this.connections.get(connectionId);
    
    if (manager) {
      // Close all change streams
      for (const [key, stream] of manager.streams) {
        await stream.close();
        logger.debug(`Closed change stream: ${key}`);
      }
      
      await manager.client.close();
      this.connections.delete(connectionId);
      logger.info(`Disconnected from MongoDB: ${connectionId}`);
    }
  }

  getConnection(connectionId: string): ConnectionManager | undefined {
    return this.connections.get(connectionId);
  }

  async listDatabases(connectionId: string): Promise<string[]> {
    const manager = this.connections.get(connectionId);
    if (!manager) {
      throw new Error(`Connection not found: ${connectionId}`);
    }
    
    return Array.from(manager.databases.keys());
  }

  async listCollections(
    connectionId: string,
    databaseName: string
  ): Promise<string[]> {
    const manager = this.connections.get(connectionId);
    if (!manager) {
      throw new Error(`Connection not found: ${connectionId}`);
    }
    
    const db = manager.databases.get(databaseName);
    if (!db) {
      throw new Error(`Database not found: ${databaseName}`);
    }
    
    const collections = await db.listCollections().toArray();
    return collections.map(c => c.name);
  }

  private injectCredentials(uri: string, credentials: any): string {
    // Parse URI and inject credentials
    const url = new URL(uri);
    if (credentials.username && credentials.password) {
      url.username = credentials.username;
      url.password = credentials.password;
    }
    return url.toString();
  }
}

export default new DatabaseService();