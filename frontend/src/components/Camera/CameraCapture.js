import React, { useRef } from 'react';

export default function CameraCapture({ onCapture }) {
  const cameraRef = useRef(null);
  const galleryRef = useRef(null);

  function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert('Image too large. Please use an image under 5MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result.split(',')[1];
      onCapture(base64, reader.result);
    };
    reader.readAsDataURL(file);
  }

  return (
    <div className="flex flex-col items-center justify-center h-full px-8">
      {/* Hidden file inputs */}
      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFile}
        className="hidden"
      />
      <input
        ref={galleryRef}
        type="file"
        accept="image/*"
        onChange={handleFile}
        className="hidden"
      />

      <div className="text-8xl mb-6">🌭</div>

      <button
        onClick={() => cameraRef.current?.click()}
        className="w-full max-w-xs py-4 px-8 rounded-full text-xl font-bold transition-all active:scale-95"
        style={{
          backgroundColor: 'rgba(255,255,255,0.12)',
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
          color: '#fff',
          border: '2px solid rgba(255,255,255,0.25)',
        }}
      >
        Let's Get Started
      </button>

      <button
        onClick={() => galleryRef.current?.click()}
        className="mt-4 text-sm underline"
        style={{ color: '#666' }}
      >
        or choose from gallery
      </button>
    </div>
  );
}
