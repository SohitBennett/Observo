// ==========================================
// FILE: src/middleware/auth.ts
// ==========================================
import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { ObjectId } from 'mongodb';

export interface JWTPayload {
  userId: string;
  email: string;
  role: string;
  iat: number;
  exp: number;
}

export function verifyToken(token: string): JWTPayload {
  try {
    return jwt.verify(token, env.JWT_SECRET) as JWTPayload;
  } catch (error) {
    throw new Error('Invalid or expired token');
  }
}

export function generateToken(
  userId: ObjectId,
  email: string,
  role: string
): string {
  return jwt.sign(
    {
      userId: userId.toString(),
      email,
      role,
    },
    env.JWT_SECRET,
    {
      expiresIn: '7d',
    }
  );
}

export function extractToken(request: NextRequest): string | null {
  const authHeader = request.headers.get('authorization');
  
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.substring(7);
  }
  
  const cookie = request.cookies.get('auth_token');
  if (cookie) {
    return cookie.value;
  }
  
  return null;
}

export async function authenticateRequest(
  request: NextRequest
): Promise<JWTPayload | null> {
  const token = extractToken(request);
  
  if (!token) {
    return null;
  }
  
  try {
    return verifyToken(token);
  } catch (error) {
    return null;
  }
}
