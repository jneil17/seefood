import React from 'react';

export default function Header() {
  return (
    <header
      className="w-full text-center py-3 px-4"
      style={{ backgroundColor: '#D32F2F' }}
    >
      <h1
        className="text-2xl font-black tracking-wider text-white uppercase"
        style={{ fontFamily: 'Impact, "Arial Black", sans-serif', letterSpacing: '0.15em' }}
      >
        SEEFOOD
      </h1>
      <p className="text-white/70 text-xs tracking-widest uppercase mt-0.5">
        The Shazam of Food
      </p>
    </header>
  );
}
