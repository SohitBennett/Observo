// ==========================================
// FILE: src/config/appDatabase.ts
// ==========================================
import { MongoClient, Db, Collection } from 'mongodb';
import { DatabaseConnection } from '../models/DatabaseConnection';
import { env } from './env';
import logger from '../utils/logger';

class AppDatabase {
  private client: MongoClient | null = null;
  private db: Db | null = null;
  private isConnected = false;

  async connect(): Promise<void> {
    if (this.isConnected && this.client) {
      return;
    }

    try {
      this.client = new MongoClient(env.MONGODB_URI, {
        maxPoolSize: 10,
        minPoolSize: 2,
        serverSelectionTimeoutMS: 5000,
      });

      await this.client.connect();
      this.db = this.client.db();
      this.isConnected = true;

      // Create indexes
      await this.createIndexes();

      logger.info('✅ Connected to application database');
    } catch (error) {
      logger.error('❌ Failed to connect to application database:', error);
      throw error;
    }
  }

  async disconnect(): Promise<void> {
    if (this.client) {
      await this.client.close();
      this.isConnected = false;
      logger.info('Disconnected from application database');
    }
  }

  private async createIndexes(): Promise<void> {
    try {
      // Connections collection indexes
      await this.connections().createIndex({ ownerId: 1 });
      await this.connections().createIndex({ ownerId: 1, name: 1 });
      await this.connections().createIndex({ createdAt: -1 });

      logger.info('✅ Database indexes created');
    } catch (error) {
      logger.error('Failed to create indexes:', error);
    }
  }

  getDb(): Db {
    if (!this.db) {
      throw new Error('Database not connected. Call connect() first.');
    }
    return this.db;
  }

  connections(): Collection<DatabaseConnection> {
    return this.getDb().collection<DatabaseConnection>('connections');
  }

  isReady(): boolean {
    return this.isConnected;
  }
}

// Singleton instance
const appDatabase = new AppDatabase();

// Initialize on module load (for API routes)
if (typeof window === 'undefined') {
  appDatabase.connect().catch((error) => {
    logger.error('Failed to initialize app database:', error);
  });
}

export default appDatabase;