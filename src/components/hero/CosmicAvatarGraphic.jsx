import React from 'react';

// ─── Stellar-Cryo Cosmic Avatar Graphic (Default fallback) ───────────────────────
export default function CosmicAvatarGraphic() {
  return (
    <svg viewBox="0 0 200 200" className="home-hero-avatar-img" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="100" cy="100" r="100" fill="url(#cosmic-grad)" />
      <circle cx="100" cy="78" r="32" stroke="#66D7EE" strokeWidth="2.5" fill="#0B132B" />
      <path d="M50 165 C 50 125, 150 125, 150 165" stroke="#66D7EE" strokeWidth="2.5" fill="#0B132B" />
      <circle cx="100" cy="78" r="22" fill="#66D7EE" fillOpacity="0.15" />
      <path d="M85 75 Q100 68 115 75" stroke="#66D7EE" strokeWidth="2" strokeLinecap="round" />
      <path d="M92 72 L108 72" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.8" />
      <defs>
        <radialGradient id="cosmic-grad" cx="50%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#1E293B" />
          <stop offset="60%" stopColor="#0F172A" />
          <stop offset="100%" stopColor="#0B132B" />
        </radialGradient>
      </defs>
    </svg>
  );
}
