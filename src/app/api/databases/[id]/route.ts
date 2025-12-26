// // ==========================================
// // FILE: src/app/api/databases/[id]/route.ts
// // ==========================================
// import { NextRequest, NextResponse } from 'next/server';
// import databaseController from '@/controllers/databaseController';
// import { ObjectId } from 'mongodb';

// export async function GET(
//   request: NextRequest,
//   { params }: { params: { id: string } }
// ) {
//   try {
//     const userId = new ObjectId(); // Replace with actual user ID from session
    
//     const connection = await databaseController.getConnection(
//       userId,
//       params.id
//     );

//     return NextResponse.json(connection);
//   } catch (error: any) {
//     return NextResponse.json(
//       { error: error.message || 'Failed to get connection' },
//       { status: 500 }
//     );
//   }
// }

// export async function DELETE(
//   request: NextRequest,
//   { params }: { params: { id: string } }
// ) {
//   try {
//     const userId = new ObjectId(); // Replace with actual user ID from session
    
//     await databaseController.deleteConnection(userId, params.id);

//     return NextResponse.json({ success: true });
//   } catch (error: any) {
//     return NextResponse.json(
//       { error: error.message || 'Failed to delete connection' },
//       { status: 500 }
//     );
//   }
// }


// ==========================================
// FILE: src/app/api/databases/[id]/route.ts
// ==========================================
import { NextRequest, NextResponse } from 'next/server';
import databaseController from '@/controllers/databaseController';
import { MOCK_OWNER_ID } from '@/config/constants';
import logger from '@/utils/logger';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const connection = await databaseController.getConnection(
      MOCK_OWNER_ID,
      params.id
    );

    return NextResponse.json(connection);
  } catch (error: any) {
    logger.error('Failed to get connection:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to get connection' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await databaseController.deleteConnection(MOCK_OWNER_ID, params.id);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    logger.error('Failed to delete connection:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to delete connection' },
      { status: 500 }
    );
  }
}