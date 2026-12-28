import React, { useState, useEffect, useCallback } from 'react';
import {
  PlatformId,
  ExtractedMedia,
  DownloadHistoryItem,
  LOCAL_STORAGE_HISTORY_KEY,
  getPlatformById,
  detectPlatformFromUrl,
  validateSocialUrl,
  resolveMediaInBrowser,
  addHistoryEntry,
  extractFirstUrlFromText,
} from './utils/platforms';
import { TopBar } from './components/TopBar';
import { PlatformSelector } from './components/PlatformSelector';
import { MediaInspector } from './components/MediaInspector';
import { RecentDownloads } from './components/RecentDownloads';
import { PlatformLogo } from './components/PlatformLogos';
import { DroovLogo } from './components/DroovLogo';
import { IntroSplash } from './components/IntroSplash';
import {
  ClipboardPaste,
  ArrowDownToLine,
  AlertCircle,
  X,
  Loader2,
  Check,
  ExternalLink,
} from 'lucide-react';

export default function App() {
  const [selectedPlatformId, setSelectedPlatformId] = useState<PlatformId | 'auto'>('auto');
  const [urlInput, setUrlInput] = useState<string>('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [slowLoading, setSlowLoading] = useState<boolean>(false);
  const [extractedMedia, setExtractedMedia] = useState<ExtractedMedia | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [historyItems, setHistoryItems] = useState<DownloadHistoryItem[]>(() => {
    try {
      const saved = window.localStorage.getItem(LOCAL_STORAGE_HISTORY_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          // Filtrar cualquier elemento semilla antiguo de demostración
          return parsed.filter((item) => !String(item.id).startsWith('seed-'));
        }
      }
    } catch {
      // Fallback en caso de localStorage restringido
    }
    return [];
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(LOCAL_STORAGE_HISTORY_KEY, JSON.stringify(historyItems));
    } catch {
      // Silencioso
    }
  }, [historyItems]);

  const showToast = useCallback((msg: string, durationMs = 2800) => {
    setToastMessage(msg);
    if (durationMs > 0) {
      setTimeout(() => {
        setToastMessage((prev) => (prev === msg ? null : prev));
      }, durationMs);
    }
  }, []);

  const detectedPlatform = detectPlatformFromUrl(urlInput);

  const analyzeUrl = useCallback(
    async (rawUrlToAnalyze: string) => {
      setValidationError(null);
      const validation = validateSocialUrl(rawUrlToAnalyze);

      if (!validation.valid || !validation.normalizedUrl) {
        setValidationError(
          validation.error || 'Por favor, introduce un enlace válido de una plataforma soportada.'
        );
        return;
      }

      setIsLoading(true);
      setSlowLoading(false);
      const slowTimer = setTimeout(() => setSlowLoading(true), 3500);
      const envApiBase = (
        (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_API_BASE_URL || ''
      ).replace(/\/$/, '');
      const isFirebaseHost =
        typeof window !== 'undefined' &&
        (/\.(web\.app|firebaseapp\.com)$/i.test(window.location.hostname));
      const apiBase = envApiBase || (isFirebaseHost ? 'https://droov-api.onrender.com' : '');
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 45000);
        const response = await fetch(`${apiBase}/api/extract`, {
          method: 'POST',
          signal: controller.signal,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: validation.normalizedUrl }),
        });
        clearTimeout(timeoutId);

        if (response.ok && response.headers.get('content-type')?.includes('application/json')) {
          const data: ExtractedMedia = await response.json();
          if (apiBase) {
            const prefixApi = (u: string) => (u.startsWith('/api/') ? `${apiBase}${u}` : u);
            if (data.previewVideoUrl) {
              data.previewVideoUrl = prefixApi(data.previewVideoUrl);
            }
            data.videoFormats = data.videoFormats.map((v) => ({
              ...v,
              downloadUrl: prefixApi(v.downloadUrl),
            }));
            data.audioFormats = data.audioFormats.map((a) => ({
              ...a,
              downloadUrl: prefixApi(a.downloadUrl),
            }));
            data.carouselItems = data.carouselItems.map((c) => ({
              ...c,
              downloadUrl: prefixApi(c.downloadUrl),
            }));
            data.carouselZipUrl = prefixApi(data.carouselZipUrl);
            data.carouselSlideshowMp4Url = prefixApi(data.carouselSlideshowMp4Url);
          }
          setExtractedMedia(data);
        } else {
          const errData = response.headers.get('content-type')?.includes('application/json')
            ? await response.json().catch(() => null)
            : null;
          if (errData?.error) {
            setValidationError(errData.error);
            clearTimeout(slowTimer);
            setIsLoading(false);
            setSlowLoading(false);
            return;
          }
          const browserResolved = await resolveMediaInBrowser(validation.normalizedUrl);
          setExtractedMedia(browserResolved);
        }
      } catch {
        const browserResolved = await resolveMediaInBrowser(validation.normalizedUrl);
        setExtractedMedia(browserResolved);
      } finally {
        clearTimeout(slowTimer);
        setIsLoading(false);
        setSlowLoading(false);
      }
    },
    []
  );

  // Soporte Web Share Target de la PWA (?url=... o ?text=...)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sharedUrl = params.get('url') || params.get('text') || '';
    if (sharedUrl) {
      const extracted = extractFirstUrlFromText(sharedUrl);
      if (extracted) {
        setUrlInput(extracted);
        analyzeUrl(extracted);
      }
    }
  }, [analyzeUrl]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    analyzeUrl(urlInput);
  };

  const handleQuickPaste = async () => {
    setValidationError(null);
    try {
      const clipboardText = await navigator.clipboard.readText();
      if (clipboardText && clipboardText.trim()) {
        const cleaned = extractFirstUrlFromText(clipboardText);
        setUrlInput(cleaned);
        const validation = validateSocialUrl(cleaned);
        if (validation.valid) {
          analyzeUrl(cleaned);
        } else {
          setValidationError(validation.error || 'El texto pegado no contiene un enlace válido.');
        }
        return;
      }
    } catch {
      // Si el navegador requiere pegado manual o no hay permiso de portapapeles
    }

    if (urlInput.trim()) {
      analyzeUrl(urlInput);
    } else {
      const targetPlatform =
        selectedPlatformId !== 'auto'
          ? getPlatformById(selectedPlatformId)
          : getPlatformById('tiktok');
      setUrlInput(targetPlatform.sampleVideoUrl);
      analyzeUrl(targetPlatform.sampleVideoUrl);
    }
  };

  const handleSelectPlatform = (id: PlatformId | 'auto') => {
    setSelectedPlatformId(id);
    setValidationError(null);
  };

  const handleLoadSampleUrl = (sampleUrl: string, platformId: PlatformId) => {
    setSelectedPlatformId(platformId);
    setUrlInput(sampleUrl);
    setValidationError(null);
    analyzeUrl(sampleUrl);
  };

  const handleTriggerDownload = async ({
    downloadUrl,
    formatLabel,
    category,
    filename,
    thumbnailOverride,
  }: {
    downloadUrl: string;
    formatLabel: string;
    category: 'video' | 'audio' | 'carousel';
    filename?: string;
    thumbnailOverride?: string;
  }) => {
    if (!extractedMedia) return;
    if (!downloadUrl) {
      showToast('Este enlace solo tiene vista previa en modo web estático.');
      return;
    }

    const recordDownloadInHistory = () => {
      setHistoryItems((prev) =>
        addHistoryEntry(prev, {
          url: extractedMedia.url,
          platformId: extractedMedia.platformId,
          platformName: extractedMedia.platformName,
          title: extractedMedia.title,
          authorHandle: extractedMedia.authorHandle,
          thumbnail: thumbnailOverride ?? extractedMedia.thumbnail,
          selectedFormatLabel: formatLabel,
          mediaCategory: category,
        })
      );
    };

    if (/^https?:\/\//i.test(downloadUrl)) {
      showToast(`Preparando archivo (${formatLabel})...`, 0);
      try {
        const res = await fetch(downloadUrl);
        const contentType = res.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          const errPayload = (await res.json().catch(() => null)) as { error?: string } | null;
          showToast(errPayload?.error || 'No se pudo descargar el archivo desde el servidor.', 4000);
          return;
        }
        if (!res.ok || contentType.includes('text/html')) {
          throw new Error('Respuesta no multimedia');
        }
        const blob = await res.blob();
        if (blob.type.includes('text/html') || blob.size === 0) {
          throw new Error('Archivo inválido');
        }
        const blobUrl = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = filename || `droov-${extractedMedia.platformId}.mp4`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(() => URL.revokeObjectURL(blobUrl), 60_000);
        recordDownloadInHistory();
        showToast(`Descarga completada: ${formatLabel}`);
        return;
      } catch {
        // Si es un endpoint propio que falló, no abrir pestaña de error ni guardar en historial
        if (/\/api\/(ytdlp|download)/i.test(downloadUrl)) {
          showToast('No se pudo completar la descarga desde el servidor. Intenta otra calidad.', 4000);
          return;
        }
        // Fallback directo al CDN si el navegador bloquea la lectura Blob por CORS (TikTok/X)
        recordDownloadInHistory();
        window.open(downloadUrl, '_blank', 'noopener,noreferrer');
        showToast(`Abriendo archivo directo: ${formatLabel}`);
        return;
      }
    }

    recordDownloadInHistory();
    showToast(`Descarga guardada: ${formatLabel}`);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.setAttribute('download', filename || '');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleRemoveHistoryItem = (id: string) => {
    setHistoryItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearAllHistory = () => {
    setHistoryItems([]);
    try {
      window.localStorage.setItem(LOCAL_STORAGE_HISTORY_KEY, JSON.stringify([]));
    } catch {
      // Silencioso
    }
    showToast('Historial limpiado');
  };

  const activePlaceholder =
    selectedPlatformId !== 'auto'
      ? getPlatformById(selectedPlatformId).placeholder
      : 'Pega un enlace de cualquier red...';

  return (
    <div className="relative min-h-[100dvh] bg-black text-zinc-100 flex flex-col justify-between overflow-x-hidden">
      <IntroSplash />

      {/* Resplandor ambiental sutil en la parte superior */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(6,182,212,0.11),transparent)]"
      />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 right-4 z-50 flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-zinc-900/95 backdrop-blur-md border border-white/15 text-xs font-medium text-white shadow-2xl"
        >
          <Check className="w-3.5 h-3.5 text-cyan-400 shrink-0" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}

      <TopBar />

      {/* Contenedor central minimalista con historial expandido hasta el pie */}
      <main className="relative flex-1 flex flex-col max-w-3xl w-full mx-auto px-3.5 sm:px-6 py-4 sm:py-8 gap-5 sm:gap-6">
        <section id="extractor" aria-labelledby="hero-heading" className="scroll-mt-20 space-y-4 sm:space-y-5">
          {/* Encabezado minimalista y directo */}
          <div className="space-y-2">
            <span className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-white/[0.04] border border-white/[0.08] text-[11px] font-medium text-zinc-300">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" aria-hidden="true" />
              <span>Video HD · Audio MP3 · Carruseles</span>
            </span>
            <h1
              id="hero-heading"
              className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight"
            >
              Descargador multimedia
            </h1>
            <p className="text-[13px] sm:text-[15px] text-zinc-400">
              Pega un enlace para extraer video, audio o imágenes al instante.
            </p>
          </div>

          {/* 1. Formulario universal para pegar enlace */}
          <form onSubmit={handleFormSubmit} noValidate className="space-y-2.5">
            <div className="flex items-center justify-between text-[13px] text-zinc-400">
              <label htmlFor="universal-url-input" className="font-medium text-zinc-300">
                Enlace del video o publicación
              </label>
              {detectedPlatform && (
                <span className="inline-flex items-center gap-1.5 text-cyan-400 font-medium">
                  <PlatformLogo platformId={detectedPlatform.id} className="w-3.5 h-3.5" />
                  <span>{detectedPlatform.name} detectado</span>
                </span>
              )}
            </div>

            <div className="flex flex-col sm:flex-row items-stretch gap-2.5">
              <div className="relative flex-1 flex items-center rounded-xl bg-[#0B0B10] border border-white/15 focus-within:border-cyan-400/80 focus-within:shadow-[0_0_0_3px_rgba(6,182,212,0.12)] transition-all">
                <div className="pl-3.5 pr-2 text-zinc-400 flex items-center shrink-0">
                  {detectedPlatform ? (
                    <PlatformLogo
                      platformId={detectedPlatform.id}
                      className="w-4 h-4 text-cyan-400"
                    />
                  ) : selectedPlatformId !== 'auto' ? (
                    <PlatformLogo
                      platformId={selectedPlatformId}
                      className="w-4 h-4 text-zinc-200"
                    />
                  ) : (
                    <ClipboardPaste className="w-4 h-4 text-zinc-500" aria-hidden="true" />
                  )}
                </div>

                <input
                  id="universal-url-input"
                  type="url"
                  value={urlInput}
                  onChange={(e) => {
                    setUrlInput(e.target.value);
                    if (validationError) setValidationError(null);
                  }}
                  placeholder={activePlaceholder}
                  aria-invalid={!!validationError}
                  aria-describedby={validationError ? 'url-error-message' : undefined}
                  className="w-full py-2.5 sm:py-3 pr-24 bg-transparent text-[13px] sm:text-sm text-white placeholder:text-zinc-500 focus:outline-none font-mono"
                />

                <div className="absolute right-2 flex items-center gap-1">
                  {urlInput && (
                    <button
                      type="button"
                      onClick={() => {
                        setUrlInput('');
                        setValidationError(null);
                      }}
                      aria-label="Limpiar campo de enlace"
                      className="p-1.5 text-zinc-400 hover:text-white rounded-md hover:bg-white/10 transition-colors cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleQuickPaste}
                    aria-label="Pegar enlace del portapapeles"
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[13px] font-medium text-zinc-200 bg-zinc-800 hover:bg-zinc-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <ClipboardPaste className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Pegar</span>
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 sm:py-3 text-sm font-semibold text-black bg-white hover:bg-zinc-200 active:scale-[0.99] disabled:opacity-60 rounded-xl transition-all whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>{slowLoading ? 'Conectando servidor...' : 'Analizando...'}</span>
                  </>
                ) : (
                  <>
                    <ArrowDownToLine className="w-4 h-4" aria-hidden="true" />
                    <span>Analizar Enlace</span>
                  </>
                )}
              </button>
            </div>

            {validationError && (
              <div
                id="url-error-message"
                role="alert"
                className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-red-950/40 border border-red-500/30 text-xs text-red-200"
              >
                <AlertCircle className="w-3.5 h-3.5 text-red-400 shrink-0" aria-hidden="true" />
                <span>{validationError}</span>
              </div>
            )}
          </form>

          {/* Esqueleto animado mientras analiza el enlace */}
          {isLoading && (
            <div
              aria-label="Cargando vista previa"
              className="rounded-2xl bg-[#09090D] border border-white/[0.08] p-4 sm:p-5 space-y-4 animate-pulse"
            >
              <div className="aspect-video max-h-[220px] w-full rounded-xl bg-white/[0.04]" />
              <div className="space-y-2">
                <div className="h-3.5 w-32 rounded bg-white/[0.06]" />
                <div className="h-5 w-3/4 rounded bg-white/[0.08]" />
              </div>
              <div className="grid grid-cols-1 gap-2">
                <div className="h-11 rounded-lg bg-white/[0.04]" />
                <div className="h-11 rounded-lg bg-white/[0.04]" />
              </div>
            </div>
          )}

          {/* Opciones y vista previa: aparecen justo debajo del campo de enlace */}
          {!isLoading && extractedMedia && (
            <MediaInspector
              media={extractedMedia}
              onTriggerDownload={handleTriggerDownload}
            />
          )}

          {/* 2. Selector visual de plataformas con logos oficiales en SVG */}
          <PlatformSelector
            selectedPlatformId={selectedPlatformId}
            detectedPlatformId={detectedPlatform?.id || null}
            onSelectPlatform={handleSelectPlatform}
            onLoadSampleUrl={handleLoadSampleUrl}
          />
        </section>

        {/* Historial local en localStorage */}
        <RecentDownloads
          items={historyItems}
          onReloadUrl={handleLoadSampleUrl}
          onRemoveItem={handleRemoveHistoryItem}
          onClearAll={handleClearAllHistory}
        />
      </main>

      <footer className="relative border-t border-white/[0.06] py-3.5 sm:py-4 px-3.5 sm:px-6">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-2 text-xs text-zinc-400">
          <div className="flex items-center gap-2">
            <DroovLogo className="h-4 w-auto" />
            <span className="text-zinc-600" aria-hidden="true">·</span>
            <span className="text-xs font-medium text-zinc-300">
              By NillDev
            </span>
          </div>

          <a
            href="https://nilldev.web.app"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-zinc-400 hover:text-cyan-400 transition-colors font-mono"
          >
            <span>nilldev.web.app</span>
            <ExternalLink className="w-3 h-3" aria-hidden="true" />
          </a>
        </div>
      </footer>
    </div>
  );
}
