// ==========================================
// FILE: src/app/api/auth/logout/route.ts
// ==========================================
import { NextRequest, NextResponse } from 'next/server';
import authService from '@/services/authService';
import { extractToken } from '@/middleware/auth';

export async function POST(request: NextRequest) {
  try {
    const token = extractToken(request);

    if (token) {
      await authService.logout(token);
    }

    const response = NextResponse.json({ success: true });

    response.cookies.delete('auth_token');

    return response;
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Logout failed' },
      { status: 500 }
    );
  }
}