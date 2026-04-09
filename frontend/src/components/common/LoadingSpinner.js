import React from 'react';

export default function LoadingSpinner({ backgroundImage }) {
  const dotCount = 12;

  return (
    <div className="fixed inset-0 bg-black">
      {/* Blurred background photo */}
      {backgroundImage && (
        <img
          src={backgroundImage}
          alt=""
          className="w-full h-full object-cover"
          style={{ filter: 'blur(8px) brightness(0.5)', transform: 'scale(1.1)' }}
        />
      )}

      {/* Spinner overlay */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        {/* Circular dot spinner matching the show */}
        <div className="relative w-32 h-32 spinner-ring">
          {Array.from({ length: dotCount }).map((_, i) => {
            const angle = (i / dotCount) * 360;
            const rad = (angle * Math.PI) / 180;
            const x = 50 + 40 * Math.cos(rad);
            const y = 50 + 40 * Math.sin(rad);
            // Dots go from bright red to faded
            const opacity = 0.3 + (0.7 * (dotCount - i)) / dotCount;
            const scale = 0.6 + (0.4 * (dotCount - i)) / dotCount;
            return (
              <div
                key={i}
                className="absolute rounded-full"
                style={{
                  width: '12px',
                  height: '12px',
                  backgroundColor: `rgba(211, 47, 47, ${opacity})`,
                  left: `${x}%`,
                  top: `${y}%`,
                  transform: `translate(-50%, -50%) scale(${scale})`,
                  boxShadow: i === 0 ? '0 0 8px rgba(211, 47, 47, 0.6)' : 'none',
                }}
              />
            );
          })}
        </div>

        {/* "Evaluating..." text */}
        <p
          className="text-white text-3xl font-bold mt-8 tracking-wide"
          style={{ fontFamily: '"Courier New", monospace', textShadow: '2px 2px 8px rgba(0,0,0,0.8)' }}
        >
          Evaluating...
        </p>
      </div>
    </div>
  );
}
