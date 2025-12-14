// ==========================================
// FILE: src/app/api/schema/graph/route.ts
// ==========================================
import { NextRequest, NextResponse } from 'next/server';
import schemaController from '@/controllers/schemaController';
import { ObjectId } from 'mongodb';

export async function GET(request: NextRequest) {
  try {
    const userId = new ObjectId(); // Replace with actual user ID from session
    const { searchParams } = new URL(request.url);
    const connectionId = searchParams.get('connection');
    const database = searchParams.get('database');

    if (!connectionId || !database) {
      return NextResponse.json(
        { error: 'Connection ID and database name are required' },
        { status: 400 }
      );
    }

    const graph = await schemaController.getGraph(
      userId,
      connectionId,
      database
    );

    return NextResponse.json(graph);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to generate graph' },
      { status: 500 }
    );
  }
}