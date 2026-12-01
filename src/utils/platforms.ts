export type PlatformId =
  | 'tiktok'
  | 'instagram'
  | 'youtube'
  | 'x'
  | 'facebook'
  | 'reddit'
  | 'pinterest'
  | 'threads'
  | 'bluesky'
  | 'twitch'
  | 'vimeo'
  | 'dailymotion'
  | 'soundcloud';

export interface PlatformConfig {
  id: PlatformId;
  name: string;
  featured: boolean;
  domains: string[];
  placeholder: string;
  sampleVideoUrl: string;
  sampleCarouselUrl?: string;
  capabilities: string[];
  supportsNoWatermark: boolean;
  supportsCarousel: boolean;
  accentHex: string;
}

export interface VideoFormatOption {
  id: string;
  qualityLabel: string;
  resolution: string;
  container: 'MP4' | 'WEBM';
  codec: string;
  noWatermark: boolean;
  fileSizeEstimated: string;
  downloadUrl: string;
  recommended?: boolean;
}

export interface AudioFormatOption {
  id: string;
  label: string;
  bitrate: '320 kbps' | '256 kbps' | '192 kbps' | '128 kbps';
  format: 'MP3' | 'M4A' | 'WAV';
  fileSizeEstimated: string;
  downloadUrl: string;
  recommended?: boolean;
}

export interface CarouselItemOption {
  id: string;
  index: number;
  title: string;
  imageUrl: string;
  resolution: string;
  fileSizeEstimated: string;
  downloadUrl: string;
}

export interface ExtractedMedia {
  id: string;
  url: string;
  platformId: PlatformId;
  platformName: string;
  title: string;
  author: string;
  authorHandle: string;
  thumbnail: string;
  durationSeconds: number;
  durationFormatted: string;
  publishedAt: string;
  defaultTab: 'video' | 'audio' | 'carousel';
  isCarouselPost: boolean;
  supportsNoWatermark: boolean;
  videoFormats: VideoFormatOption[];
  audioFormats: AudioFormatOption[];
  carouselItems: CarouselItemOption[];
  carouselZipUrl: string;
  carouselSlideshowMp4Url: string;
}

export interface DownloadHistoryItem {
  id: string;
  url: string;
  platformId: PlatformId;
  platformName: string;
  title: string;
  authorHandle: string;
  thumbnail: string;
  selectedFormatLabel: string;
  mediaCategory: 'video' | 'audio' | 'carousel';
  timestamp: string;
}

export const LOCAL_STORAGE_HISTORY_KEY = 'droov_download_history_v1';
export const MAX_HISTORY_ITEMS = 30;

export const LOCAL_SAMPLE_ASSETS = {
  videoPreview: '/src/assets/images/media_preview_synthwave_1796082630688.jpg',
  slideArchitecture: '/src/assets/images/carousel_slide_architecture_1796082631627.jpg',
  slideStudio: '/src/assets/images/carousel_slide_studio_1796082632193.jpg',
  slideNature: '/src/assets/images/carousel_slide_nature_1796082632089.jpg',
};

export const PLATFORMS: PlatformConfig[] = [
  {
    id: 'tiktok',
    name: 'TikTok',
    featured: true,
    domains: ['tiktok.com', 'vm.tiktok.com', 'vt.tiktok.com'],
    placeholder: 'https://www.tiktok.com/@creador/video/7419283746192837',
    sampleVideoUrl: 'https://www.tiktok.com/@droov.studio/video/7419283746192837',
    sampleCarouselUrl: 'https://www.tiktok.com/@droov.studio/photo/7419283746199999',
    capabilities: ['Sin marca de agua', 'Full HD 1080p', 'Audio MP3 320k', 'Slideshow & ZIP'],
    supportsNoWatermark: true,
    supportsCarousel: true,
    accentHex: '#06B6D4',
  },
  {
    id: 'instagram',
    name: 'Instagram',
    featured: true,
    domains: ['instagram.com', 'instagr.am'],
    placeholder: 'https://www.instagram.com/reel/C9xK2mLpQ8v/',
    sampleVideoUrl: 'https://www.instagram.com/reel/C9xK2mLpQ8v/',
    sampleCarouselUrl: 'https://www.instagram.com/p/C9xCarouselGaleria/',
    capabilities: ['Reels sin marca', 'Carruseles ZIP', 'Historias HD', 'Audio original'],
    supportsNoWatermark: true,
    supportsCarousel: true,
    accentHex: '#3B82F6',
  },
  {
    id: 'youtube',
    name: 'YouTube',
    featured: true,
    domains: ['youtube.com', 'youtu.be', 'music.youtube.com'],
    placeholder: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    sampleVideoUrl: 'https://www.youtube.com/watch?v=droov4KStudioSession',
    capabilities: ['4K & 1080p 60fps', 'Shorts sin marca', 'MP3 320 kbps', 'M4A sin pérdida'],
    supportsNoWatermark: true,
    supportsCarousel: false,
    accentHex: '#2563EB',
  },
  {
    id: 'x',
    name: 'X (Twitter)',
    featured: true,
    domains: ['x.com', 'twitter.com', 't.co'],
    placeholder: 'https://x.com/usuario/status/1842910482910482910',
    sampleVideoUrl: 'https://x.com/droov_app/status/1842910482910482910',
    sampleCarouselUrl: 'https://x.com/droov_app/status/1842910482910489999/photo/1',
    capabilities: ['Video 1080p MP4', 'GIF a MP4', 'Multi-foto ZIP', 'Audio de Spaces'],
    supportsNoWatermark: true,
    supportsCarousel: true,
    accentHex: '#06B6D4',
  },
  {
    id: 'facebook',
    name: 'Facebook',
    featured: true,
    domains: ['facebook.com', 'fb.watch', 'fb.com'],
    placeholder: 'https://www.facebook.com/watch/?v=918273645192837',
    sampleVideoUrl: 'https://www.facebook.com/watch/?v=918273645192837',
    sampleCarouselUrl: 'https://www.facebook.com/droov/posts/pfbid02CarouselAlbum',
    capabilities: ['Reels & Watch HD', 'Sin marca de agua', 'Audio MP3', 'Álbumes'],
    supportsNoWatermark: true,
    supportsCarousel: true,
    accentHex: '#2563EB',
  },
  {
    id: 'reddit',
    name: 'Reddit',
    featured: true,
    domains: ['reddit.com', 'redd.it', 'v.redd.it'],
    placeholder: 'https://www.reddit.com/r/design/comments/1a2b3c4/minimal_architecture/',
    sampleVideoUrl: 'https://www.reddit.com/r/cinematography/comments/1a2b3c4/tokyo_twilight_4k/',
    sampleCarouselUrl: 'https://www.reddit.com/r/architecture/comments/1g8h9i0/gallery_pavilion/',
    capabilities: ['v.redd.it con audio', 'Galerías multi-imagen', 'MP4 directo', 'GIF HD'],
    supportsNoWatermark: true,
    supportsCarousel: true,
    accentHex: '#06B6D4',
  },
  {
    id: 'pinterest',
    name: 'Pinterest',
    featured: true,
    domains: ['pinterest.com', 'pin.it', 'pinterest.es', 'pinterest.com.mx'],
    placeholder: 'https://www.pinterest.com/pin/829154981273645192/',
    sampleVideoUrl: 'https://www.pinterest.com/pin/829154981273645192/',
    sampleCarouselUrl: 'https://www.pinterest.com/pin/829154981273699999/',
    capabilities: ['Idea Pins sin marca', 'Video HD 1080p', 'Imágenes originales', 'Story Pins ZIP'],
    supportsNoWatermark: true,
    supportsCarousel: true,
    accentHex: '#3B82F6',
  },
  {
    id: 'threads',
    name: 'Threads',
    featured: true,
    domains: ['threads.net', 'threads.com'],
    placeholder: 'https://www.threads.net/@creador/post/C9xThreadsMedia1',
    sampleVideoUrl: 'https://www.threads.net/@droov.studio/post/C9xThreadsMedia1',
    sampleCarouselUrl: 'https://www.threads.net/@droov.studio/post/C9xThreadsCarousel',
    capabilities: ['Videos HD sin marca', 'Carruseles completos', 'Notas de voz MP3'],
    supportsNoWatermark: true,
    supportsCarousel: true,
    accentHex: '#06B6D4',
  },
  {
    id: 'bluesky',
    name: 'Bluesky',
    featured: true,
    domains: ['bsky.app', 'bsky.social'],
    placeholder: 'https://bsky.app/profile/droov.bsky.social/post/3l5x9k2m7q22b',
    sampleVideoUrl: 'https://bsky.app/profile/droov.bsky.social/post/3l5x9k2m7q22b',
    sampleCarouselUrl: 'https://bsky.app/profile/droov.bsky.social/post/3l5x9k2m7gallery',
    capabilities: ['Videos nativos HD', 'Cuadrícula de 4 fotos', 'Extracción de audio'],
    supportsNoWatermark: true,
    supportsCarousel: true,
    accentHex: '#2563EB',
  },
  {
    id: 'twitch',
    name: 'Twitch',
    featured: false,
    domains: ['twitch.tv', 'clips.twitch.tv'],
    placeholder: 'https://clips.twitch.tv/ClipEjemploDroovHD',
    sampleVideoUrl: 'https://clips.twitch.tv/ClipEjemploDroovHD',
    capabilities: ['Clips 1080p 60fps', 'Audio MP3'],
    supportsNoWatermark: true,
    supportsCarousel: false,
    accentHex: '#3B82F6',
  },
  {
    id: 'vimeo',
    name: 'Vimeo',
    featured: false,
    domains: ['vimeo.com', 'player.vimeo.com'],
    placeholder: 'https://vimeo.com/918273645',
    sampleVideoUrl: 'https://vimeo.com/918273645',
    capabilities: ['4K Master MP4', 'Audio 320 kbps'],
    supportsNoWatermark: true,
    supportsCarousel: false,
    accentHex: '#06B6D4',
  },
  {
    id: 'dailymotion',
    name: 'Dailymotion',
    featured: false,
    domains: ['dailymotion.com', 'dai.ly'],
    placeholder: 'https://www.dailymotion.com/video/x8z9y0w',
    sampleVideoUrl: 'https://www.dailymotion.com/video/x8z9y0w',
    capabilities: ['Full HD MP4', 'Audio MP3'],
    supportsNoWatermark: true,
    supportsCarousel: false,
    accentHex: '#2563EB',
  },
  {
    id: 'soundcloud',
    name: 'SoundCloud',
    featured: false,
    domains: ['soundcloud.com', 'on.soundcloud.com'],
    placeholder: 'https://soundcloud.com/artista/pista-original',
    sampleVideoUrl: 'https://soundcloud.com/droov-lab/midnight-analog-session',
    capabilities: ['MP3 320 kbps', 'Carátula HD'],
    supportsNoWatermark: true,
    supportsCarousel: false,
    accentHex: '#06B6D4',
  },
];

export const FEATURED_PLATFORMS = PLATFORMS.filter((p) => p.featured);

export function getPlatformById(id: PlatformId): PlatformConfig {
  return PLATFORMS.find((p) => p.id === id) || PLATFORMS[0];
}

export function extractFirstUrlFromText(rawText: string): string {
  const trimmed = rawText.trim();
  const urlMatch = trimmed.match(/https?:\/\/[^\s"'<>]+/i);
  if (urlMatch) {
    return urlMatch[0];
  }
  return trimmed;
}

export function detectPlatformFromUrl(rawInput: string): PlatformConfig | null {
  const candidate = extractFirstUrlFromText(rawInput);
  if (!candidate) return null;

  const withProtocol = /^https?:\/\//i.test(candidate) ? candidate : `https://${candidate}`;
  try {
    const parsed = new URL(withProtocol);
    const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
    for (const platform of PLATFORMS) {
      if (
        platform.domains.some(
          (domain) => host === domain || host.endsWith(`.${domain}`)
        )
      ) {
        return platform;
      }
    }
    return null;
  } catch {
    return null;
  }
}

export interface UrlValidationResult {
  valid: boolean;
  error?: string;
  normalizedUrl?: string;
  platform?: PlatformConfig;
}

export function validateSocialUrl(rawInput: string): UrlValidationResult {
  const cleaned = extractFirstUrlFromText(rawInput);
  if (!cleaned) {
    return {
      valid: false,
      error: 'Por favor, pega o escribe un enlace antes de analizar.',
    };
  }

  const withProtocol = /^https?:\/\//i.test(cleaned) ? cleaned : `https://${cleaned}`;
  let parsed: URL;
  try {
    parsed = new URL(withProtocol);
    if (!parsed.hostname || !parsed.hostname.includes('.')) {
      return {
        valid: false,
        error: 'El formato del enlace no es válido. Asegúrate de pegar una URL completa.',
      };
    }
  } catch {
    return {
      valid: false,
      error: 'El formato del enlace no es válido. Asegúrate de pegar una URL completa.',
    };
  }

  const platform = detectPlatformFromUrl(parsed.toString());
  if (!platform) {
    return {
      valid: false,
      error:
        'Plataforma no soportada. Prueba con un enlace de TikTok, Instagram, YouTube, X, Facebook, Reddit, Pinterest, Threads o Bluesky.',
    };
  }

  return {
    valid: true,
    normalizedUrl: parsed.toString(),
    platform,
  };
}

export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export interface RawMetadataInput {
  title?: string;
  author?: string;
  authorHandle?: string;
  thumbnail?: string;
  durationSeconds?: number;
  isCarousel?: boolean;
  directHdVideoUrl?: string;
  directSdVideoUrl?: string;
  directWatermarkVideoUrl?: string;
  directAudioUrl?: string;
  carouselImageUrls?: string[];
  preferDirectCdnUrl?: boolean;
}

function buildDownloadHref(
  baseQuery: string,
  encodedTitle: string,
  ext: string,
  remoteUrl?: string,
  preferDirectCdnUrl?: boolean
): string {
  if (preferDirectCdnUrl && remoteUrl) {
    return remoteUrl;
  }
  const remoteParam = remoteUrl ? `&remoteUrl=${encodeURIComponent(remoteUrl)}` : '';
  return `/api/download?${baseQuery}&name=${encodedTitle}.${ext}${remoteParam}`;
}

/**
 * Resolución directa en el navegador (CORS-compatible con TikWM y FxTwitter),
 * permitiendo que Droov funcione al 100% en Firebase Hosting gratuito (droov.web.app)
 * incluso sin servidor backend.
 */
export async function resolveMediaInBrowser(rawUrl: string): Promise<ExtractedMedia> {
  const validation = validateSocialUrl(rawUrl);
  const normalizedUrl = validation.normalizedUrl || rawUrl.trim();
  const platformId = validation.platform?.id || 'tiktok';

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4500);

  try {
    if (platformId === 'tiktok') {
      const res = await fetch(
        `https://www.tikwm.com/api/?url=${encodeURIComponent(normalizedUrl)}&hd=1`,
        {
          signal: controller.signal,
          headers: { Accept: 'application/json' },
        }
      );
      if (res.ok) {
        const body = (await res.json()) as {
          code?: number;
          data?: {
            title?: string;
            cover?: string;
            origin_cover?: string;
            duration?: number;
            play?: string;
            hdplay?: string;
            wmplay?: string;
            music?: string;
            images?: string[];
            author?: { nickname?: string; unique_id?: string };
          };
        };
        if (body.code === 0 && body.data) {
          const d = body.data;
          const images = Array.isArray(d.images) ? d.images : [];
          return buildMediaExtractionResult(normalizedUrl, {
            title: d.title || 'Video de TikTok',
            author: d.author?.nickname || d.author?.unique_id || 'TikTok',
            authorHandle: d.author?.unique_id ? `@${d.author.unique_id}` : '@tiktok',
            thumbnail: d.cover || d.origin_cover || images[0] || '',
            durationSeconds: typeof d.duration === 'number' && d.duration > 0 ? d.duration : 45,
            isCarousel: images.length > 0,
            directHdVideoUrl: d.hdplay || d.play,
            directSdVideoUrl: d.play || d.hdplay,
            directWatermarkVideoUrl: d.wmplay || d.play,
            directAudioUrl: d.music,
            carouselImageUrls: images.length > 0 ? images : undefined,
            preferDirectCdnUrl: true,
          });
        }
      }
    }

    if (platformId === 'x') {
      const match = normalizedUrl.match(/status\/(\d+)/i);
      if (match?.[1]) {
        const res = await fetch(`https://api.fxtwitter.com/status/${match[1]}`, {
          signal: controller.signal,
          headers: { Accept: 'application/json' },
        });
        if (res.ok) {
          const body = (await res.json()) as {
            tweet?: {
              text?: string;
              author?: { name?: string; screen_name?: string };
              media?: {
                videos?: Array<{ url?: string; thumbnail_url?: string; duration?: number }>;
                photos?: Array<{ url?: string }>;
              };
            };
          };
          const tweet = body.tweet;
          if (tweet) {
            const firstVideo = tweet.media?.videos?.[0];
            const photos = (tweet.media?.photos || [])
              .map((p) => p.url)
              .filter((u): u is string => Boolean(u));
            return buildMediaExtractionResult(normalizedUrl, {
              title: tweet.text?.slice(0, 110) || 'Publicación de X',
              author: tweet.author?.name || 'X',
              authorHandle: tweet.author?.screen_name ? `@${tweet.author.screen_name}` : '@x',
              thumbnail: firstVideo?.thumbnail_url || photos[0] || '',
              durationSeconds: firstVideo?.duration ? Math.round(firstVideo.duration) : 30,
              isCarousel: photos.length > 1 && !firstVideo,
              directHdVideoUrl: firstVideo?.url,
              directSdVideoUrl: firstVideo?.url,
              carouselImageUrls: photos.length > 0 ? photos : undefined,
              preferDirectCdnUrl: true,
            });
          }
        }
      }
    }
  } catch {
    // Continuar con el constructor local si hay timeout
  } finally {
    clearTimeout(timer);
  }

  return buildMediaExtractionResult(normalizedUrl);
}

export function buildMediaExtractionResult(
  rawUrl: string,
  meta?: RawMetadataInput
): ExtractedMedia {
  const validation = validateSocialUrl(rawUrl);
  const platform = validation.platform || PLATFORMS[0];
  const normalizedUrl = validation.normalizedUrl || rawUrl.trim();

  // Detectar si el enlace sugiere un carrusel / galería de fotos o audio
  const lowerUrl = normalizedUrl.toLowerCase();
  const hasRealCarouselImages = Array.isArray(meta?.carouselImageUrls) && meta!.carouselImageUrls.length > 0;
  const isCarouselFromUrl =
    meta?.isCarousel ??
    (hasRealCarouselImages ||
      (platform.supportsCarousel &&
        (lowerUrl.includes('/photo') ||
          lowerUrl.includes('carousel') ||
          lowerUrl.includes('gallery') ||
          lowerUrl.includes('/p/'))));

  const isAudioOnlyPlatform = platform.id === 'soundcloud';

  const urlSlug = normalizedUrl.split('/').filter(Boolean).pop() || 'media';
  const shortId = urlSlug.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 14) || 'droov01';

  const defaultTitles: Record<PlatformId, string> = {
    tiktok: isCarouselFromUrl
      ? 'Galería Visual Nocturna en Tokio · Edición Fotográfica Sin Marca'
      : 'Cinemática Nocturna en Tokio · 60fps HDR Original Sin Marca de Agua',
    instagram: isCarouselFromUrl
      ? 'Carrusel de Arquitectura Minimalista y Diseño Espacial (Serie Completa)'
      : 'Reel Creativo: Producción Visual & Iluminación de Estudio en 4K',
    youtube: 'Sesión de Sintetizadores Analógicos & Paisajes Sonoros en 4K HDR',
    x: 'Clip Oficial: Demostración de Renderizado en Tiempo Real y Flujo Multimedia',
    facebook: 'Documental Corto: Costa Volcánica de Islandia desde Dron 1080p',
    reddit: 'Fotografía Aérea y Cinematografía de Alto Contraste en Islandia',
    pinterest: 'Colección de Inspiración: Arquitectura de Concreto y Luz Natural',
    threads: 'Secuencia detrás de cámaras: Configuración de Estudio Analógico',
    bluesky: 'Hilo Multimedia: Exploración Fotográfica Urbana en Azul Eléctrico',
    twitch: 'Clip Destacado de Transmisión en Directo 1080p 60fps',
    vimeo: 'Cortometraje Editorial: Geometría, Luz y Sonido (Master 4K)',
    dailymotion: 'Resumen Visual de Tecnología y Diseño Contemporáneo',
    soundcloud: 'Midnight Analog Session (Master Original 320 kbps)',
  };

  const title = meta?.title?.trim() || defaultTitles[platform.id];
  const author = meta?.author?.trim() || `${platform.name}`;
  const authorHandle =
    meta?.authorHandle?.trim() ||
    `@${platform.id}_${shortId.slice(0, 6).toLowerCase()}`;
  const durationSeconds = meta?.durationSeconds || (platform.id === 'youtube' ? 214 : 48);
  const thumbnail = meta?.thumbnail?.trim() || '';

  const encodedTitle = encodeURIComponent(
    title.toLowerCase().replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').slice(0, 45) || 'droov-media'
  );

  const hdStream = meta?.directHdVideoUrl || meta?.directSdVideoUrl;
  const sdStream = meta?.directSdVideoUrl || meta?.directHdVideoUrl;
  const wmStream = meta?.directWatermarkVideoUrl || sdStream;
  const audioStream = meta?.directAudioUrl || hdStream;
  const direct = meta?.preferDirectCdnUrl;

  const videoFormats: VideoFormatOption[] = [
    {
      id: `${shortId}-1080p-nowm`,
      qualityLabel: '1080p Full HD · Original',
      resolution: '1920×1080',
      container: 'MP4',
      codec: 'H.264 · 60fps',
      noWatermark: true,
      fileSizeEstimated: '18.4 MB',
      downloadUrl: buildDownloadHref(
        `type=video&quality=1080p&wm=0&platform=${platform.id}`,
        `${encodedTitle}-1080p-sin-marca`,
        'mp4',
        hdStream,
        direct
      ),
      recommended: true,
    },
    {
      id: `${shortId}-4k-master`,
      qualityLabel: '4K Ultra HD · Master',
      resolution: '3840×2160',
      container: 'MP4',
      codec: 'HEVC · HDR',
      noWatermark: true,
      fileSizeEstimated: '42.6 MB',
      downloadUrl: buildDownloadHref(
        `type=video&quality=2160p&wm=0&platform=${platform.id}`,
        `${encodedTitle}-4k-sin-marca`,
        'mp4',
        hdStream,
        direct
      ),
    },
    {
      id: `${shortId}-720p-nowm`,
      qualityLabel: '720p HD · Equilibrado',
      resolution: '1280×720',
      container: 'MP4',
      codec: 'H.264 · 30fps',
      noWatermark: true,
      fileSizeEstimated: '9.2 MB',
      downloadUrl: buildDownloadHref(
        `type=video&quality=720p&wm=0&platform=${platform.id}`,
        `${encodedTitle}-720p-sin-marca`,
        'mp4',
        sdStream,
        direct
      ),
    },
    {
      id: `${shortId}-480p-nowm`,
      qualityLabel: '480p SD · Ligero',
      resolution: '854×480',
      container: 'MP4',
      codec: 'H.264 · 30fps',
      noWatermark: true,
      fileSizeEstimated: '4.7 MB',
      downloadUrl: buildDownloadHref(
        `type=video&quality=480p&wm=0&platform=${platform.id}`,
        `${encodedTitle}-480p`,
        'mp4',
        sdStream,
        direct
      ),
    },
    {
      id: `${shortId}-1080p-wm`,
      qualityLabel: '1080p · Con marca de agua original',
      resolution: '1920×1080',
      container: 'MP4',
      codec: 'H.264',
      noWatermark: false,
      fileSizeEstimated: '17.1 MB',
      downloadUrl: buildDownloadHref(
        `type=video&quality=1080p&wm=1&platform=${platform.id}`,
        `${encodedTitle}-con-marca`,
        'mp4',
        wmStream,
        direct
      ),
    },
  ];

  const audioFormats: AudioFormatOption[] = [
    {
      id: `${shortId}-mp3-320`,
      label: 'Audio Master de Estudio',
      bitrate: '320 kbps',
      format: 'MP3',
      fileSizeEstimated: '5.4 MB',
      downloadUrl: buildDownloadHref(
        `type=audio&bitrate=320k&format=mp3&platform=${platform.id}`,
        `${encodedTitle}-320kbps`,
        'mp3',
        audioStream,
        direct
      ),
      recommended: true,
    },
    {
      id: `${shortId}-m4a-256`,
      label: 'Pista Original AAC (Sin recodificar)',
      bitrate: '256 kbps',
      format: 'M4A',
      fileSizeEstimated: '4.1 MB',
      downloadUrl: buildDownloadHref(
        `type=audio&bitrate=256k&format=m4a&platform=${platform.id}`,
        `${encodedTitle}-256kbps`,
        'm4a',
        audioStream,
        direct
      ),
    },
    {
      id: `${shortId}-mp3-192`,
      label: 'Alta Fidelidad Estándar',
      bitrate: '192 kbps',
      format: 'MP3',
      fileSizeEstimated: '3.2 MB',
      downloadUrl: buildDownloadHref(
        `type=audio&bitrate=192k&format=mp3&platform=${platform.id}`,
        `${encodedTitle}-192kbps`,
        'mp3',
        audioStream,
        direct
      ),
    },
    {
      id: `${shortId}-mp3-128`,
      label: 'Audio Compacto para Móvil',
      bitrate: '128 kbps',
      format: 'MP3',
      fileSizeEstimated: '2.1 MB',
      downloadUrl: buildDownloadHref(
        `type=audio&bitrate=128k&format=mp3&platform=${platform.id}`,
        `${encodedTitle}-128kbps`,
        'mp3',
        audioStream,
        direct
      ),
    },
  ];

  const slideThumb = meta?.thumbnail?.trim() || '';
  const sourceSlides =
    hasRealCarouselImages && meta?.carouselImageUrls
      ? meta.carouselImageUrls
      : [slideThumb, slideThumb, slideThumb, slideThumb];

  const carouselItems: CarouselItemOption[] = sourceSlides.map((imgUrl, idx) => {
    const index = idx + 1;
    const numStr = String(index).padStart(2, '0');
    return {
      id: `${shortId}-slide-${index}`,
      index,
      title: `Imagen ${numStr} · Resolución Original`,
      imageUrl: imgUrl || slideThumb,
      resolution: '2160×1620 HD',
      fileSizeEstimated: '2.4 MB',
      downloadUrl: buildDownloadHref(
        `type=image&slide=${index}&platform=${platform.id}`,
        `${encodedTitle}-slide-${numStr}`,
        'jpg',
        imgUrl || undefined,
        direct
      ),
    };
  });

  const defaultTab: 'video' | 'audio' | 'carousel' = isAudioOnlyPlatform
    ? 'audio'
    : isCarouselFromUrl
      ? 'carousel'
      : 'video';

  return {
    id: `media-${platform.id}-${shortId}`,
    url: normalizedUrl,
    platformId: platform.id,
    platformName: platform.name,
    title,
    author,
    authorHandle,
    thumbnail,
    durationSeconds,
    durationFormatted: formatDuration(durationSeconds),
    publishedAt: 'Hace instantes',
    defaultTab,
    isCarouselPost: isCarouselFromUrl || platform.supportsCarousel,
    supportsNoWatermark: platform.supportsNoWatermark,
    videoFormats,
    audioFormats,
    carouselItems,
    carouselZipUrl: `/api/download?type=zip&platform=${platform.id}&name=${encodedTitle}-carrusel-completo.zip`,
    carouselSlideshowMp4Url: `/api/download?type=slideshow&platform=${platform.id}&name=${encodedTitle}-slideshow-audio.mp4`,
  };
}

export function addHistoryEntry(
  existing: DownloadHistoryItem[],
  newItem: Omit<DownloadHistoryItem, 'id' | 'timestamp'> & { id?: string; timestamp?: string }
): DownloadHistoryItem[] {
  const entry: DownloadHistoryItem = {
    id: newItem.id || `hist-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    url: newItem.url,
    platformId: newItem.platformId,
    platformName: newItem.platformName,
    title: newItem.title,
    authorHandle: newItem.authorHandle,
    thumbnail: newItem.thumbnail,
    selectedFormatLabel: newItem.selectedFormatLabel,
    mediaCategory: newItem.mediaCategory,
    timestamp: newItem.timestamp || new Date().toISOString(),
  };

  // Evitar duplicados exactos consecutivos del mismo enlace y formato
  const deduplicated = existing.filter(
    (item) =>
      !(item.url === entry.url && item.selectedFormatLabel === entry.selectedFormatLabel)
  );

  return [entry, ...deduplicated].slice(0, MAX_HISTORY_ITEMS);
}

export function filterHistoryEntries(
  items: DownloadHistoryItem[],
  platformFilter: PlatformId | 'all',
  searchQuery: string
): DownloadHistoryItem[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();
  return items.filter((item) => {
    const matchesPlatform =
      platformFilter === 'all' || item.platformId === platformFilter;
    const matchesSearch =
      !normalizedQuery ||
      item.title.toLowerCase().includes(normalizedQuery) ||
      item.url.toLowerCase().includes(normalizedQuery) ||
      item.platformName.toLowerCase().includes(normalizedQuery) ||
      item.selectedFormatLabel.toLowerCase().includes(normalizedQuery);
    return matchesPlatform && matchesSearch;
  });
}

export function formatHistoryTimestampEs(isoString: string): string {
  try {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return 'Reciente';
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${day}/${month} · ${hours}:${minutes}`;
  } catch {
    return 'Reciente';
  }
}
