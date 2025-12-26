// ==========================================
// FILE: src/components/ConnectionList.tsx
// ==========================================
'use client';

import { Database, Trash2 } from 'lucide-react';
import { Connection } from '@/lib/api';

interface ConnectionListProps {
  connections: Connection[];
  selectedConnection: string | null;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
}

export default function ConnectionList({
  connections,
  selectedConnection,
  onSelect,
  onDelete,
}: ConnectionListProps) {
  return (
    <div className="space-y-2">
      {connections.map((connection) => (
        <div
          key={connection.id}
          className={`border rounded-lg p-4 cursor-pointer transition-all ${
            selectedConnection === connection.id
              ? 'border-claude-accent bg-claude-hover'
              : 'border-claude-border bg-white hover:border-claude-muted'
          }`}
          onClick={() => onSelect(connection.id)}
        >
          <div className="flex items-start justify-between">
            <div className="flex items-start space-x-3 flex-1">
              <div
                className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                  connection.connected
                    ? 'bg-green-100 text-green-600'
                    : 'bg-gray-100 text-gray-400'
                }`}
              >
                <Database className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-claude-text truncate">
                  {connection.name}
                </h3>
                <p className="text-sm text-claude-muted">
                  {connection.metadata.host}:{connection.metadata.port}
                </p>
                <div className="mt-1 flex items-center space-x-2">
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                      connection.connected
                        ? 'bg-green-100 text-green-700'
                        : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {connection.connected ? 'Connected' : 'Disconnected'}
                  </span>
                  <span className="text-xs text-claude-light">
                    {connection.databases.length} databases
                  </span>
                </div>
              </div>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(connection.id);
              }}
              className="ml-2 p-2 text-claude-muted hover:text-red-600 hover:bg-red-50 rounded transition-colors"
              title="Delete connection"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}