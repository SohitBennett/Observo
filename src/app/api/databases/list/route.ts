// ==========================================
// FILE: src/app/api/databases/list/route.ts
// ==========================================
import { NextRequest, NextResponse } from 'next/server';
import databaseController from '@/controllers/databaseController';
import { ObjectId } from 'mongodb';

export async function GET(request: NextRequest) {
  try {
    const userId = new ObjectId(); // Replace with actual user ID from session
    
    const connections = await databaseController.listConnections(userId);

    return NextResponse.json({ connections });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to list connections' },
      { status: 500 }
    );
  }
}