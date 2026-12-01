import React, { useState, useEffect } from 'react';
import {
  ExtractedMedia,
  VideoFormatOption,
  AudioFormatOption,
  CarouselItemOption,
} from '../utils/platforms';
import { PlatformLogo } from './PlatformLogos';
import {
  Download,
  Film,
  Music,
  Images,
  Check,
  FolderArchive,
  Clapperboard,
  ExternalLink,
} from 'lucide-react';

interface MediaInspectorProps {
  media: ExtractedMedia;
  onTriggerDownload: (params: {
    downloadUrl: string;
    formatLabel: string;
    category: 'video' | 'audio' | 'carousel';
    thumbnailOverride?: string;
  }) => void;
}

export const MediaInspector: React.FC<MediaInspectorProps> = ({
  media,
  onTriggerDownload,
}) => {
  const [activeTab, setActiveTab] = useState<'video' | 'audio' | 'carousel'>(media.defaultTab);
  const [onlyNoWatermark, setOnlyNoWatermark] = useState<boolean>(false);
  const [activeDownloadId, setActiveDownloadId] = useState<string | null>(null);
  const [imgError, setImgError] = useState<boolean>(false);
  const [slideErrors, setSlideErrors] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setActiveTab(media.defaultTab);
    setImgError(false);
    setSlideErrors({});
  }, [media.id, media.defaultTab]);

  const filteredVideos = onlyNoWatermark
    ? media.videoFormats.filter((v) => v.noWatermark)
    : media.videoFormats;

  const handleVideoDownload = (format: VideoFormatOption) => {
    setActiveDownloadId(format.id);
    const wmLabel = format.noWatermark ? 'Sin marca de agua' : 'Con marca original';
    onTriggerDownload({
      downloadUrl: format.downloadUrl,
      formatLabel: `${format.container} · ${format.resolution} · ${wmLabel}`,
      category: 'video',
    });
    setTimeout(() => setActiveDownloadId(null), 1500);
  };

  const handleAudioDownload = (format: AudioFormatOption) => {
    setActiveDownloadId(format.id);
    onTriggerDownload({
      downloadUrl: format.downloadUrl,
      formatLabel: `${format.format} · ${format.bitrate}`,
      category: 'audio',
    });
    setTimeout(() => setActiveDownloadId(null), 1500);
  };

  const handleSlideDownload = (slide: CarouselItemOption) => {
    setActiveDownloadId(slide.id);
    onTriggerDownload({
      downloadUrl: slide.downloadUrl,
      formatLabel: `Imagen #${slide.index} · ${slide.resolution}`,
      category: 'carousel',
      thumbnailOverride: slide.imageUrl,
    });
    setTimeout(() => setActiveDownloadId(null), 1500);
  };

  const handleCarouselZipDownload = () => {
    setActiveDownloadId('zip-all');
    onTriggerDownload({
      downloadUrl: media.carouselZipUrl,
      formatLabel: `Carrusel .ZIP (${media.carouselItems.length} fotos)`,
      category: 'carousel',
    });
    setTimeout(() => setActiveDownloadId(null), 1500);
  };

  const handleCarouselSlideshowDownload = () => {
    setActiveDownloadId('slideshow-mp4');
    onTriggerDownload({
      downloadUrl: media.carouselSlideshowMp4Url,
      formatLabel: 'Slideshow con Audio (.MP4)',
      category: 'carousel',
    });
    setTimeout(() => setActiveDownloadId(null), 1500);
  };

  const hasValidThumbnail = Boolean(media.thumbnail && !imgError);

  return (
    <section
      id="resultado-extraccion"
      aria-labelledby="extracted-media-title"
      className="scroll-mt-20 rounded-xl bg-[#09090C] border border-white/[0.08] overflow-hidden"
    >
      {/* Cabecera compacta del medio detectado */}
      <div className="p-3.5 sm:p-5 border-b border-white/[0.08] space-y-4">
        <div className="flex items-start gap-3.5">
          {/* Miniatura real del video o icono vectorial minimalista si no hay miniatura remota */}
          <div className="w-20 h-14 sm:w-28 sm:h-20 rounded-lg overflow-hidden bg-black border border-white/10 shrink-0 flex flex-col items-center justify-center relative">
            {hasValidThumbnail ? (
              <img
                src={media.thumbnail}
                alt={media.title}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center justify-center gap-1 text-zinc-400">
                <PlatformLogo platformId={media.platformId} className="w-5 h-5 text-cyan-400" />
                <span className="text-[10px] font-mono tabular-nums text-zinc-400">
                  {media.durationFormatted}
                </span>
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-1.5 text-xs text-zinc-400">
              <span className="text-zinc-200 font-medium">{media.platformName}</span>
              <span aria-hidden="true">·</span>
              <span>{media.authorHandle}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{media.durationFormatted}</span>
            </div>

            <h3
              id="extracted-media-title"
              className="text-sm sm:text-base font-display font-bold text-white leading-snug line-clamp-2"
            >
              {media.title}
            </h3>

            <div className="flex items-center gap-2 text-xs text-zinc-500">
              <span className="truncate font-mono">{media.url}</span>
              <a
                href={media.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-zinc-400 hover:text-white whitespace-nowrap shrink-0"
              >
                <span>Abrir</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        {/* Selector de modo minimalista: Video / Audio / Carrusel */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div
            role="tablist"
            aria-label="Opciones de formato de descarga"
            className="inline-flex items-center gap-1 p-1 rounded-lg bg-black border border-white/[0.08] w-full sm:w-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'video'}
              onClick={() => setActiveTab('video')}
              className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'video'
                  ? 'bg-zinc-800 text-white'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Film className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Video ({media.videoFormats.length})</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'audio'}
              onClick={() => setActiveTab('audio')}
              className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'audio'
                  ? 'bg-zinc-800 text-white'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Music className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Solo Audio ({media.audioFormats.length})</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'carousel'}
              onClick={() => setActiveTab('carousel')}
              className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'carousel'
                  ? 'bg-zinc-800 text-white'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Images className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Carrusel ({media.carouselItems.length})</span>
            </button>
          </div>

          {activeTab === 'video' && (
            <button
              type="button"
              role="switch"
              aria-checked={onlyNoWatermark}
              onClick={() => setOnlyNoWatermark((prev) => !prev)}
              className="group inline-flex items-center gap-2.5 text-xs cursor-pointer select-none rounded-lg py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#09090C]"
            >
              <span
                aria-hidden="true"
                className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors duration-200 ${
                  onlyNoWatermark
                    ? 'bg-cyan-500 border-cyan-400/60'
                    : 'bg-zinc-900 border-white/15 group-hover:border-white/25'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-3.5 w-3.5 rounded-full shadow-sm transition-transform duration-200 ${
                    onlyNoWatermark
                      ? 'translate-x-[18px] bg-black'
                      : 'translate-x-0.5 bg-zinc-400 group-hover:bg-zinc-200'
                  }`}
                />
              </span>
              <span
                className={`transition-colors ${
                  onlyNoWatermark
                    ? 'text-zinc-100 font-medium'
                    : 'text-zinc-400 group-hover:text-zinc-200'
                }`}
              >
                Solo sin marca de agua
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Lista minimalista de formatos */}
      <div className="p-3.5 sm:p-5">
        {activeTab === 'video' && (
          <div
            role="tabpanel"
            aria-label="Opciones de calidad de video"
            className="divide-y divide-white/[0.06] border border-white/[0.07] rounded-lg bg-black/50 overflow-hidden"
          >
            {filteredVideos.map((vFormat) => {
              const isDone = activeDownloadId === vFormat.id;
              return (
                <div
                  key={vFormat.id}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5 hover:bg-white/[0.02] transition-colors"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                      <span className="font-semibold text-white">{vFormat.qualityLabel}</span>
                      <span aria-hidden="true" className="text-zinc-600">
                        ·
                      </span>
                      <span className="font-mono tabular-nums text-zinc-300">
                        {vFormat.resolution}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-zinc-400">
                      <span className="font-mono">{vFormat.container}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{vFormat.fileSizeEstimated}</span>
                      <span aria-hidden="true">·</span>
                      <span className={vFormat.noWatermark ? 'text-cyan-400' : 'text-zinc-500'}>
                        {vFormat.noWatermark ? 'Sin marca de agua' : 'Con marca original'}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleVideoDownload(vFormat)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isDone
                        ? 'bg-cyan-500 text-black'
                        : vFormat.recommended
                          ? 'bg-white hover:bg-zinc-200 text-black'
                          : 'bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-white/10'
                    }`}
                  >
                    {isDone ? (
                      <>
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Listo</span>
                      </>
                    ) : (
                      <>
                        <Download className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Descargar</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === 'audio' && (
          <div
            role="tabpanel"
            aria-label="Opciones de solo audio"
            className="divide-y divide-white/[0.06] border border-white/[0.07] rounded-lg bg-black/50 overflow-hidden"
          >
            {media.audioFormats.map((aFormat) => {
              const isDone = activeDownloadId === aFormat.id;
              return (
                <div
                  key={aFormat.id}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5 hover:bg-white/[0.02] transition-colors"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                      <span className="font-semibold text-white">{aFormat.format}</span>
                      <span aria-hidden="true" className="text-zinc-600">
                        ·
                      </span>
                      <span className="font-mono tabular-nums text-cyan-400">
                        {aFormat.bitrate}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-zinc-400">
                      <span>{aFormat.label}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{aFormat.fileSizeEstimated}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleAudioDownload(aFormat)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isDone
                        ? 'bg-cyan-500 text-black'
                        : aFormat.recommended
                          ? 'bg-white hover:bg-zinc-200 text-black'
                          : 'bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-white/10'
                    }`}
                  >
                    {isDone ? (
                      <>
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Listo</span>
                      </>
                    ) : (
                      <>
                        <Download className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{aFormat.format}</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === 'carousel' && (
          <div className="space-y-3" role="tabpanel" aria-label="Opciones de carrusel y galería">
            <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-lg bg-black/60 border border-white/[0.07]">
              <span className="text-xs text-zinc-300">
                Paquete completo ({media.carouselItems.length} imágenes)
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCarouselZipDownload}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-white hover:bg-zinc-200 text-black transition-colors whitespace-nowrap cursor-pointer"
                >
                  <FolderArchive className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Descargar .ZIP</span>
                </button>

                <button
                  type="button"
                  onClick={handleCarouselSlideshowDownload}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-zinc-200 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Clapperboard className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" />
                  <span>Slideshow .MP4</span>
                </button>
              </div>
            </div>

            <div className="divide-y divide-white/[0.06] border border-white/[0.07] rounded-lg bg-black/50 overflow-hidden">
              {media.carouselItems.map((slide) => {
                const isDone = activeDownloadId === slide.id;
                const hasSlideImg = Boolean(slide.imageUrl && !slideErrors[slide.id]);
                return (
                  <div
                    key={slide.id}
                    className="flex items-center justify-between gap-3 px-3.5 py-2.5 hover:bg-white/[0.02] transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded bg-zinc-900 border border-white/10 shrink-0 flex items-center justify-center overflow-hidden text-xs font-mono text-zinc-400">
                        {hasSlideImg ? (
                          <img
                            src={slide.imageUrl}
                            alt={slide.title}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setSlideErrors((prev) => ({ ...prev, [slide.id]: true }))
                            }
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span>#{slide.index}</span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-white truncate">{slide.title}</p>
                        <p className="text-[11px] font-mono tabular-nums text-zinc-400">
                          {slide.resolution} · {slide.fileSizeEstimated}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSlideDownload(slide)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-zinc-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {isDone ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" />
                          <span>Guardada</span>
                        </>
                      ) : (
                        <>
                          <Download className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>JPG #{slide.index}</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
