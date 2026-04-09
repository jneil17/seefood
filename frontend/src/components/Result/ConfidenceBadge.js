import React from 'react';

const styles = {
  high: 'bg-green-100 text-green-700 border-green-300',
  medium: 'bg-yellow-100 text-yellow-700 border-yellow-300',
  low: 'bg-red-100 text-red-700 border-red-300',
};

const lightStyles = {
  high: 'bg-white/20 text-white border-white/40',
  medium: 'bg-white/20 text-white border-white/40',
  low: 'bg-white/20 text-white border-white/40',
};

const labels = {
  high: 'High Confidence',
  medium: 'Medium Confidence',
  low: 'Low Confidence',
};

export default function ConfidenceBadge({ confidence, light = false }) {
  const level = confidence?.toLowerCase() || 'medium';
  const s = light ? lightStyles : styles;
  return (
    <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium border ${s[level] || s.medium}`}>
      {labels[level] || 'Unknown'}
    </span>
  );
}
