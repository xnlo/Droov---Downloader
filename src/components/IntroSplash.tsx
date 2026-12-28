import React, { useEffect, useState } from 'react';
import { DroovLogo } from './DroovLogo';

interface IntroSplashProps {
  onFinish?: () => void;
}

export const IntroSplash: React.FC<IntroSplashProps> = ({ onFinish }) => {
  const [phase, setPhase] = useState<'visible' | 'fading' | 'done'>('visible');

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const fadeDelay = prefersReduced ? 350 : 950;
    const hideDelay = prefersReduced ? 500 : 1350;

    const t1 = setTimeout(() => setPhase('fading'), fadeDelay);
    const t2 = setTimeout(() => {
      setPhase('done');
      onFinish?.();
    }, hideDelay);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [onFinish]);

  if (phase === 'done') return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-50 bg-black flex flex-col items-center justify-center select-none transition-opacity duration-400 ${
        phase === 'fading' ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="relative flex flex-col items-center gap-3 px-6 animate-intro-in">
        <div
          className="absolute -inset-8 rounded-full bg-cyan-500/10 blur-2xl pointer-events-none"
          aria-hidden="true"
        />
        <DroovLogo className="relative h-12 sm:h-14 w-auto" />
        <p className="relative text-[11px] sm:text-xs font-display font-medium tracking-[0.32em] text-zinc-400 uppercase pl-[0.32em]">
          By N Y L L.
        </p>
      </div>
    </div>
  );
};
