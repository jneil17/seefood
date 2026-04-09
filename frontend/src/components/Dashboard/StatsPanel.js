import React, { useState, useEffect, useCallback } from 'react';
import { getStats } from '../../services/api';
import HotdogChart from './HotdogChart';

const quotes = [
  '"I have created the most advanced food identification technology."',
  '"Not a hotdog? Then it is nothing."',
  '"This app will be worth billions. Of dollars."',
  '"Erlich, you are looking at the future of food technology."',
];

export default function StatsPanel({ sessionId, refreshKey }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchStats = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getStats(sessionId);
      setStats(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [sessionId]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats, refreshKey]);

  if (loading && !stats) {
    return <div className="text-center py-12" style={{ color: '#666' }}>Loading stats...</div>;
  }

  if (error) {
    return (
      <div className="text-center py-12 px-4">
        <p className="mb-3" style={{ color: '#D32F2F' }}>Failed to load stats</p>
        <button onClick={fetchStats} className="underline" style={{ color: '#D32F2F' }}>Retry</button>
      </div>
    );
  }

  if (!stats || stats.total === 0) {
    return (
      <div className="text-center py-12 px-4">
        <div className="text-5xl mb-3">📊</div>
        <p className="text-lg" style={{ color: '#888' }}>No stats yet!</p>
        <p className="text-sm mt-1" style={{ color: '#555' }}>Classify some food to see your stats.</p>
      </div>
    );
  }

  const ratePercent = Math.round(stats.hotdog_rate * 100);
  const quote = quotes[stats.total % quotes.length];

  return (
    <div className="px-4 py-4 space-y-4">
      <h2 className="text-lg font-semibold text-white">Your Stats</h2>

      {/* Hotdog Ratio */}
      <div className="rounded-xl p-6 text-center" style={{ backgroundColor: '#1a1a1a' }}>
        <p className="text-xs uppercase tracking-wide mb-1" style={{ color: '#666' }}>Hotdog Ratio</p>
        <div className="text-5xl font-black mb-2" style={{ color: '#2E7D32' }}>{ratePercent}%</div>
        <div className="w-full rounded-full h-3 overflow-hidden" style={{ backgroundColor: '#333' }}>
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{
              width: `${ratePercent}%`,
              background: 'linear-gradient(90deg, #2E7D32, #4CAF50)',
            }}
          />
        </div>
        <p className="text-xs mt-2" style={{ color: '#555' }}>
          {stats.hotdogs} hotdog{stats.hotdogs !== 1 ? 's' : ''} / {stats.total} total
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl p-4 text-center" style={{ backgroundColor: '#1a1a1a' }}>
          <p className="text-3xl font-bold" style={{ color: '#2E7D32' }}>{stats.hotdogs}</p>
          <p className="text-xs mt-1" style={{ color: '#666' }}>Hotdogs</p>
        </div>
        <div className="rounded-xl p-4 text-center" style={{ backgroundColor: '#1a1a1a' }}>
          <p className="text-3xl font-bold" style={{ color: '#D32F2F' }}>{stats.not_hotdogs}</p>
          <p className="text-xs mt-1" style={{ color: '#666' }}>Not Hotdogs</p>
        </div>
      </div>

      {/* Streaks */}
      <div className="rounded-xl p-4" style={{ backgroundColor: '#1a1a1a' }}>
        <div className="flex justify-between items-center mb-3">
          <span className="text-sm" style={{ color: '#888' }}>Current Streak</span>
          <span className="text-lg font-bold text-white">
            {stats.current_streak.count > 0 ? (
              <>
                🔥 {stats.current_streak.count}{' '}
                {stats.current_streak.type === 'hotdog' ? 'Hotdog' : 'Not Hotdog'}
                {stats.current_streak.count !== 1 ? 's' : ''} in a row!
              </>
            ) : (
              <span style={{ color: '#555' }}>None yet</span>
            )}
          </span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-sm" style={{ color: '#888' }}>Best Streak</span>
          <span className="text-lg font-bold text-white">
            {stats.best_streak.count > 0 ? (
              <>
                ⭐ {stats.best_streak.count}{' '}
                {stats.best_streak.type === 'hotdog' ? 'Hotdog' : 'Not Hotdog'}
                {stats.best_streak.count !== 1 ? 's' : ''}
              </>
            ) : (
              <span style={{ color: '#555' }}>None yet</span>
            )}
          </span>
        </div>
      </div>

      {/* Chart */}
      <HotdogChart hotdogs={stats.hotdogs} notHotdogs={stats.not_hotdogs} />

      {/* Quote */}
      <p className="text-center text-sm italic px-4 pb-4" style={{ color: '#555' }}>
        {quote}
      </p>
    </div>
  );
}
