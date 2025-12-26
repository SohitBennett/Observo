// // ==========================================
// // FILE: src/app/api/databases/list/route.ts
// // ==========================================
// import { NextRequest, NextResponse } from 'next/server';
// import databaseController from '@/controllers/databaseController';
// import { ObjectId } from 'mongodb';

// export async function GET(request: NextRequest) {
//   try {
//     // const userId = new ObjectId(); // Replace with actual user ID from session
//     const ownerId = 'local-user';

    
//     // const connections = await databaseController.listConnections(userId);
//     const connections = await databaseController.listConnections(ownerId);


//     return NextResponse.json({ connections });
//   } catch (error: any) {
//     return NextResponse.json(
//       { error: error.message || 'Failed to list connections' },
//       { status: 500 }
//     );
//   }
// }


// ==========================================
// FILE: src/app/api/databases/list/route.ts
// ==========================================
import { NextRequest, NextResponse } from 'next/server';
import databaseController from '@/controllers/databaseController';
import { MOCK_OWNER_ID } from '@/config/constants';
import logger from '@/utils/logger';

export async function GET(request: NextRequest) {
  try {
    const connections = await databaseController.listConnections(MOCK_OWNER_ID);

    return NextResponse.json({ connections });
  } catch (error: any) {
    logger.error('Failed to list connections:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to list connections' },
      { status: 500 }
    );
  }
}