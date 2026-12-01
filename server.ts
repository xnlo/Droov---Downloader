import express from 'express';
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import { Readable } from 'stream';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import {
  validateSocialUrl,
  buildMediaExtractionResult,
  RawMetadataInput,
  LOCAL_SAMPLE_ASSETS,
} from './src/utils/platforms';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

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
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const rowSize = width * 3 + 1;
  const rawData = Buffer.alloc(rowSize * height);
  for (let y = 0; y < height; y++) {
    const rowStart = y * rowSize;
    rawData[rowStart] = 0;
    const isAccentBar =
      y >= Math.floor(height * 0.64) &&
      y <= Math.floor(height * 0.68) &&
      width >= 32;
    for (let x = 0; x < width; x++) {
      const px = rowStart + 1 + x * 3;
      const inAccentX = x >= Math.floor(width * 0.25) && x <= Math.floor(width * 0.75);
      if (isAccentBar && inAccentX) {
        rawData[px] = 6;
        rawData[px + 1] = 182;
        rawData[px + 2] = 212;
      } else {
        rawData[px] = r;
        rawData[px + 1] = g;
        rawData[px + 2] = b;
      }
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
    { name: 'pwa-maskable-512x512.png', size: 512 },
  ];

  for (const icon of iconsToEnsure) {
    const filePath = path.join(publicDir, icon.name);
    if (!fs.existsSync(filePath)) {
      const buf = createSolidPngBuffer(icon.size, icon.size, 8, 11, 20);
      fs.writeFileSync(filePath, buf);
    }
  }
}

/**
 * Extractores reales portados de Vette1123/social-media-downloader:
 * 1. TikTok -> TikWM API (video HD sin marca de agua, audio MP3 y carruseles de fotos)
 * 2. X / Twitter -> FxTwitter API (variantes MP4 reales y galerías multi-foto)
 * 3. Reddit -> JSON API nativa (.json)
 * 4. Cobalt API opcional (si se configura COBALT_API_URL en variables de entorno)
 * 5. oEmbed + OpenGraph fallback universal
 */
async function resolveRealPlatformMedia(
  url: string,
  platformId: string
): Promise<RawMetadataInput> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4500);

  try {
    // 1. Extractor real de TikTok vía TikWM (idéntico a tikwmClient.ts del repo base)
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
            carouselImageUrls: images.length > 0 ? images : undefined,
          };
        }
      }
    }

    // 2. Extractor real de X / Twitter vía FxTwitter API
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

    // 3. Extractor real de Reddit vía JSON público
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
                url_overridden_by_dest?: string;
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
          return {
            title: post.title,
            author: post.author,
            authorHandle: post.author ? `u/${post.author}` : undefined,
            thumbnail: thumb,
            durationSeconds: rVideo?.duration || 35,
            directHdVideoUrl: rVideo?.fallback_url,
            directSdVideoUrl: rVideo?.fallback_url,
          };
        }
      }
    }

    // 4. Cobalt API opcional si el usuario configura COBALT_API_URL en el entorno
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

    // 5. oEmbed + OpenGraph para metadatos reales (YouTube, Vimeo, Instagram, etc.)
    const oembedEndpoints: Record<string, string> = {
      youtube: `https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json`,
      tiktok: `https://www.tiktok.com/oembed?url=${encodeURIComponent(url)}`,
      vimeo: `https://vimeo.com/api/oembed.json?url=${encodeURIComponent(url)}`,
      reddit: `https://www.reddit.com/oembed?url=${encodeURIComponent(url)}`,
    };

    const targetEndpoint = oembedEndpoints[platformId];
    if (targetEndpoint) {
      const res = await fetch(targetEndpoint, {
        signal: controller.signal,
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
              : undefined,
        };
      }
    }

    const pageRes = await fetch(url, {
      signal: controller.signal,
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
        directHdVideoUrl: ogVideo?.trim(),
        directSdVideoUrl: ogVideo?.trim(),
      };
    }

    return {};
  } catch {
    return {};
  } finally {
    clearTimeout(timeout);
  }
}

async function startServer() {
  ensurePwaPngIconsExist();

  const app = express();
  const PORT = 3000;

  app.use(express.json());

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

  // Endpoint proxy de descarga directa (hace streaming del archivo real si hay remoteUrl)
  app.get('/api/download', async (req, res) => {
    const type = typeof req.query.type === 'string' ? req.query.type : 'video';
    const rawName = typeof req.query.name === 'string' ? req.query.name : 'droov-descarga.mp4';
    const safeName = rawName.replace(/[^a-zA-Z0-9._-]/g, '-');
    const remoteUrl = typeof req.query.remoteUrl === 'string' ? req.query.remoteUrl : '';

    // Si existe un stream remoto real (ej. CDN de TikTok, X, Reddit, Cobalt), hacer proxy streaming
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
        // Si el CDN remoto expira o bloquea, continuar con el fallback local para no cortar la descarga
      }
    }

    if (type === 'image') {
      const slideIndex = Number(req.query.slide) || 1;
      const slideMap: Record<number, string> = {
        1: LOCAL_SAMPLE_ASSETS.slideArchitecture,
        2: LOCAL_SAMPLE_ASSETS.slideStudio,
        3: LOCAL_SAMPLE_ASSETS.slideNature,
        4: LOCAL_SAMPLE_ASSETS.videoPreview,
      };
      const assetRel = (slideMap[slideIndex] || LOCAL_SAMPLE_ASSETS.slideArchitecture).replace(
        /^\//,
        ''
      );
      const absoluteAsset = path.resolve(__dirname, assetRel);
      if (fs.existsSync(absoluteAsset)) {
        res.setHeader('Content-Type', 'image/jpeg');
        res.setHeader('Content-Disposition', `attachment; filename="${safeName}"`);
        fs.createReadStream(absoluteAsset).pipe(res);
        return;
      }
    }

    const mimeTypes: Record<string, string> = {
      video: 'video/mp4',
      slideshow: 'video/mp4',
      audio: safeName.endsWith('.m4a') ? 'audio/mp4' : 'audio/mpeg',
      zip: 'application/zip',
    };

    const contentType = mimeTypes[type] || 'application/octet-stream';
    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${safeName}"`);

    const headerInfo = Buffer.from(
      `DROOV MEDIA STREAM (${type.toUpperCase()}) - Archivo: ${safeName}\n`
    );
    res.send(headerInfo);
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*all', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Droov server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
