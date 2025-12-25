'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, Filter, Database, Activity, GitBranch, Search, Plus, Trash2, Settings, LogOut, User, ChevronDown, X } from 'lucide-react';

// Types
interface DBConnection {
  id: string;
  name: string;
  uri: string;
  connected: boolean;
  databases?: string[];
}

interface ChangeEvent {
  id: string;
  db: string;
  collection: string;
  operation: 'insert' | 'update' | 'delete';
  timestamp: string;
  fullDocument?: any;
  documentKey?: any;
  updateDescription?: any;
}

// Mock WebSocket Service
class MongoStreamService {
  private listeners: ((event: ChangeEvent) => void)[] = [];

  connect(connectionId: string) {
    console.log(`Connecting to MongoDB stream for ${connectionId}`);
    
    // Simulate incoming events
    setInterval(() => {
      const operations: ('insert' | 'update' | 'delete')[] = ['insert', 'update', 'delete'];
      const collections = ['users', 'products', 'orders', 'sessions', 'analytics'];
      const databases = ['main_db', 'auth_db', 'logs_db'];
      
      const event: ChangeEvent = {
        id: Math.random().toString(36).substr(2, 9),
        db: databases[Math.floor(Math.random() * databases.length)],
        collection: collections[Math.floor(Math.random() * collections.length)],
        operation: operations[Math.floor(Math.random() * operations.length)],
        timestamp: new Date().toISOString(),
        fullDocument: {
          _id: Math.random().toString(36).substr(2, 9),
          name: `Item ${Math.floor(Math.random() * 1000)}`,
          status: Math.random() > 0.5 ? 'active' : 'pending',
          value: Math.floor(Math.random() * 10000),
        },
        documentKey: { _id: Math.random().toString(36).substr(2, 9) },
      };

      this.listeners.forEach(listener => listener(event));
    }, 2000);
  }

  subscribe(listener: (event: ChangeEvent) => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  disconnect() {}
}

const streamService = new MongoStreamService();

export default function DashboardPage() {
  const [connections, setConnections] = useState<DBConnection[]>([
    { id: '1', name: 'Production DB', uri: 'mongodb://localhost:27017', connected: true, databases: ['main_db', 'auth_db'] },
    { id: '2', name: 'Development DB', uri: 'mongodb://localhost:27018', connected: false, databases: ['dev_db'] },
  ]);
  const [events, setEvents] = useState<ChangeEvent[]>([]);
  const [selectedConnection, setSelectedConnection] = useState<string | null>('1');
  const [isStreaming, setIsStreaming] = useState(true);
  const [view, setView] = useState<'logs' | 'schema'>('logs');
  const [showAddConnection, setShowAddConnection] = useState(false);
  const [filters, setFilters] = useState({
    db: 'all',
    collection: 'all',
    operation: 'all',
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEvent, setSelectedEvent] = useState<ChangeEvent | null>(null);
  const eventsEndRef = useRef<HTMLDivElement>(null);
  const [autoScroll, setAutoScroll] = useState(true);

  useEffect(() => {
    if (selectedConnection && isStreaming) {
      const unsubscribe = streamService.subscribe((event) => {
        setEvents(prev => [...prev, event].slice(-100));
      });

      streamService.connect(selectedConnection);

      return () => unsubscribe();
    }
  }, [selectedConnection, isStreaming]);

  useEffect(() => {
    if (autoScroll) {
      eventsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [events, autoScroll]);

  const filteredEvents = events.filter(event => {
    if (filters.db !== 'all' && event.db !== filters.db) return false;
    if (filters.collection !== 'all' && event.collection !== filters.collection) return false;
    if (filters.operation !== 'all' && event.operation !== filters.operation) return false;
    if (searchQuery && !JSON.stringify(event).toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const uniqueDbs = Array.from(new Set(events.map(e => e.db)));
  const uniqueCollections = Array.from(new Set(events.map(e => e.collection)));

  return (
    <div className="flex h-screen bg-[#f5f5f0] font-sans text-[#2c2c2c]">
      {/* Sidebar */}
      <div className="w-64 bg-white border-r border-[#e5e5e0] flex flex-col">
        <div className="p-4 border-b border-[#e5e5e0]">
          <div className="flex items-center gap-2 mb-4">
            <Activity className="w-6 h-6 text-[#c47e5c]" />
            <h1 className="text-lg font-semibold">MongoDB Monitor</h1>
          </div>
          <button
            onClick={() => setShowAddConnection(true)}
            className="w-full px-3 py-2 bg-[#c47e5c] text-white rounded-md hover:bg-[#b36e4c] transition-colors text-sm flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add Connection
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3">
          <div className="text-xs font-semibold text-[#8e8e8e] mb-2 px-2">CONNECTIONS</div>
          {connections.map(conn => (
            <button
              key={conn.id}
              onClick={() => setSelectedConnection(conn.id)}
              className={`w-full px-3 py-2 rounded-md text-left mb-1 transition-colors ${
                selectedConnection === conn.id
                  ? 'bg-[#f0ebe5] text-[#2c2c2c]'
                  : 'hover:bg-[#f9f9f7] text-[#5c5c5c]'
              }`}
            >
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${conn.connected ? 'bg-green-500' : 'bg-gray-400'}`} />
                <span className="text-sm font-medium">{conn.name}</span>
              </div>
              {conn.databases && (
                <div className="text-xs text-[#8e8e8e] mt-1 ml-4">
                  {conn.databases.length} databases
                </div>
              )}
            </button>
          ))}
        </div>

        <div className="p-3 border-t border-[#e5e5e0]">
          <button className="w-full px-3 py-2 text-sm text-[#5c5c5c] hover:bg-[#f9f9f7] rounded-md flex items-center gap-2">
            <User className="w-4 h-4" />
            Account Settings
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="h-14 bg-white border-b border-[#e5e5e0] flex items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setView('logs')}
              className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
                view === 'logs'
                  ? 'bg-[#f0ebe5] text-[#2c2c2c] font-medium'
                  : 'text-[#5c5c5c] hover:bg-[#f9f9f7]'
              }`}
            >
              Event Logs
            </button>
            <button
              onClick={() => setView('schema')}
              className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
                view === 'schema'
                  ? 'bg-[#f0ebe5] text-[#2c2c2c] font-medium'
                  : 'text-[#5c5c5c] hover:bg-[#f9f9f7]'
              }`}
            >
              Schema Graph
            </button>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsStreaming(!isStreaming)}
              className={`px-3 py-1.5 rounded-md text-sm flex items-center gap-2 transition-colors ${
                isStreaming
                  ? 'bg-[#c47e5c] text-white hover:bg-[#b36e4c]'
                  : 'bg-[#e5e5e0] text-[#5c5c5c] hover:bg-[#d5d5d0]'
              }`}
            >
              {isStreaming ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {isStreaming ? 'Streaming' : 'Paused'}
            </button>
          </div>
        </div>

        {view === 'logs' ? (
          <div className="flex-1 flex overflow-hidden">
            {/* Events List */}
            <div className="flex-1 flex flex-col">
              {/* Filters */}
              <div className="bg-white border-b border-[#e5e5e0] p-4">
                <div className="flex items-center gap-3">
                  <div className="flex-1 relative">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#8e8e8e]" />
                    <input
                      type="text"
                      placeholder="Search events..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 bg-[#f9f9f7] border border-[#e5e5e0] rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#c47e5c] focus:border-transparent"
                    />
                  </div>
                  
                  <select
                    value={filters.db}
                    onChange={(e) => setFilters(f => ({ ...f, db: e.target.value }))}
                    className="px-3 py-2 bg-[#f9f9f7] border border-[#e5e5e0] rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#c47e5c]"
                  >
                    <option value="all">All Databases</option>
                    {uniqueDbs.map(db => <option key={db} value={db}>{db}</option>)}
                  </select>

                  <select
                    value={filters.collection}
                    onChange={(e) => setFilters(f => ({ ...f, collection: e.target.value }))}
                    className="px-3 py-2 bg-[#f9f9f7] border border-[#e5e5e0] rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#c47e5c]"
                  >
                    <option value="all">All Collections</option>
                    {uniqueCollections.map(col => <option key={col} value={col}>{col}</option>)}
                  </select>

                  <select
                    value={filters.operation}
                    onChange={(e) => setFilters(f => ({ ...f, operation: e.target.value }))}
                    className="px-3 py-2 bg-[#f9f9f7] border border-[#e5e5e0] rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#c47e5c]"
                  >
                    <option value="all">All Operations</option>
                    <option value="insert">Insert</option>
                    <option value="update">Update</option>
                    <option value="delete">Delete</option>
                  </select>

                  <label className="flex items-center gap-2 text-sm text-[#5c5c5c]">
                    <input
                      type="checkbox"
                      checked={autoScroll}
                      onChange={(e) => setAutoScroll(e.target.checked)}
                      className="rounded"
                    />
                    Auto-scroll
                  </label>
                </div>
              </div>

              {/* Events Feed */}
              <div className="flex-1 overflow-y-auto p-4">
                {filteredEvents.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-[#8e8e8e]">
                    <Activity className="w-12 h-12 mb-3" />
                    <p className="text-sm">No events to display</p>
                    <p className="text-xs mt-1">
                      {isStreaming ? 'Waiting for database changes...' : 'Start streaming to see events'}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {filteredEvents.map(event => (
                      <button
                        key={event.id}
                        onClick={() => setSelectedEvent(event)}
                        className="w-full bg-white border border-[#e5e5e0] rounded-lg p-3 hover:border-[#c47e5c] transition-colors text-left"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                                event.operation === 'insert' ? 'bg-green-100 text-green-700' :
                                event.operation === 'update' ? 'bg-blue-100 text-blue-700' :
                                'bg-red-100 text-red-700'
                              }`}>
                                {event.operation.toUpperCase()}
                              </span>
                              <Database className="w-3.5 h-3.5 text-[#8e8e8e]" />
                              <span className="text-sm font-medium text-[#2c2c2c]">{event.db}</span>
                              <span className="text-[#8e8e8e]">→</span>
                              <span className="text-sm text-[#5c5c5c]">{event.collection}</span>
                            </div>
                            {event.fullDocument && (
                              <div className="text-xs text-[#8e8e8e] font-mono truncate">
                                _id: {event.fullDocument._id}
                              </div>
                            )}
                          </div>
                          <div className="text-xs text-[#8e8e8e] whitespace-nowrap">
                            {new Date(event.timestamp).toLocaleTimeString()}
                          </div>
                        </div>
                      </button>
                    ))}
                    <div ref={eventsEndRef} />
                  </div>
                )}
              </div>
            </div>

            {/* Event Details Panel */}
            {selectedEvent && (
              <div className="w-96 bg-white border-l border-[#e5e5e0] flex flex-col">
                <div className="p-4 border-b border-[#e5e5e0] flex items-center justify-between">
                  <h3 className="font-semibold text-sm">Event Details</h3>
                  <button
                    onClick={() => setSelectedEvent(null)}
                    className="p-1 hover:bg-[#f9f9f7] rounded"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto p-4">
                  <pre className="text-xs font-mono bg-[#f9f9f7] p-3 rounded-md overflow-x-auto">
                    {JSON.stringify(selectedEvent, null, 2)}
                  </pre>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center bg-[#f9f9f7]">
            <div className="text-center text-[#8e8e8e]">
              <GitBranch className="w-16 h-16 mx-auto mb-4" />
              <p className="text-lg font-medium mb-2">Schema Visualization</p>
              <p className="text-sm">Collection relationships and references will appear here</p>
            </div>
          </div>
        )}
      </div>

      {/* Add Connection Modal */}
      {showAddConnection && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <h2 className="text-lg font-semibold mb-4">Add Database Connection</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#5c5c5c] mb-1">Connection Name</label>
                <input
                  type="text"
                  placeholder="Production DB"
                  className="w-full px-3 py-2 border border-[#e5e5e0] rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#c47e5c]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#5c5c5c] mb-1">MongoDB URI</label>
                <input
                  type="text"
                  placeholder="mongodb://localhost:27017"
                  className="w-full px-3 py-2 border border-[#e5e5e0] rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#c47e5c]"
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => setShowAddConnection(false)}
                  className="flex-1 px-4 py-2 border border-[#e5e5e0] rounded-md text-sm hover:bg-[#f9f9f7] transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => setShowAddConnection(false)}
                  className="flex-1 px-4 py-2 bg-[#c47e5c] text-white rounded-md text-sm hover:bg-[#b36e4c] transition-colors"
                >
                  Connect
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}