import express from 'express';
import fs from 'fs';
import os from 'os';
import path from 'path';
import zlib from 'zlib';
import { execFile } from 'child_process';
import { promisify } from 'util';
import { Readable } from 'stream';
import { fileURLToPath } from 'url';
import {
  validateSocialUrl,
  buildMediaExtractionResult,
  extractYouTubeVideoId,
  RawMetadataInput,
} from './src/utils/platforms';

const execFileAsync = promisify(execFile);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const YTDLP_BIN = process.env.YTDLP_PATH || 'yt-dlp';
let ytdlpAvailableCache: boolean | null = null;
let lastYtdlpError: string | null = null;
let lastInnertubeStatus: string | null = null;

function parseCookiesContent(): { valid: boolean; lineCount: number; content: string } {
  const raw = process.env.YTDLP_COOKIES_B64?.trim();
  if (!raw) return { valid: false, lineCount: 0, content: '' };
  try {
    const content =
      raw.includes('.youtube.com\t') || raw.includes('# Netscape HTTP Cookie File')
        ? raw
        : Buffer.from(raw, 'base64').toString('utf8');
    const ytLines = content
      .split(/\r?\n/)
      .filter((line) => line.trim() && !line.startsWith('#') && line.includes('\t'));
    return {
      valid: ytLines.length > 0,
      lineCount: ytLines.length,
      content,
    };
  } catch {
    return { valid: false, lineCount: 0, content: '' };
  }
}

function getYtdlpCookiesArgs(): string[] {
  const parsed = parseCookiesContent();
  if (!parsed.valid) return [];
  const cookiePath = path.join(os.tmpdir(), 'droov-yt-cookies.txt');
  try {
    fs.writeFileSync(cookiePath, parsed.content, 'utf8');
    return ['--cookies', cookiePath];
  } catch {
    return [];
  }
}

async function isYtdlpAvailable(): Promise<boolean> {
  if (ytdlpAvailableCache === true) return true;
  try {
    await execFileAsync(YTDLP_BIN, ['--version'], { timeout: 15000 });
    ytdlpAvailableCache = true;
    lastYtdlpError = null;
    return true;
  } catch (err) {
    lastYtdlpError = err instanceof Error ? err.message : String(err);
    return false;
  }
}

function createSolidPngBuffer(width: number, height: number, r: number, g: number, b: number): Buffer {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  function crc32(buf: Buffer): number {
    let c = 0xffffffff;
    for (let n = 0; n < buf.length; n++) {
      c ^= buf[n];
      for (let k = 0; k < 8; k++) {
        c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      }
    }
    return (c ^ 0xffffffff) >>> 0;
  }

  function makeChunk(type: string, data: Buffer): Buffer {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length, 0);
    const typeBuf = Buffer.from(type, 'ascii');
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
    return Buffer.concat([len, typeBuf, data, crc]);
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;

  const rowSize = width * 3 + 1;
  const rawData = Buffer.alloc(rowSize * height);
  for (let y = 0; y < height; y++) {
    const rowStart = y * rowSize;
    rawData[rowStart] = 0;
    for (let x = 0; x < width; x++) {
      const px = rowStart + 1 + x * 3;
      rawData[px] = r;
      rawData[px + 1] = g;
      rawData[px + 2] = b;
    }
  }

  const idat = zlib.deflateSync(rawData);
  return Buffer.concat([
    signature,
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', idat),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);
}

function ensurePwaPngIconsExist() {
  const publicDir = path.resolve(__dirname, 'public');
  if (!fs.existsSync(publicDir)) {
    fs.mkdirSync(publicDir, { recursive: true });
  }
  const iconsToEnsure = [
    { name: 'apple-touch-icon.png', size: 180 },
    { name: 'pwa-192x192.png', size: 192 },
    { name: 'pwa-512x512.png', size: 512 },
  ];

  for (const icon of iconsToEnsure) {
    const filePath = path.join(publicDir, icon.name);
    if (!fs.existsSync(filePath)) {
      const buf = createSolidPngBuffer(icon.size, icon.size, 0, 0, 0);
      fs.writeFileSync(filePath, buf);
    }
  }
}

function buildYtdlpEndpointHref(
  sourceUrl: string,
  kind: 'video' | 'audio',
  quality: string,
  titleSlug: string
): string {
  const ext = kind === 'audio' ? 'mp3' : 'mp4';
  return `/api/ytdlp?url=${encodeURIComponent(sourceUrl)}&kind=${kind}&quality=${encodeURIComponent(
    quality
  )}&name=${encodeURIComponent(`${titleSlug}.${ext}`)}`;
}

async function tryYtdlpMetadata(url: string): Promise<RawMetadataInput | null> {
  if (!(await isYtdlpAvailable())) return null;

  const cookiesArgs = getYtdlpCookiesArgs();
  const extractorClients =
    cookiesArgs.length > 0 ? 'youtube:player_client=tv,mweb,web' : 'youtube:player_client=android_vr,ios';

  try {
    const { stdout } = await execFileAsync(
      YTDLP_BIN,
      [
        '--dump-single-json',
        '--no-warnings',
        '--no-playlist',
        '--no-cache-dir',
        '--socket-timeout',
        '10',
        '--skip-download',
        '--extractor-args',
        extractorClients,
        ...cookiesArgs,
        url,
      ],
      { timeout: cookiesArgs.length > 0 ? 22000 : 14000, maxBuffer: 4 * 1024 * 1024 }
    );
    const info = JSON.parse(stdout) as {
      title?: string;
      uploader?: string;
      channel?: string;
      uploader_id?: string;
      thumbnail?: string;
      duration?: number;
      url?: string;
    };

    const title = info.title?.trim() || 'Video';
    const slug =
      title
        .toLowerCase()
        .replace(/[^a-z0-9]+/gi, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 45) || 'droov-media';

    return {
      title,
      author: info.uploader || info.channel,
      authorHandle: info.uploader_id
        ? info.uploader_id.startsWith('@')
          ? info.uploader_id
          : `@${info.uploader_id}`
        : undefined,
      thumbnail: info.thumbnail,
      durationSeconds: typeof info.duration === 'number' && info.duration > 0 ? Math.round(info.duration) : undefined,
      directHdVideoUrl: buildYtdlpEndpointHref(url, 'video', '1080', slug),
      directSdVideoUrl: buildYtdlpEndpointHref(url, 'video', '720', slug),
      directWatermarkVideoUrl: buildYtdlpEndpointHref(url, 'video', '720', slug),
      directAudioUrl: buildYtdlpEndpointHref(url, 'audio', '320', slug),
      preferDirectCdnUrl: true,
    };
  } catch (err) {
    lastYtdlpError = err instanceof Error ? err.message : String(err);
    return null;
  }
}

async function tryYouTubeInnertube(videoId: string): Promise<RawMetadataInput | null> {
  const clients = [
    {
      context: {
        client: {
          clientName: 'ANDROID_VR',
          clientVersion: '1.62.27',
          androidSdkVersion: 32,
          deviceMake: 'Oculus',
          deviceModel: 'Quest 3',
          osName: 'Android',
          osVersion: '12',
          hl: 'es',
          gl: 'US',
        },
      },
      userAgent: 'com.google.android.apps.youtube.vr.oculus/1.62.27 (Linux; U; Android 12; GB) gzip',
    },
    {
      context: {
        client: {
          clientName: 'IOS',
          clientVersion: '20.10.4',
          deviceMake: 'Apple',
          deviceModel: 'iPhone16,2',
          osName: 'iPhone',
          osVersion: '18.3.2.22D82',
          hl: 'es',
          gl: 'US',
        },
      },
      userAgent: 'com.google.ios.youtube/20.10.4 (iPhone16,2; U; CPU iOS 18_3_2 like Mac OS X;)',
    },
  ];

  for (const client of clients) {
    try {
      const res = await fetch('https://www.youtube.com/youtubei/v1/player?prettyPrint=false', {
        method: 'POST',
        signal: AbortSignal.timeout(5000),
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': client.userAgent,
        },
        body: JSON.stringify({
          videoId,
          context: client.context,
          contentCheckOk: true,
          racyCheckOk: true,
        }),
      });
      if (!res.ok) {
        lastInnertubeStatus = `HTTP ${res.status}`;
        continue;
      }
      const data = (await res.json()) as {
        playabilityStatus?: { status?: string; reason?: string };
        videoDetails?: {
          title?: string;
          author?: string;
          lengthSeconds?: string;
          thumbnail?: { thumbnails?: Array<{ url?: string }> };
        };
        streamingData?: {
          formats?: Array<{ url?: string; mimeType?: string; height?: number }>;
          adaptiveFormats?: Array<{ url?: string; mimeType?: string; bitrate?: number }>;
        };
      };

      if (data.playabilityStatus?.status !== 'OK' || !data.streamingData) {
        lastInnertubeStatus = `${data.playabilityStatus?.status || 'NO_STREAM'}: ${data.playabilityStatus?.reason || ''}`.trim();
        continue;
      }
      lastInnertubeStatus = 'OK';
      const progressiveMp4 = (data.streamingData.formats || [])
        .filter((f) => f.url && (!f.mimeType || f.mimeType.includes('video/mp4')))
        .sort((a, b) => (b.height || 0) - (a.height || 0));
      const adaptiveAudio = (data.streamingData.adaptiveFormats || [])
        .filter((f) => f.url && f.mimeType?.includes('audio/'))
        .sort((a, b) => (b.bitrate || 0) - (a.bitrate || 0));

      const bestVideo = progressiveMp4[0]?.url;
      const bestAudio = adaptiveAudio[0]?.url || bestVideo;
      if (!bestVideo && !bestAudio) continue;

      const thumbs = data.videoDetails?.thumbnail?.thumbnails || [];
      const bestThumb = thumbs[thumbs.length - 1]?.url || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
      const durationSec = Number(data.videoDetails?.lengthSeconds || 0) || undefined;

      return {
        title: data.videoDetails?.title,
        author: data.videoDetails?.author,
        authorHandle: data.videoDetails?.author
          ? `@${data.videoDetails.author.replace(/\s+/g, '').toLowerCase()}`
          : undefined,
        thumbnail: bestThumb,
        durationSeconds: durationSec,
        embedUrl: `https://www.youtube.com/embed/${videoId}`,
        directHdVideoUrl: bestVideo,
        directSdVideoUrl: progressiveMp4[progressiveMp4.length - 1]?.url || bestVideo,
        directAudioUrl: bestAudio,
      };
    } catch {
      continue;
    }
  }
  return null;
}

/**
 * Extractores reales en servidor:
 * 1. TikTok -> TikWM API (sin marca de agua, audio MP3 y carruseles)
 * 2. X / Twitter -> FxTwitter API (MP4 y fotos)
 * 3. Reddit -> JSON API nativa
 * 4. Cobalt API opcional (COBALT_API_URL)
 * 5. yt-dlp (YouTube, Instagram, Facebook, Pinterest, Threads, SoundCloud, etc.)
 * 6. oEmbed + OpenGraph fallback (y embed para vista previa en YouTube/Vimeo)
 */
async function resolveRealPlatformMedia(
  url: string,
  platformId: string
): Promise<RawMetadataInput> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);

  try {
    // 1. TikTok vía TikWM
    if (platformId === 'tiktok') {
      const tikwmRes = await fetch(
        `https://www.tikwm.com/api/?url=${encodeURIComponent(url)}&hd=1`,
        {
          signal: controller.signal,
          headers: { Accept: 'application/json', 'User-Agent': 'Droov/1.0' },
        }
      );
      if (tikwmRes.ok) {
        const body = (await tikwmRes.json()) as {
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
            size?: number;
            hd_size?: number;
            wm_size?: number;
            images?: string[];
            author?: { nickname?: string; unique_id?: string };
          };
        };
        if (body.code === 0 && body.data) {
          const d = body.data;
          const images = Array.isArray(d.images) ? d.images : [];
          return {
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
            hdVideoSizeBytes: d.hd_size,
            sdVideoSizeBytes: d.size,
            wmVideoSizeBytes: d.wm_size,
            carouselImageUrls: images.length > 0 ? images : undefined,
          };
        }
      }
    }

    // 2. X / Twitter vía FxTwitter
    if (platformId === 'x') {
      const match = url.match(/status\/(\d+)/i);
      if (match?.[1]) {
        const fxRes = await fetch(`https://api.fxtwitter.com/status/${match[1]}`, {
          signal: controller.signal,
          headers: { Accept: 'application/json', 'User-Agent': 'Droov/1.0' },
        });
        if (fxRes.ok) {
          const body = (await fxRes.json()) as {
            tweet?: {
              text?: string;
              author?: { name?: string; screen_name?: string };
              media?: {
                videos?: Array<{
                  url?: string;
                  thumbnail_url?: string;
                  duration?: number;
                }>;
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
            return {
              title: tweet.text?.slice(0, 110) || 'Publicación de X',
              author: tweet.author?.name || 'X',
              authorHandle: tweet.author?.screen_name ? `@${tweet.author.screen_name}` : '@x',
              thumbnail: firstVideo?.thumbnail_url || photos[0] || '',
              durationSeconds: firstVideo?.duration ? Math.round(firstVideo.duration) : 30,
              isCarousel: photos.length > 1 && !firstVideo,
              directHdVideoUrl: firstVideo?.url,
              directSdVideoUrl: firstVideo?.url,
              carouselImageUrls: photos.length > 0 ? photos : undefined,
            };
          }
        }
      }
    }

    // 3. Reddit JSON
    if (platformId === 'reddit') {
      const cleanRedditUrl = url.split('?')[0].replace(/\/$/, '');
      const redditRes = await fetch(`${cleanRedditUrl}.json`, {
        signal: controller.signal,
        headers: { 'User-Agent': 'DroovMediaExtractor/1.0' },
      });
      if (redditRes.ok) {
        const json = (await redditRes.json()) as Array<{
          data?: {
            children?: Array<{
              data?: {
                title?: string;
                author?: string;
                thumbnail?: string;
                secure_media?: {
                  reddit_video?: { fallback_url?: string; duration?: number };
                };
              };
            }>;
          };
        }>;
        const post = json?.[0]?.data?.children?.[0]?.data;
        if (post) {
          const rVideo = post.secure_media?.reddit_video;
          const thumb =
            post.thumbnail && post.thumbnail.startsWith('http') ? post.thumbnail : '';
          if (rVideo?.fallback_url) {
            return {
              title: post.title,
              author: post.author,
              authorHandle: post.author ? `u/${post.author}` : undefined,
              thumbnail: thumb,
              durationSeconds: rVideo?.duration || 35,
              directHdVideoUrl: rVideo.fallback_url,
              directSdVideoUrl: rVideo.fallback_url,
            };
          }
        }
      }
    }

    // 4. Cobalt API opcional (COBALT_API_URL)
    if (process.env.COBALT_API_URL) {
      const cobaltRes = await fetch(process.env.COBALT_API_URL, {
        method: 'POST',
        signal: controller.signal,
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          ...(process.env.COBALT_API_KEY
            ? { Authorization: `Api-Key ${process.env.COBALT_API_KEY}` }
            : {}),
        },
        body: JSON.stringify({ url, videoQuality: '1080' }),
      });
      if (cobaltRes.ok) {
        const cData = (await cobaltRes.json()) as {
          status?: string;
          url?: string;
          audio?: string;
          picker?: Array<{ url?: string; thumb?: string }>;
        };
        if (cData.url || cData.picker) {
          const pickerUrls = (cData.picker || [])
            .map((p) => p.url)
            .filter((u): u is string => Boolean(u));
          return {
            directHdVideoUrl: cData.url || pickerUrls[0],
            directSdVideoUrl: cData.url || pickerUrls[0],
            directAudioUrl: cData.audio || cData.url,
            isCarousel: pickerUrls.length > 1,
            carouselImageUrls: pickerUrls.length > 0 ? pickerUrls : undefined,
          };
        }
      }
    }

    // 5. YouTube: Innertube rápido (<2.5s), oEmbed (<0.5s) y enlace directo a /api/ytdlp si hay cookies configuradas
    const ytId = platformId === 'youtube' ? extractYouTubeVideoId(url) : null;
    const ytEmbed = ytId ? `https://www.youtube.com/embed/${ytId}` : undefined;

    if (ytId) {
      const [innertubeMeta, oembedMeta] = await Promise.all([
        tryYouTubeInnertube(ytId),
        fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json`, {
          signal: AbortSignal.timeout(5000),
          headers: { 'User-Agent': 'DroovMediaExtractor/1.0' },
        })
          .then(async (r) => (r.ok ? ((await r.json()) as Record<string, unknown>) : null))
          .catch(() => null),
      ]);

      if (innertubeMeta) {
        return innertubeMeta;
      }

      const oembedTitle =
        typeof oembedMeta?.title === 'string' && oembedMeta.title.trim()
          ? oembedMeta.title.trim()
          : undefined;
      const oembedAuthor =
        typeof oembedMeta?.author_name === 'string' && oembedMeta.author_name.trim()
          ? oembedMeta.author_name.trim()
          : undefined;
      const oembedThumb =
        typeof oembedMeta?.thumbnail_url === 'string' && oembedMeta.thumbnail_url.trim()
          ? oembedMeta.thumbnail_url.trim()
          : `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`;

      if (process.env.YTDLP_COOKIES_B64?.trim() && (await isYtdlpAvailable())) {
        const titleForSlug = oembedTitle || `youtube-${ytId}`;
        const slug =
          titleForSlug
            .toLowerCase()
            .replace(/[^a-z0-9]+/gi, '-')
            .replace(/^-|-$/g, '')
            .slice(0, 45) || 'droov-youtube';

        return {
          title: oembedTitle,
          author: oembedAuthor,
          authorHandle: oembedAuthor
            ? `@${oembedAuthor.replace(/\s+/g, '_').toLowerCase()}`
            : undefined,
          thumbnail: oembedThumb,
          embedUrl: ytEmbed,
          directHdVideoUrl: buildYtdlpEndpointHref(url, 'video', '1080', slug),
          directSdVideoUrl: buildYtdlpEndpointHref(url, 'video', '720', slug),
          directWatermarkVideoUrl: buildYtdlpEndpointHref(url, 'video', '720', slug),
          directAudioUrl: buildYtdlpEndpointHref(url, 'audio', '320', slug),
          preferDirectCdnUrl: true,
        };
      }

      return {
        title: oembedTitle,
        author: oembedAuthor,
        authorHandle: oembedAuthor
          ? `@${oembedAuthor.replace(/\s+/g, '_').toLowerCase()}`
          : undefined,
        thumbnail: oembedThumb,
        embedUrl: ytEmbed,
        isStaticBrowserMode: true,
        preferDirectCdnUrl: true,
        extractionNotice:
          'Vista previa cargada. YouTube está bloqueando la IP del servidor en la nube; configura COBALT_API_URL o YTDLP_COOKIES_B64 en Render para habilitar la descarga directa.',
      };
    } else {
      const ytdlpMeta = await tryYtdlpMetadata(url);
      if (ytdlpMeta) {
        return ytdlpMeta;
      }
    }

    // 6. oEmbed + OpenGraph fallback (usando timeout independiente para no ser abortado)
    const oembedEndpoints: Record<string, string> = {
      youtube: `https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json`,
      tiktok: `https://www.tiktok.com/oembed?url=${encodeURIComponent(url)}`,
      vimeo: `https://vimeo.com/api/oembed.json?url=${encodeURIComponent(url)}`,
      reddit: `https://www.reddit.com/oembed?url=${encodeURIComponent(url)}`,
    };

    const targetEndpoint = oembedEndpoints[platformId];
    if (targetEndpoint) {
      const res = await fetch(targetEndpoint, {
        signal: AbortSignal.timeout(6000),
        headers: { 'User-Agent': 'DroovMediaExtractor/1.0' },
      });
      if (res.ok) {
        const data = (await res.json()) as Record<string, unknown>;
        return {
          title: typeof data.title === 'string' && data.title.trim() ? data.title : undefined,
          author:
            typeof data.author_name === 'string' && data.author_name.trim()
              ? data.author_name
              : undefined,
          authorHandle:
            typeof data.author_name === 'string' && data.author_name.trim()
              ? `@${data.author_name.replace(/\s+/g, '_').toLowerCase()}`
              : undefined,
          thumbnail:
            typeof data.thumbnail_url === 'string' && data.thumbnail_url.trim()
              ? data.thumbnail_url
              : ytId
                ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`
                : undefined,
          embedUrl: ytEmbed,
          isStaticBrowserMode: true,
          preferDirectCdnUrl: true,
          extractionNotice:
            ytId
              ? 'Vista previa cargada. YouTube está bloqueando la IP del servidor en la nube; configura COBALT_API_URL o YTDLP_COOKIES_B64 en Render para habilitar la descarga directa.'
              : 'Vista previa cargada. No se encontró un flujo descargable directo para este enlace.',
        };
      }
    }

    const pageRes = await fetch(url, {
      signal: AbortSignal.timeout(6000),
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; DroovBot/1.0)' },
    });
    if (pageRes.ok) {
      const html = await pageRes.text();
      const ogTitle =
        html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i)?.[1] ||
        html.match(/<title>([^<]+)<\/title>/i)?.[1];
      const ogImage =
        html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i)?.[1] ||
        html.match(/<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["']/i)?.[1];
      const ogVideo =
        html.match(/<meta[^>]+property=["']og:video:secure_url["'][^>]+content=["']([^"']+)["']/i)?.[1] ||
        html.match(/<meta[^>]+property=["']og:video["'][^>]+content=["']([^"']+)["']/i)?.[1];
      return {
        title: ogTitle?.trim(),
        thumbnail: ogImage?.trim(),
        embedUrl: ytEmbed,
        directHdVideoUrl: ogVideo?.trim(),
        directSdVideoUrl: ogVideo?.trim(),
        isStaticBrowserMode: !ogVideo?.trim(),
        preferDirectCdnUrl: true,
      };
    }

    return {
      embedUrl: ytEmbed,
      thumbnail: ytId ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg` : undefined,
      isStaticBrowserMode: true,
      preferDirectCdnUrl: true,
    };
  } catch {
    return { isStaticBrowserMode: true, preferDirectCdnUrl: true };
  } finally {
    clearTimeout(timeout);
  }
}

async function startServer() {
  ensurePwaPngIconsExist();

  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json());

  // CORS abierto para permitir consumo desde Firebase Hosting (droovx.web.app)
  app.use('/api', (req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Access-Control-Expose-Headers', 'Content-Disposition, Content-Length, Content-Type');
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  app.get('/api/health', async (_req, res) => {
    const ytdlp = await isYtdlpAvailable();
    const cookies = parseCookiesContent();
    let ytdlpVersion: string | null = null;
    let denoVersion: string | null = null;
    try {
      ytdlpVersion = (await execFileAsync(YTDLP_BIN, ['--version'], { timeout: 5000 })).stdout.trim();
    } catch {
      ytdlpVersion = null;
    }
    try {
      denoVersion = (await execFileAsync('deno', ['--version'], { timeout: 5000 })).stdout.split('\n')[0]?.trim() || null;
    } catch {
      denoVersion = null;
    }
    res.json({
      status: 'ok',
      ytdlpAvailable: ytdlp,
      ytdlpVersion,
      denoVersion,
      hasCookies: Boolean(process.env.YTDLP_COOKIES_B64?.trim()),
      cookiesValid: cookies.valid,
      cookieLines: cookies.lineCount,
      ytdlpError: lastYtdlpError,
      innertubeStatus: lastInnertubeStatus,
    });
  });

  // Endpoint de análisis y extracción de medios
  app.post('/api/extract', async (req, res) => {
    const rawUrl = typeof req.body?.url === 'string' ? req.body.url : '';
    const validation = validateSocialUrl(rawUrl);

    if (!validation.valid || !validation.normalizedUrl || !validation.platform) {
      res.status(400).json({
        error:
          validation.error ||
          'El enlace proporcionado no es válido o pertenece a una plataforma no soportada.',
      });
      return;
    }

    const liveMeta = await resolveRealPlatformMedia(
      validation.normalizedUrl,
      validation.platform.id
    );
    const extracted = buildMediaExtractionResult(validation.normalizedUrl, liveMeta);
    res.json(extracted);
  });

  // Endpoint de descarga directa vía yt-dlp + ffmpeg (YouTube, Instagram, Facebook, etc.)
  app.get('/api/ytdlp', async (req, res) => {
    const rawUrl = typeof req.query.url === 'string' ? req.query.url : '';
    const kind = req.query.kind === 'audio' ? 'audio' : 'video';
    const qualityParam = typeof req.query.quality === 'string' ? req.query.quality : '1080';
    const maxHeight = /^\d{3,4}$/.test(qualityParam) ? Number(qualityParam) : 1080;
    const rawName = typeof req.query.name === 'string' ? req.query.name : `droov.${kind === 'audio' ? 'mp3' : 'mp4'}`;
    const safeName = rawName.replace(/[^a-zA-Z0-9._-]/g, '-');

    const validation = validateSocialUrl(rawUrl);
    if (!validation.valid || !validation.normalizedUrl) {
      res.status(400).json({ error: 'Enlace inválido o no soportado.' });
      return;
    }

    if (!(await isYtdlpAvailable())) {
      res.status(503).json({ error: 'yt-dlp no está disponible en este servidor.' });
      return;
    }

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'droov-'));
    const outTemplate = path.join(tmpDir, 'media.%(ext)s');
    const cleanup = () => {
      fs.rm(tmpDir, { recursive: true, force: true }, () => {});
    };

    try {
      const cookiesArgs = getYtdlpCookiesArgs();

      const commonArgs = [
        '--no-warnings',
        '--no-playlist',
        '--no-cache-dir',
        '--concurrent-fragments',
        '4',
        '--js-runtimes',
        'deno,node',
        '--remote-components',
        'ejs:github',
        '--impersonate',
        'chrome',
        ...cookiesArgs,
      ];

      const args =
        kind === 'audio'
          ? [
              ...commonArgs,
              '-x',
              '--audio-format',
              'mp3',
              '--audio-quality',
              '0',
              '-o',
              outTemplate,
              validation.normalizedUrl,
            ]
          : [
              ...commonArgs,
              '-f',
              `bv*[height<=${maxHeight}][ext=mp4]+ba[ext=m4a]/b[height<=${maxHeight}][ext=mp4]/bv*+ba/b`,
              '--merge-output-format',
              'mp4',
              '-o',
              outTemplate,
              validation.normalizedUrl,
            ];

      await execFileAsync(YTDLP_BIN, args, {
        timeout: 120000,
        maxBuffer: 10 * 1024 * 1024,
      });

      const files = fs.readdirSync(tmpDir);
      const outputFile = files.length > 0 ? path.join(tmpDir, files[0]) : '';
      if (!outputFile || !fs.existsSync(outputFile)) {
        cleanup();
        res.status(502).json({ error: 'No se pudo generar el archivo multimedia.' });
        return;
      }

      const stat = fs.statSync(outputFile);
      const ext = path.extname(outputFile).toLowerCase();
      const contentType =
        kind === 'audio' || ext === '.mp3'
          ? 'audio/mpeg'
          : ext === '.webm'
            ? 'video/webm'
            : 'video/mp4';

      res.setHeader('Content-Type', contentType);
      res.setHeader('Content-Length', String(stat.size));
      res.setHeader('Content-Disposition', `attachment; filename="${safeName}"`);
      res.setHeader('Cache-Control', 'no-store');

      const stream = fs.createReadStream(outputFile);
      stream.on('close', cleanup);
      stream.on('error', cleanup);
      stream.pipe(res);
    } catch (error) {
      cleanup();
      const errDetail =
        error && typeof error === 'object' && 'stderr' in error
          ? String((error as { stderr?: string }).stderr || '')
          : error instanceof Error
            ? error.message
            : String(error);
      lastYtdlpError = errDetail.slice(0, 500);
      console.error('[api/ytdlp] Error:', lastYtdlpError);
      res.status(502).json({
        error: 'No se pudo descargar el medio desde la plataforma de origen.',
        detail: lastYtdlpError,
      });
    }
  });

  // Endpoint proxy de descarga directa (streaming de CDN remoto)
  app.get('/api/download', async (req, res) => {
    const rawName = typeof req.query.name === 'string' ? req.query.name : 'droov-descarga.mp4';
    const safeName = rawName.replace(/[^a-zA-Z0-9._-]/g, '-');
    const remoteUrl = typeof req.query.remoteUrl === 'string' ? req.query.remoteUrl : '';

    if (remoteUrl && /^https?:\/\//i.test(remoteUrl)) {
      try {
        const upstreamRes = await fetch(remoteUrl, {
          headers: {
            'User-Agent':
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36',
            Referer: new URL(remoteUrl).origin,
          },
        });
        if (upstreamRes.ok && upstreamRes.body) {
          const contentType =
            upstreamRes.headers.get('content-type') || 'application/octet-stream';
          const contentLength = upstreamRes.headers.get('content-length');
          res.setHeader('Content-Type', contentType);
          if (contentLength) {
            res.setHeader('Content-Length', contentLength);
          }
          res.setHeader('Content-Disposition', `attachment; filename="${safeName}"`);
          Readable.fromWeb(upstreamRes.body as unknown as import('stream/web').ReadableStream).pipe(
            res
          );
          return;
        }
      } catch {
        // Error al hacer streaming del CDN remoto
      }
    }

    res.status(404).json({
      error: 'El flujo directo de descarga no está disponible para este enlace.',
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Droov server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
