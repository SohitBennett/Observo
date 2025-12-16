// ==========================================
// FILE: src/middleware.ts (Next.js Middleware)
// ==========================================
import { NextRequest, NextResponse } from 'next/server';
import { authenticateRequest } from './middleware/auth';
import { rateLimit, apiRateLimiter } from './middleware/rateLimiter';

export async function middleware(request: NextRequest) {
  // Apply rate limiting to API routes
  if (request.nextUrl.pathname.startsWith('/api')) {
    const rateLimitResponse = await rateLimit(apiRateLimiter)(request);
    if (rateLimitResponse) {
      return rateLimitResponse;
    }
  }

  // Protected routes
  const protectedPaths = ['/dashboard', '/api/databases', '/api/schema'];
  const isProtected = protectedPaths.some(path =>
    request.nextUrl.pathname.startsWith(path)
  );

  if (isProtected) {
    const user = await authenticateRequest(request);
    
    if (!user) {
      if (request.nextUrl.pathname.startsWith('/api')) {
        return NextResponse.json(
          { error: 'Unauthorized' },
          { status: 401 }
        );
      }
      
      return NextResponse.redirect(new URL('/login', request.url));
    }
    
    // Add user info to headers for downstream use
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set('x-user-id', user.userId);
    requestHeaders.set('x-user-email', user.email);
    requestHeaders.set('x-user-role', user.role);
    
    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/api/:path*',
    '/dashboard/:path*',
  ],
};