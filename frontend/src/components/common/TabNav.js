import React from 'react';

const tabs = [
  { id: 'classify', label: 'Classify', icon: '📸' },
  { id: 'history', label: 'History', icon: '📜' },
  { id: 'stats', label: 'Stats', icon: '📊' },
];

export default function TabNav({ activeTab, onTabChange }) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 safe-bottom"
      style={{ backgroundColor: '#1a1a1a', borderTop: '1px solid #333' }}
    >
      <div className="flex justify-around items-center h-16 max-w-lg mx-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className="flex flex-col items-center justify-center w-full h-full min-h-[48px] transition-colors"
            style={{
              color: activeTab === tab.id ? '#D32F2F' : '#666',
            }}
          >
            <span className="text-xl leading-none">{tab.icon}</span>
            <span className="text-xs mt-1 font-medium">{tab.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}
