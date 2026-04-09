import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

const COLORS = ['#2E7D32', '#D32F2F'];

export default function HotdogChart({ hotdogs, notHotdogs }) {
  const total = hotdogs + notHotdogs;
  if (total === 0) return null;

  const data = [
    { name: 'Hotdog', value: hotdogs },
    { name: 'Not Hotdog', value: notHotdogs },
  ];

  return (
    <div className="rounded-xl p-4" style={{ backgroundColor: '#1a1a1a' }}>
      <p className="text-sm text-center mb-2 uppercase tracking-wide" style={{ color: '#666' }}>
        Classification Breakdown
      </p>
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={50}
              outerRadius={80}
              paddingAngle={4}
              dataKey="value"
              strokeWidth={0}
            >
              {data.map((_, index) => (
                <Cell key={index} fill={COLORS[index]} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="flex justify-center gap-6 mt-2">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full" style={{ backgroundColor: '#2E7D32' }} />
          <span className="text-sm" style={{ color: '#888' }}>Hotdog ({hotdogs})</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full" style={{ backgroundColor: '#D32F2F' }} />
          <span className="text-sm" style={{ color: '#888' }}>Not Hotdog ({notHotdogs})</span>
        </div>
      </div>
    </div>
  );
}
