// ==========================================
// FILE: src/controllers/databaseController.ts
// ==========================================
import { ObjectId } from 'mongodb';
import dbService from '../services/dbService';
import { DatabaseConnection } from '../models/DatabaseConnection';
import { encrypt, decrypt } from '../utils/encryption';
import logger from '../utils/logger';

export interface CreateConnectionDTO {
  name: string;
  uri: string;
  username?: string;
  password?: string;
}

export interface ConnectionResponse {
  id: string;
  name: string;
  connected: boolean;
  databases: string[];
  metadata: any;
}

class DatabaseController {
  async createConnection(
    userId: ObjectId,
    dto: CreateConnectionDTO
  ): Promise<ConnectionResponse> {
    try {
      const connectionId = new ObjectId().toString();
      
      let encryptedCredentials: string | undefined;
      if (dto.username && dto.password) {
        encryptedCredentials = encrypt(
          JSON.stringify({
            username: dto.username,
            password: dto.password,
          })
        );
      }

      await dbService.connect(connectionId, dto.uri, encryptedCredentials);
      
      const databases = await dbService.listDatabases(connectionId);
      
      const connection: DatabaseConnection = {
        _id: new ObjectId(connectionId),
        userId,
        name: dto.name,
        uri: dto.uri,
        encryptedCredentials: encryptedCredentials || '',
        databases,
        connected: true,
        lastConnected: new Date(),
        metadata: this.parseUri(dto.uri),
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Save to database (implement with your DB layer)
      // await connectionsCollection.insertOne(connection);

      logger.info(`Connection created: ${connectionId} by user ${userId}`);

      return {
        id: connectionId,
        name: connection.name,
        connected: true,
        databases,
        metadata: connection.metadata,
      };
    } catch (error) {
      logger.error('Failed to create connection', error);
      throw new Error('Failed to connect to database');
    }
  }

  async listConnections(userId: ObjectId): Promise<ConnectionResponse[]> {
    // Fetch from database
    // const connections = await connectionsCollection.find({ userId }).toArray();
    
    // Mock response
    const connections: DatabaseConnection[] = [];
    
    return connections.map(conn => ({
      id: conn._id!.toString(),
      name: conn.name,
      connected: conn.connected,
      databases: conn.databases,
      metadata: conn.metadata,
    }));
  }

  async getConnection(
    userId: ObjectId,
    connectionId: string
  ): Promise<ConnectionResponse> {
    // Fetch from database and verify ownership
    // const connection = await connectionsCollection.findOne({
    //   _id: new ObjectId(connectionId),
    //   userId
    // });

    const manager = dbService.getConnection(connectionId);
    const databases = manager
      ? await dbService.listDatabases(connectionId)
      : [];

    return {
      id: connectionId,
      name: 'Connection',
      connected: !!manager,
      databases,
      metadata: {},
    };
  }

  async deleteConnection(
    userId: ObjectId,
    connectionId: string
  ): Promise<void> {
    await dbService.disconnect(connectionId);
    
    // Delete from database
    // await connectionsCollection.deleteOne({
    //   _id: new ObjectId(connectionId),
    //   userId
    // });

    logger.info(`Connection deleted: ${connectionId}`);
  }

  async testConnection(uri: string): Promise<boolean> {
    const testId = 'test-' + Date.now();
    
    try {
      await dbService.connect(testId, uri);
      await dbService.disconnect(testId);
      return true;
    } catch (error) {
      logger.error('Connection test failed', error);
      return false;
    }
  }

  async listCollections(
    userId: ObjectId,
    connectionId: string,
    databaseName: string
  ): Promise<string[]> {
    // Verify ownership
    // const connection = await connectionsCollection.findOne({
    //   _id: new ObjectId(connectionId),
    //   userId
    // });

    return await dbService.listCollections(connectionId, databaseName);
  }

  private parseUri(uri: string): any {
    try {
      const url = new URL(uri);
      return {
        host: url.hostname,
        port: parseInt(url.port) || 27017,
        authSource: url.searchParams.get('authSource') || undefined,
      };
    } catch (error) {
      return {
        host: 'localhost',
        port: 27017,
      };
    }
  }
}

export default new DatabaseController();