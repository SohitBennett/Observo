// ==========================================
// FILE: src/components/EmptyState.tsx
// ==========================================
'use client';

import { Database } from 'lucide-react';

interface EmptyStateProps {
  onAddConnection: () => void;
}

export default function EmptyState({ onAddConnection }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="w-16 h-16 rounded-full bg-claude-hover flex items-center justify-center mb-4">
        <Database className="w-8 h-8 text-claude-muted" />
      </div>
      <h3 className="text-lg font-medium text-claude-text mb-2">
        No database connections
      </h3>
      <p className="text-claude-muted text-center mb-6 max-w-md">
        Get started by adding your first MongoDB connection to monitor real-time changes.
      </p>
      <button
        onClick={onAddConnection}
        className="px-4 py-2 bg-claude-accent text-white rounded-lg hover:bg-claude-accent-dark transition-colors"
      >
        Add Connection
      </button>
    </div>
  );
}