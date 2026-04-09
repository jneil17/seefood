import React from 'react';

export default function VerdictScreen({ result, backgroundImage, onDismiss }) {
  const { is_hotdog } = result;

  return (
    <div className="fixed inset-0 bg-black" onClick={onDismiss}>
      {/* Full-screen photo */}
      <img
        src={backgroundImage}
        alt=""
        className="w-full h-full object-cover"
      />

      {/* Result overlay */}
      {is_hotdog ? (
        <>
          {/* GREEN banner at top */}
          <div
            className="absolute top-0 left-0 right-0 animate-slide-down"
            style={{ backgroundColor: '#2E7D32' }}
          >
            <div className="text-center py-4 px-4 pt-[env(safe-area-inset-top,16px)]">
              <h1
                className="text-4xl font-black text-white tracking-wider"
                style={{ fontFamily: 'Impact, "Arial Black", sans-serif' }}
              >
                Hotdog
              </h1>
            </div>
          </div>

          {/* Green checkmark circle */}
          <div className="absolute top-[20%] left-1/2 -translate-x-1/2 animate-scale-in">
            <div
              className="w-28 h-28 rounded-full flex items-center justify-center animate-pulse-icon"
              style={{ backgroundColor: '#2E7D32' }}
            >
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
          </div>
        </>
      ) : (
        <>
          {/* RED banner at bottom */}
          <div
            className="absolute bottom-0 left-0 right-0 animate-slide-up"
            style={{ backgroundColor: '#D32F2F' }}
          >
            <div className="text-center py-4 px-4 pb-[env(safe-area-inset-bottom,16px)]">
              <h1
                className="text-4xl font-black text-white tracking-wider"
                style={{ fontFamily: 'Impact, "Arial Black", sans-serif' }}
              >
                Not hotdog
              </h1>
            </div>
          </div>

          {/* Red X circle */}
          <div className="absolute bottom-[22%] left-1/2 -translate-x-1/2 animate-scale-in">
            <div
              className="w-28 h-28 rounded-full flex items-center justify-center animate-pulse-icon"
              style={{ backgroundColor: '#D32F2F' }}
            >
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
