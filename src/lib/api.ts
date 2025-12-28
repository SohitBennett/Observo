const API_BASE = typeof window !== 'undefined' 
  ? (process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:4000')
  : 'http://localhost:4000';

export interface DBConnection {
  id: string;
  name: string;
  uri: string;
  connected: boolean;
  databases?: string[];
  metadata?: any;
}

class ApiClient {
  private getToken(): string | null {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('auth_token');
    }
    return null;
  }

  private async fetch(url: string, options: RequestInit = {}) {
    const token = this.getToken();
    
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE}${url}`, {
      ...options,
      headers,
      credentials: 'include',
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(error.error || `HTTP ${response.status}`);
    }

    return response.json();
  }

  async register(email: string, password: string, name: string) {
    const data = await this.fetch('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, name }),
    });
    return data;
  }

  async login(email: string, password: string) {
    const data = await this.fetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    return data;
  }

  async logout() {
    await this.fetch('/api/auth/logout', { method: 'POST' });
    if (typeof window !== 'undefined') {
      localStorage.removeItem('auth_token');
    }
  }

  async getMe() {
    return this.fetch('/api/auth/me');
  }

  async connectDatabase(name: string, uri: string, username?: string, password?: string): Promise<DBConnection> {
    return this.fetch('/api/databases/connect', {
      method: 'POST',
      body: JSON.stringify({ name, uri, username, password }),
    });
  }

  async listConnections(): Promise<{ connections: DBConnection[] }> {
    return this.fetch('/api/databases/list');
  }

  async getConnection(id: string): Promise<DBConnection> {
    return this.fetch(`/api/databases/${id}`);
  }

  async deleteConnection(id: string) {
    return this.fetch(`/api/databases/${id}`, { method: 'DELETE' });
  }

  async listCollections(connectionId: string, database: string): Promise<{ collections: string[] }> {
    return this.fetch(`/api/databases/${connectionId}/collections?database=${database}`);
  }

  async getSchema(connectionId: string, database: string) {
    return this.fetch(`/api/schema?connection=${connectionId}&database=${database}`);
  }

  async getSchemaGraph(connectionId: string, database: string) {
    return this.fetch(`/api/schema/graph?connection=${connectionId}&database=${database}`);
  }
}

export const api = new ApiClient();