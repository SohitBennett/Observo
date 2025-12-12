// ==========================================
// FILE: src/models/User.ts
// ==========================================
import { ObjectId } from 'mongodb';

export interface User {
  _id?: ObjectId;
  email: string;
  passwordHash: string;
  name: string;
  role: 'admin' | 'user';
  plan: 'free' | 'pro' | 'enterprise';
  createdAt: Date;
  updatedAt: Date;
}

export interface UserSession {
  userId: ObjectId;
  token: string;
  expiresAt: Date;
  createdAt: Date;
}