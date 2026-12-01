import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FEATURED_PLATFORMS,
  detectPlatformFromUrl,
  validateSocialUrl,
  buildMediaExtractionResult,
  extractYouTubeVideoId,
  addHistoryEntry,
  filterHistoryEntries,
} from './platforms';

test('FEATURED_PLATFORMS incluye las 9 plataformas principales con soporte visual SVG', () => {
  const ids = FEATURED_PLATFORMS.map((p) => p.id);
  assert.deepEqual(ids, [
    'tiktok',
    'instagram',
    'youtube',
    'x',
    'facebook',
    'reddit',
    'pinterest',
    'threads',
    'bluesky',
  ]);
});

test('detectPlatformFromUrl detecta enlaces reales y acortados automáticamente', () => {
  assert.equal(
    detectPlatformFromUrl('https://vm.tiktok.com/ZMk12345/')?.id,
    'tiktok'
  );
  assert.equal(
    detectPlatformFromUrl('Mira este video https://www.instagram.com/reel/C9xK2mLpQ8v/ genial')?.id,
    'instagram'
  );
  assert.equal(
    detectPlatformFromUrl('https://youtu.be/dQw4w9WgXcQ')?.id,
    'youtube'
  );
  assert.equal(
    detectPlatformFromUrl('https://x.com/droov_app/status/1842910482910482910')?.id,
    'x'
  );
  assert.equal(
    detectPlatformFromUrl('https://bsky.app/profile/droov.bsky.social/post/3l5x')?.id,
    'bluesky'
  );
});

test('validateSocialUrl devuelve mensajes de error claros en español para entradas inválidas', () => {
  const emptyResult = validateSocialUrl('   ');
  assert.equal(emptyResult.valid, false);
  assert.match(emptyResult.error || '', /Por favor, pega o escribe un enlace/);

  const unsupportedResult = validateSocialUrl('https://sitio-desconocido-ejemplo.org/video/123');
  assert.equal(unsupportedResult.valid, false);
  assert.match(unsupportedResult.error || '', /Plataforma no soportada/);
});

test('buildMediaExtractionResult genera calidades HD sin marca de agua, audio MP3 y carrusel', () => {
  const result = buildMediaExtractionResult(
    'https://www.tiktok.com/@droov.studio/photo/7419283746199999'
  );
  assert.equal(result.platformId, 'tiktok');
  assert.equal(result.defaultTab, 'carousel');
  assert.equal(result.videoFormats.some((v) => v.noWatermark === true), true);
  assert.equal(result.audioFormats.some((a) => a.bitrate === '320 kbps'), true);
  assert.equal(result.carouselItems.length, 4);
  assert.match(result.carouselZipUrl, /\.zip$/);
  assert.match(result.carouselSlideshowMp4Url, /\.mp4$/);
});

test('addHistoryEntry y filterHistoryEntries deduplican y filtran correctamente', () => {
  const firstList = addHistoryEntry([], {
    url: 'https://www.tiktok.com/@user/video/111',
    platformId: 'tiktok',
    platformName: 'TikTok',
    title: 'Video Tokio 1',
    authorHandle: '@user',
    thumbnail: '/thumb.jpg',
    selectedFormatLabel: 'MP4 · 1080p Full HD · Sin marca de agua',
    mediaCategory: 'video',
  });
  assert.equal(firstList.length, 1);

  // Añadir el mismo enlace y formato no debe duplicar la fila
  const afterDuplicate = addHistoryEntry(firstList, {
    url: 'https://www.tiktok.com/@user/video/111',
    platformId: 'tiktok',
    platformName: 'TikTok',
    title: 'Video Tokio 1',
    authorHandle: '@user',
    thumbnail: '/thumb.jpg',
    selectedFormatLabel: 'MP4 · 1080p Full HD · Sin marca de agua',
    mediaCategory: 'video',
  });
  assert.equal(afterDuplicate.length, 1);

  const withYoutube = addHistoryEntry(afterDuplicate, {
    url: 'https://www.youtube.com/watch?v=222',
    platformId: 'youtube',
    platformName: 'YouTube',
    title: 'Sesión Synth 4K',
    authorHandle: '@yt',
    thumbnail: '/thumb2.jpg',
    selectedFormatLabel: 'MP3 · 320 kbps',
    mediaCategory: 'audio',
  });
  assert.equal(withYoutube.length, 2);

  const onlyYoutube = filterHistoryEntries(withYoutube, 'youtube', '');
  assert.equal(onlyYoutube.length, 1);
  assert.equal(onlyYoutube[0].platformId, 'youtube');
});

test('modo estático nunca genera rutas /api/download ni enlaces falsos y extrae IDs de YouTube', () => {
  assert.equal(extractYouTubeVideoId('https://youtu.be/dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(
    extractYouTubeVideoId('https://www.youtube.com/shorts/abcDEF12345'),
    'abcDEF12345'
  );

  const staticNoStream = buildMediaExtractionResult(
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    {
      isStaticBrowserMode: true,
      preferDirectCdnUrl: true,
      embedUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    }
  );
  assert.equal(staticNoStream.videoFormats.every((v) => v.downloadUrl === ''), true);
  assert.equal(staticNoStream.carouselZipUrl, '');
  assert.equal(staticNoStream.carouselSlideshowMp4Url, '');

  const staticWithStream = buildMediaExtractionResult(
    'https://www.tiktok.com/@tiktok/video/7106594312292453675',
    {
      isStaticBrowserMode: true,
      preferDirectCdnUrl: true,
      directHdVideoUrl: 'https://cdn.example.com/video-hd.mp4',
      directAudioUrl: 'https://cdn.example.com/audio.mp3',
    }
  );
  assert.equal(
    staticWithStream.videoFormats[0].downloadUrl,
    'https://cdn.example.com/video-hd.mp4'
  );
  assert.equal(
    staticWithStream.audioFormats[0].downloadUrl,
    'https://cdn.example.com/audio.mp3'
  );
});
