// ==========================================
// FILE: src/app/api/events/stream/route.ts
// ==========================================
import { NextRequest } from 'next/server';
import websocketServer from '@/events/websocket';

export async function GET(request: NextRequest) {
  // This endpoint is for HTTP polling fallback
  // The main WebSocket connection is handled by the WebSocket server
  
  return new Response('WebSocket endpoint. Use WebSocket protocol.', {
    status: 426,
    headers: {
      'Upgrade': 'websocket',
    },
  });
}