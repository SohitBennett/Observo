// ==========================================
// FILE: src/utils/sanitize.ts
// ==========================================

/**
 * Sanitizes MongoDB URI by removing username and password
 * for safe logging without exposing credentials
 */
export function sanitizeUri(uri: string): string {
  try {
    const url = new URL(uri);
    
    // Remove username and password
    if (url.username || url.password) {
      url.username = '***';
      url.password = '***';
    }
    
    return url.toString();
  } catch (error) {
    // If URI parsing fails, just mask the entire string
    return '***INVALID_URI***';
  }
}

/**
 * Parses MongoDB URI and extracts metadata without credentials
 */
export function parseUriMetadata(uri: string): {
  host: string;
  port: number;
  authSource?: string;
} {
  try {
    const url = new URL(uri);
    return {
      host: url.hostname,
      port: parseInt(url.port) || 27017,
      authSource: url.searchParams.get('authSource') || undefined,
    };
  } catch (error) {
    return {
      host: 'localhost',
      port: 27017,
    };
  }
}