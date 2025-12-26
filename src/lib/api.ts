// ==========================================
// FILE: src/lib/api.ts
// ==========================================

export interface Connection {
  id: string;
  name: string;
  connected: boolean;
  databases: string[];
  metadata: {
    host: string;
    port: number;
    authSource?: string;
  };
}

export interface CreateConnectionDTO {
  name: string;
  uri: string;
  username?: string;
  password?: string;
}

class APIClient {
  private baseURL: string;

  constructor() {
    this.baseURL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:4000';
  }

  async listConnections(): Promise<Connection[]> {
    const response = await fetch(`${this.baseURL}/api/databases/list`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch connections');
    }

    const data = await response.json();
    return data.connections || [];
  }

  async createConnection(dto: CreateConnectionDTO): Promise<Connection> {
    const response = await fetch(`${this.baseURL}/api/databases/connect`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(dto),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to create connection');
    }

    return await response.json();
  }

  async deleteConnection(id: string): Promise<void> {
    const response = await fetch(`${this.baseURL}/api/databases/${id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error('Failed to delete connection');
    }
  }

  async getConnection(id: string): Promise<Connection> {
    const response = await fetch(`${this.baseURL}/api/databases/${id}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch connection');
    }

    return await response.json();
  }
}

export const api = new APIClient();