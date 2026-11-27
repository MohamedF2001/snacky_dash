'use client';

import { useEffect, useState } from 'react';

export default function RestaurantSplash() {
  const [phase, setPhase] = useState<'visible' | 'leaving' | 'done'>('visible');

  useEffect(() => {
    const leaveTimer = window.setTimeout(() => setPhase('leaving'), 2100);
    const doneTimer = window.setTimeout(() => setPhase('done'), 2550);
    return () => {
      window.clearTimeout(leaveTimer);
      window.clearTimeout(doneTimer);
    };
  }, []);

  if (phase === 'done') return null;

  return (
    <div
      className={`splash-screen ${phase === 'leaving' ? 'is-leaving' : ''}`}
      role="status"
      aria-label="Chargement de Snacky Restaurant Admin"
    >
      <button
        type="button"
        className="splash-skip"
        onClick={() => setPhase('done')}
      >
        Passer →
      </button>

      <div className="splash-bg-ring splash-ring-1" aria-hidden="true" />
      <div className="splash-bg-ring splash-ring-2" aria-hidden="true" />

      <div className="splash-stage">
        <div className="splash-scene" aria-hidden="true">
          <div className="splash-steam">
            <span />
            <span />
            <span />
          </div>

          <span className="splash-food splash-food-1">🍔</span>
          <span className="splash-food splash-food-2">🍟</span>
          <span className="splash-food splash-food-3">🥤</span>

          <div className="splash-cloche">
            <div className="splash-cloche-knob" />
            <div className="splash-cloche-dome" />
            <div className="splash-cloche-rim" />
          </div>
          <div className="splash-plate" />
        </div>

        <div className="splash-brand">
          <span className="splash-mark">S</span>
          <div>
            <strong>snacky</strong>
            <small>RESTAURANT ADMIN</small>
          </div>
        </div>

        <p className="splash-tagline">Mise en place de votre cuisine…</p>

        <div className="splash-bar" aria-hidden="true">
          <span className="splash-bar-fill" />
        </div>
      </div>
    </div>
  );
}
