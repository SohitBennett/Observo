// ==========================================
// FILE: src/components/AddConnectionModal.tsx
// ==========================================
'use client';

import { useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import { api, CreateConnectionDTO } from '@/lib/api';

interface AddConnectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function AddConnectionModal({
  isOpen,
  onClose,
  onSuccess,
}: AddConnectionModalProps) {
  const [formData, setFormData] = useState<CreateConnectionDTO>({
    name: '',
    uri: '',
    username: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await api.createConnection({
        name: formData.name,
        uri: formData.uri,
        username: formData.username || undefined,
        password: formData.password || undefined,
      });

      // Reset form
      setFormData({ name: '', uri: '', username: '', password: '' });
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to create connection');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
        <div className="flex items-center justify-between p-6 border-b border-claude-border">
          <h2 className="text-xl font-semibold text-claude-text">
            Add MongoDB Connection
          </h2>
          <button
            onClick={onClose}
            className="text-claude-muted hover:text-claude-text transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-claude-text mb-1">
              Connection Name *
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              placeholder="Production DB"
              className="w-full px-3 py-2 border border-claude-border rounded-lg focus:outline-none focus:ring-2 focus:ring-claude-accent focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-claude-text mb-1">
              MongoDB URI *
            </label>
            <input
              type="text"
              required
              value={formData.uri}
              onChange={(e) =>
                setFormData({ ...formData, uri: e.target.value })
              }
              placeholder="mongodb://localhost:27017/?replicaSet=rs0"
              className="w-full px-3 py-2 border border-claude-border rounded-lg focus:outline-none focus:ring-2 focus:ring-claude-accent focus:border-transparent font-mono text-sm"
            />
            <p className="mt-1 text-xs text-claude-muted">
              Must include replica set parameter for Change Streams
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-claude-text mb-1">
                Username (optional)
              </label>
              <input
                type="text"
                value={formData.username}
                onChange={(e) =>
                  setFormData({ ...formData, username: e.target.value })
                }
                placeholder="admin"
                className="w-full px-3 py-2 border border-claude-border rounded-lg focus:outline-none focus:ring-2 focus:ring-claude-accent focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-claude-text mb-1">
                Password (optional)
              </label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                placeholder="••••••••"
                className="w-full px-3 py-2 border border-claude-border rounded-lg focus:outline-none focus:ring-2 focus:ring-claude-accent focus:border-transparent"
              />
            </div>
          </div>

          <div className="flex items-center justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 text-claude-text hover:bg-claude-hover rounded-lg transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-claude-accent text-white rounded-lg hover:bg-claude-accent-dark transition-colors disabled:opacity-50 flex items-center space-x-2"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{loading ? 'Connecting...' : 'Add Connection'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}