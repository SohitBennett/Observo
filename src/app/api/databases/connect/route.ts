// ==========================================
// FILE: src/app/api/databases/connect/route.ts
// ==========================================
import { NextRequest, NextResponse } from 'next/server';
import databaseController from '@/controllers/databaseController';
import { ObjectId } from 'mongodb';

export async function POST(request: NextRequest) {
  try {
    // Get user from session (implement your auth)
    const userId = new ObjectId(); // Replace with actual user ID from session
    
    const body = await request.json();
    const { name, uri, username, password } = body;

    if (!name || !uri) {
      return NextResponse.json(
        { error: 'Name and URI are required' },
        { status: 400 }
      );
    }

    const connection = await databaseController.createConnection(userId, {
      name,
      uri,
      username,
      password,
    });

    return NextResponse.json(connection);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to create connection' },
      { status: 500 }
    );
  }
}
