// ==========================================
// FILE: src/models/DatabaseConnection.ts
// ==========================================
import { ObjectId } from 'mongodb';

export interface DatabaseConnection {
  _id?: ObjectId;
  // userId: ObjectId;
  ownerId: string;
  name: string;
  uri: string;
  encryptedCredentials: string;
  databases: string[];
  connected: boolean;
  lastConnected?: Date;
  metadata: {
    host: string;
    port: number;
    authSource?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}