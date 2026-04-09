import React from 'react';

export default function ImagePreview({ dataUrl, onClassify, onRetake, isLoading }) {
  return (
    <div className="flex flex-col items-center gap-4 px-4 py-6">
      <div className="w-full max-w-sm rounded-xl overflow-hidden shadow-md border border-gray-200">
        <img
          src={dataUrl}
          alt="Captured food item"
          className="w-full h-auto max-h-[300px] object-cover"
        />
      </div>

      <div className="flex gap-3 w-full max-w-sm">
        <button
          onClick={onRetake}
          disabled={isLoading}
          className="flex-1 bg-white hover:bg-gray-50 disabled:opacity-50 text-gray-700 font-medium py-3 px-4 rounded-xl text-base transition-colors min-h-[48px] border border-gray-300"
        >
          Retake
        </button>
        <button
          onClick={onClassify}
          disabled={isLoading}
          className="flex-[2] bg-green-600 hover:bg-green-700 active:bg-green-800 disabled:opacity-50 text-white font-bold py-3 px-4 rounded-xl text-lg transition-colors min-h-[48px] shadow-sm"
        >
          {isLoading ? 'Classifying...' : '🌭 Classify This!'}
        </button>
      </div>
    </div>
  );
}
