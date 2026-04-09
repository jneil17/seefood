import React, { useState, useEffect, useCallback } from 'react';
import { getHistory } from '../../services/api';

function timeAgo(dateStr) {
  const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (seconds < 60) return 'Just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}

export default function HistoryFeed({ sessionId, refreshKey }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchHistory = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getHistory(sessionId);
      setHistory(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [sessionId]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory, refreshKey]);

  if (loading && history.length === 0) {
    return <div className="text-center py-12" style={{ color: '#666' }}>Loading history...</div>;
  }

  if (error) {
    return (
      <div className="text-center py-12 px-4">
        <p className="mb-3" style={{ color: '#D32F2F' }}>Failed to load history</p>
        <button onClick={fetchHistory} className="underline" style={{ color: '#D32F2F' }}>
          Retry
        </button>
      </div>
    );
  }

  if (history.length === 0) {
    return (
      <div className="text-center py-12 px-4">
        <div className="text-5xl mb-3">📸</div>
        <p className="text-lg" style={{ color: '#888' }}>No classifications yet!</p>
        <p className="text-sm mt-1" style={{ color: '#555' }}>Take a photo to get started.</p>
      </div>
    );
  }

  return (
    <div className="px-4 py-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-white">Recent Classifications</h2>
        <button
          onClick={fetchHistory}
          className="text-sm min-h-[44px] min-w-[44px] flex items-center justify-center"
          style={{ color: '#D32F2F' }}
        >
          Refresh
        </button>
      </div>
      <div className="space-y-3">
        {history.map((item) => (
          <div
            key={item.id}
            className="rounded-xl p-4 border-l-4"
            style={{
              backgroundColor: '#1a1a1a',
              borderLeftColor: item.is_hotdog ? '#2E7D32' : '#D32F2F',
            }}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-xl">{item.is_hotdog ? '🌭' : '❌'}</span>
                <span className="font-semibold text-white">
                  {item.is_hotdog ? 'Hotdog' : 'Not Hotdog'}
                </span>
              </div>
              <span className="text-xs" style={{ color: '#555' }}>{timeAgo(item.created_at)}</span>
            </div>
            <p className="text-sm line-clamp-2" style={{ color: '#888' }}>{item.reasoning}</p>
            <span
              className="inline-block mt-2 px-2 py-0.5 rounded-full text-xs font-medium"
              style={{
                backgroundColor: 'rgba(255,255,255,0.08)',
                color: '#aaa',
              }}
            >
              {item.confidence} confidence
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
