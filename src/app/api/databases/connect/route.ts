// // ==========================================
// // FILE: src/app/api/databases/connect/route.ts
// // ==========================================
// import { NextRequest, NextResponse } from 'next/server';
// import databaseController from '@/controllers/databaseController';
// import { ObjectId } from 'mongodb';

// export async function POST(request: NextRequest) {
//   try {
//     // Get user from session (implement your auth)
//     // const userId = new ObjectId(); // Replace with actual user ID from session
//     const ownerId = 'local-user';

    
//     const body = await request.json();
//     const { name, uri, username, password } = body;

//     if (!name || !uri) {
//       return NextResponse.json(
//         { error: 'Name and URI are required' },
//         { status: 400 }
//       );
//     }

//     const connection = await databaseController.createConnection(userId, {
//       name,
//       uri,
//       username,
//       password,
//     });

//     return NextResponse.json(connection);
//   } catch (error: any) {
//     return NextResponse.json(
//       { error: error.message || 'Failed to create connection' },
//       { status: 500 }
//     );
//   }
// }



// ==========================================
// FILE: src/app/api/databases/connect/route.ts
// ==========================================
import { NextRequest, NextResponse } from 'next/server';
import databaseController from '@/controllers/databaseController';
import { MOCK_OWNER_ID } from '@/config/constants';
import logger from '@/utils/logger';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, uri, username, password } = body;

    // Validation
    if (!name || !uri) {
      return NextResponse.json(
        { error: 'Name and URI are required' },
        { status: 400 }
      );
    }

    // Basic URI validation
    if (!uri.startsWith('mongodb://') && !uri.startsWith('mongodb+srv://')) {
      return NextResponse.json(
        { error: 'Invalid MongoDB URI format' },
        { status: 400 }
      );
    }

    const connection = await databaseController.createConnection(MOCK_OWNER_ID, {
      name,
      uri,
      username,
      password,
    });

    return NextResponse.json(connection, { status: 201 });
  } catch (error: any) {
    logger.error('Failed to create connection:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create connection' },
      { status: 500 }
    );
  }
}