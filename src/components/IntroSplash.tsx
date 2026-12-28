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

    const fadeDelay = prefersReduced ? 450 : 1850;
    const hideDelay = prefersReduced ? 650 : 2350;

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
      className={`fixed inset-0 z-50 bg-black flex flex-col items-center justify-center select-none transition-opacity duration-500 ${
        phase === 'fading' ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="relative flex flex-col items-center gap-4 px-6 animate-intro-in">
        <div
          className="absolute -inset-10 rounded-full bg-cyan-500/12 blur-2xl pointer-events-none"
          aria-hidden="true"
        />
        <DroovLogo className="relative h-12 sm:h-14 w-auto" />
        <p className="relative text-xs sm:text-[13px] font-display font-medium tracking-[0.34em] text-zinc-400 uppercase pl-[0.34em]">
          By N Y L L.
        </p>
        <div className="relative w-24 h-[2px] rounded-full bg-white/10 overflow-hidden mt-1">
          <div className="h-full bg-gradient-to-r from-cyan-400 to-sky-400 rounded-full animate-intro-bar" />
        </div>
      </div>
    </div>
  );
};
