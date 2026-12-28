import React from 'react';
import { FEATURED_PLATFORMS, PlatformConfig, PlatformId } from '../utils/platforms';
import { PlatformLogo } from './PlatformLogos';

interface PlatformSelectorProps {
  selectedPlatformId: PlatformId | 'auto';
  detectedPlatformId: PlatformId | null;
  onSelectPlatform: (id: PlatformId | 'auto') => void;
  onLoadSampleUrl: (url: string, platformId: PlatformId) => void;
}

export const PlatformSelector: React.FC<PlatformSelectorProps> = ({
  selectedPlatformId,
  detectedPlatformId,
  onSelectPlatform,
  onLoadSampleUrl,
}) => {
  const activePlatform: PlatformConfig | null =
    selectedPlatformId !== 'auto'
      ? FEATURED_PLATFORMS.find((p) => p.id === selectedPlatformId) || null
      : detectedPlatformId
        ? FEATURED_PLATFORMS.find((p) => p.id === detectedPlatformId) || null
        : null;

  return (
    <section id="plataformas" aria-label="Selector de plataformas" className="scroll-mt-20 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[13px] font-medium text-zinc-400">
          Plataformas soportadas
        </span>

        {selectedPlatformId !== 'auto' && (
          <button
            type="button"
            onClick={() => onSelectPlatform('auto')}
            className="text-[13px] text-zinc-400 hover:text-white transition-colors cursor-pointer"
          >
            Detección automática
          </button>
        )}
      </div>

      {/* Cuadrícula compacta y minimalista de logos oficiales en SVG */}
      <div
        role="radiogroup"
        aria-label="Plataformas soportadas"
        className="grid grid-cols-3 sm:grid-cols-9 gap-1.5"
      >
        {FEATURED_PLATFORMS.map((platform) => {
          const isSelected =
            selectedPlatformId === platform.id ||
            (selectedPlatformId === 'auto' && detectedPlatformId === platform.id);

          return (
            <button
              key={platform.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() =>
                onSelectPlatform(selectedPlatformId === platform.id ? 'auto' : platform.id)
              }
              className={`flex sm:flex-col items-center justify-start sm:justify-center gap-2 sm:gap-1.5 px-2.5 py-2 sm:py-2.5 rounded-xl border text-xs transition-all cursor-pointer ${
                isSelected
                  ? 'bg-zinc-900/90 border-cyan-400/70 text-white shadow-[0_0_0_1px_rgba(34,211,238,0.18)]'
                  : 'bg-[#09090D] border-white/[0.07] text-zinc-400 hover:text-zinc-200 hover:border-white/15 hover:bg-[#0D0D13]'
              }`}
            >
              <PlatformLogo
                platformId={platform.id}
                className="w-5 h-5 shrink-0"
              />
              <span className="text-xs sm:text-[13px] font-medium truncate">{platform.name.replace(' (Twitter)', '')}</span>
            </button>
          );
        })}
      </div>

      {/* Opciones discretas cuando el usuario elige una plataforma */}
      {activePlatform && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#09090C] border border-white/[0.07] text-xs text-zinc-400">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-zinc-200 font-medium">{activePlatform.name}</span>
            <span aria-hidden="true">·</span>
            <span>{activePlatform.capabilities.join(' · ')}</span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onLoadSampleUrl(activePlatform.sampleVideoUrl, activePlatform.id)}
              className="text-xs text-cyan-400 hover:underline cursor-pointer whitespace-nowrap"
            >
              Probar video
            </button>
            {activePlatform.sampleCarouselUrl && (
              <button
                type="button"
                onClick={() =>
                  onLoadSampleUrl(activePlatform.sampleCarouselUrl!, activePlatform.id)
                }
                className="text-xs text-zinc-300 hover:text-white hover:underline cursor-pointer whitespace-nowrap"
              >
                Probar carrusel
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
