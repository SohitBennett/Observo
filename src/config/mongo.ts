// ==========================================
// FILE: src/config/mongo.ts
// ==========================================
import { MongoClient, MongoClientOptions } from 'mongodb';

export const mongoConfig: MongoClientOptions = {
  maxPoolSize: 10,
  minPoolSize: 2,
  maxIdleTimeMS: 30000,
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000,
};

export function createMongoClient(uri: string): MongoClient {
  return new MongoClient(uri, mongoConfig);
}