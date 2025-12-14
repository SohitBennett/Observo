// ==========================================
// FILE: src/app/api/databases/[id]/collections/route.ts
// ==========================================
import { NextRequest, NextResponse } from 'next/server';
import databaseController from '@/controllers/databaseController';
import { ObjectId } from 'mongodb';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = new ObjectId(); // Replace with actual user ID from session
    const { searchParams } = new URL(request.url);
    const databaseName = searchParams.get('database');

    if (!databaseName) {
      return NextResponse.json(
        { error: 'Database name is required' },
        { status: 400 }
      );
    }

    const collections = await databaseController.listCollections(
      userId,
      params.id,
      databaseName
    );

    return NextResponse.json({ collections });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to list collections' },
      { status: 500 }
    );
  }
}