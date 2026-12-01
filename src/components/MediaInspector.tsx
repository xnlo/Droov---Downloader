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
  Info,
  Sparkles,
  ChevronDown,
} from 'lucide-react';

interface MediaInspectorProps {
  media: ExtractedMedia;
  onTriggerDownload: (params: {
    downloadUrl: string;
    formatLabel: string;
    category: 'video' | 'audio' | 'carousel';
    filename?: string;
    thumbnailOverride?: string;
  }) => void;
}

export const MediaInspector: React.FC<MediaInspectorProps> = ({
  media,
  onTriggerDownload,
}) => {
  const [activeTab, setActiveTab] = useState<'video' | 'audio' | 'carousel'>(media.defaultTab);
  const [activeDownloadId, setActiveDownloadId] = useState<string | null>(null);
  const [showVideoQualities, setShowVideoQualities] = useState<boolean>(false);
  const [imgError, setImgError] = useState<boolean>(false);
  const [videoPreviewError, setVideoPreviewError] = useState<boolean>(false);
  const [slideErrors, setSlideErrors] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setActiveTab(media.defaultTab);
    setShowVideoQualities(false);
    setImgError(false);
    setVideoPreviewError(false);
    setSlideErrors({});
  }, [media.id, media.defaultTab]);

  const availableVideos = media.videoFormats.filter(
    (v) => v.isAvailable !== false && Boolean(v.downloadUrl)
  );
  const availableAudios = media.audioFormats.filter(
    (a) => a.isAvailable !== false && Boolean(a.downloadUrl)
  );
  const availableSlides = media.carouselItems.filter(
    (s) => s.isAvailable !== false && Boolean(s.downloadUrl)
  );

  const bestNoWatermarkVideo =
    availableVideos.find((v) => v.noWatermark && v.recommended) ||
    availableVideos.find((v) => v.noWatermark);

  const handleVideoDownload = (format: VideoFormatOption, customButtonId?: string) => {
    const idToMark = customButtonId || format.id;
    setActiveDownloadId(idToMark);
    const wmLabel = format.noWatermark ? 'Sin marca de agua' : 'Con marca original';
    onTriggerDownload({
      downloadUrl: format.downloadUrl,
      formatLabel: `${format.container} · ${format.resolution} · ${wmLabel}`,
      category: 'video',
      filename: format.filename,
    });
    setTimeout(() => setActiveDownloadId(null), 1500);
  };

  const handleAudioDownload = (format: AudioFormatOption) => {
    setActiveDownloadId(format.id);
    onTriggerDownload({
      downloadUrl: format.downloadUrl,
      formatLabel: `${format.format} · ${format.bitrate}`,
      category: 'audio',
      filename: format.filename,
    });
    setTimeout(() => setActiveDownloadId(null), 1500);
  };

  const handleSlideDownload = (slide: CarouselItemOption) => {
    setActiveDownloadId(slide.id);
    onTriggerDownload({
      downloadUrl: slide.downloadUrl,
      formatLabel: `Imagen #${slide.index} · ${slide.resolution}`,
      category: 'carousel',
      filename: slide.filename,
      thumbnailOverride: slide.imageUrl,
    });
    setTimeout(() => setActiveDownloadId(null), 1500);
  };

  const handleCarouselZipDownload = () => {
    if (!media.carouselZipUrl) return;
    setActiveDownloadId('zip-all');
    onTriggerDownload({
      downloadUrl: media.carouselZipUrl,
      formatLabel: `Carrusel .ZIP (${media.carouselItems.length} fotos)`,
      category: 'carousel',
    });
    setTimeout(() => setActiveDownloadId(null), 1500);
  };

  const handleCarouselSlideshowDownload = () => {
    if (!media.carouselSlideshowMp4Url) return;
    setActiveDownloadId('slideshow-mp4');
    onTriggerDownload({
      downloadUrl: media.carouselSlideshowMp4Url,
      formatLabel: 'Slideshow con Audio (.MP4)',
      category: 'carousel',
    });
    setTimeout(() => setActiveDownloadId(null), 1500);
  };

  const hasValidThumbnail = Boolean(media.thumbnail && !imgError);
  const hasPlayableVideoPreview = Boolean(media.previewVideoUrl && !videoPreviewError);
  const hasEmbedPreview = Boolean(media.embedUrl && !hasPlayableVideoPreview);

  return (
    <section
      id="resultado-extraccion"
      aria-labelledby="extracted-media-title"
      className="scroll-mt-20 rounded-xl bg-[#09090C] border border-white/[0.08] overflow-hidden"
    >
      {/* Cabecera y vista previa real del medio detectado */}
      <div className="p-3.5 sm:p-5 border-b border-white/[0.08] space-y-4">
        {(hasPlayableVideoPreview || hasEmbedPreview || hasValidThumbnail) && (
          <div className="rounded-xl overflow-hidden bg-black border border-white/10 relative">
            {hasPlayableVideoPreview ? (
              <video
                key={media.previewVideoUrl}
                src={media.previewVideoUrl}
                poster={hasValidThumbnail ? media.thumbnail : undefined}
                controls
                playsInline
                preload="metadata"
                onError={() => setVideoPreviewError(true)}
                className="w-full max-h-[380px] bg-black object-contain"
              />
            ) : hasEmbedPreview ? (
              <div className="aspect-video w-full bg-black">
                <iframe
                  src={media.embedUrl}
                  title={media.title}
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full border-0"
                />
              </div>
            ) : (
              <div className="relative aspect-video max-h-[320px] w-full bg-black flex items-center justify-center overflow-hidden">
                <img
                  src={media.thumbnail}
                  alt={media.title}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
                <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-md bg-black/80 border border-white/10 text-[11px] font-mono tabular-nums text-zinc-200">
                  {media.durationFormatted}
                </span>
              </div>
            )}
          </div>
        )}

        <div className="flex items-start gap-3">
          {!hasPlayableVideoPreview && !hasEmbedPreview && !hasValidThumbnail && (
            <div className="w-14 h-14 rounded-lg bg-black border border-white/10 shrink-0 flex flex-col items-center justify-center gap-1 text-zinc-400">
              <PlatformLogo platformId={media.platformId} className="w-5 h-5" />
              <span className="text-[10px] font-mono tabular-nums text-zinc-400">
                {media.durationFormatted}
              </span>
            </div>
          )}

          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-1.5 text-xs text-zinc-400">
              <PlatformLogo platformId={media.platformId} className="w-3.5 h-3.5" />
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

        {/* Botón destacado profesional para descarga directa sin marca de agua */}
        {bestNoWatermarkVideo && (
          <button
            type="button"
            onClick={() => handleVideoDownload(bestNoWatermarkVideo, 'primary-nowm')}
            className={`w-full flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 rounded-xl font-semibold text-sm transition-all cursor-pointer shadow-lg ${
              activeDownloadId === 'primary-nowm'
                ? 'bg-emerald-400 text-black shadow-emerald-500/20'
                : 'bg-gradient-to-r from-cyan-400 to-sky-400 hover:from-cyan-300 hover:to-sky-300 text-black shadow-cyan-500/15'
            }`}
          >
            <span className="inline-flex items-center gap-2.5">
              {activeDownloadId === 'primary-nowm' ? (
                <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : (
                <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              <span>
                {activeDownloadId === 'primary-nowm'
                  ? 'Descarga iniciada'
                  : 'Descargar sin marca de agua'}
              </span>
            </span>

            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-black/15 text-xs font-mono font-semibold">
              <Sparkles className="w-3 h-3" aria-hidden="true" />
              <span>{bestNoWatermarkVideo.container} · HD</span>
            </span>
          </button>
        )}

        {/* Selector de modo minimalista: Video / Audio / Carrusel */}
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
            <span>Video ({availableVideos.length})</span>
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
            <span>Solo Audio ({availableAudios.length})</span>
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
            <span>Carrusel ({availableSlides.length})</span>
          </button>
        </div>
      </div>

      {/* Lista minimalista de formatos */}
      <div className="p-3.5 sm:p-5 space-y-3">
        {media.extractionNotice && (
          <div className="flex items-start gap-2.5 p-3 rounded-lg bg-zinc-900/90 border border-white/10 text-xs text-zinc-300 leading-relaxed">
            <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{media.extractionNotice}</span>
          </div>
        )}

        {activeTab === 'video' && (
          <div role="tabpanel" aria-label="Opciones de calidad de video" className="space-y-2.5">
            {availableVideos.length === 0 ? (
              <div className="px-4 py-6 rounded-lg border border-white/[0.07] bg-black/50 text-center text-xs text-zinc-400">
                No hay enlaces directos de video MP4 disponibles para esta red en modo estático.
              </div>
            ) : (
              <>
                {bestNoWatermarkVideo && (
                  <button
                    type="button"
                    aria-expanded={showVideoQualities}
                    onClick={() => setShowVideoQualities((prev) => !prev)}
                    className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg bg-black/50 hover:bg-white/[0.03] border border-white/[0.08] text-xs text-zinc-300 transition-colors cursor-pointer"
                  >
                    <span>
                      Otras calidades y opciones ({availableVideos.length})
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-zinc-400 transition-transform duration-200 ${
                        showVideoQualities ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                )}

                {(showVideoQualities || !bestNoWatermarkVideo) && (
                  <div className="divide-y divide-white/[0.06] border border-white/[0.07] rounded-lg bg-black/50 overflow-hidden">
                    {availableVideos.map((vFormat) => {
                      const isDone = activeDownloadId === vFormat.id;
                      return (
                        <div
                          key={vFormat.id}
                          className="flex items-center justify-between gap-3 px-3.5 py-2.5 hover:bg-white/[0.02] transition-colors"
                        >
                          <div className="min-w-0 space-y-0.5">
                            <div className="flex flex-wrap items-center gap-1.5 text-xs">
                              <span className="font-semibold text-white">
                                {vFormat.qualityLabel}
                              </span>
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
                              <span className="font-mono tabular-nums">
                                {vFormat.fileSizeEstimated}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span
                                className={
                                  vFormat.noWatermark ? 'text-cyan-400' : 'text-zinc-500'
                                }
                              >
                                {vFormat.noWatermark
                                  ? 'Sin marca de agua'
                                  : 'Con marca original'}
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
              </>
            )}
          </div>
        )}

        {activeTab === 'audio' && (
          <div
            role="tabpanel"
            aria-label="Opciones de solo audio"
            className="divide-y divide-white/[0.06] border border-white/[0.07] rounded-lg bg-black/50 overflow-hidden"
          >
            {availableAudios.length === 0 ? (
              <div className="px-4 py-6 text-center text-xs text-zinc-400">
                No se encontró una pista de audio directa para este enlace.
              </div>
            ) : (
              availableAudios.map((aFormat) => {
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
              })
            )}
          </div>
        )}

        {activeTab === 'carousel' && (
          <div className="space-y-3" role="tabpanel" aria-label="Opciones de carrusel y galería">
            {(media.carouselZipUrl || media.carouselSlideshowMp4Url) && (
              <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-lg bg-black/60 border border-white/[0.07]">
                <span className="text-xs text-zinc-300">
                  Paquete completo ({availableSlides.length} imágenes)
                </span>

                <div className="flex items-center gap-2">
                  {media.carouselZipUrl && (
                    <button
                      type="button"
                      onClick={handleCarouselZipDownload}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-white hover:bg-zinc-200 text-black transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <FolderArchive className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Descargar .ZIP</span>
                    </button>
                  )}

                  {media.carouselSlideshowMp4Url && (
                    <button
                      type="button"
                      onClick={handleCarouselSlideshowDownload}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-zinc-200 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Clapperboard className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" />
                      <span>Slideshow .MP4</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            <div className="divide-y divide-white/[0.06] border border-white/[0.07] rounded-lg bg-black/50 overflow-hidden">
              {availableSlides.length === 0 ? (
                <div className="px-4 py-6 text-center text-xs text-zinc-400">
                  No se encontraron imágenes individuales descargables en este enlace.
                </div>
              ) : (
                availableSlides.map((slide) => {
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
                })
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
