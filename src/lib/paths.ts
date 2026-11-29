import type { VideoType } from './types';

export const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH || '').replace(/\/+$/, '');

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || '').replace(/\/+$/, '');

export function withBasePath(assetPath: string): string {
  if (!assetPath) return '';
  if (/^https?:\/\//i.test(assetPath) || assetPath.startsWith('data:') || assetPath.startsWith('blob:')) {
    return assetPath;
  }
  const normalized = assetPath.startsWith('/') ? assetPath : `/${assetPath}`;
  if (!BASE_PATH) return normalized;
  if (normalized.startsWith(`${BASE_PATH}/`) || normalized === BASE_PATH) {
    return normalized;
  }
  return `${BASE_PATH}${normalized}`;
}

export function withSiteUrl(assetPath: string): string {
  const pathWithBase = withBasePath(assetPath);
  if (/^https?:\/\//i.test(pathWithBase)) return pathWithBase;
  if (!SITE_URL) return pathWithBase;
  try {
    const origin = new URL(SITE_URL).origin;
    return `${origin}${pathWithBase}`;
  } catch {
    return pathWithBase;
  }
}

function extractYouTubeEmbedUrl(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl.trim());
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    let videoId: string | null = null;

    if (host === 'youtu.be') {
      videoId = parsed.pathname.split('/').filter(Boolean)[0] || null;
    } else if (
      host === 'youtube.com' ||
      host === 'm.youtube.com' ||
      host === 'youtube-nocookie.com'
    ) {
      if (parsed.pathname === '/watch') {
        videoId = parsed.searchParams.get('v');
      } else if (
        parsed.pathname.startsWith('/embed/') ||
        parsed.pathname.startsWith('/shorts/') ||
        parsed.pathname.startsWith('/live/')
      ) {
        videoId = parsed.pathname.split('/').filter(Boolean)[1] || null;
      }
    }

    if (videoId && /^[a-zA-Z0-9_-]{11}$/.test(videoId)) {
      return `https://www.youtube.com/embed/${videoId}`;
    }
    return null;
  } catch {
    return null;
  }
}

function extractGoogleDriveEmbedUrl(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl.trim());
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    if (host !== 'drive.google.com') return null;

    const match = parsed.pathname.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
    const fileId = match?.[1] || parsed.searchParams.get('id');
    if (fileId && /^[a-zA-Z0-9_-]{10,}$/.test(fileId)) {
      return `https://drive.google.com/file/d/${fileId}/preview`;
    }
    return null;
  } catch {
    return null;
  }
}

export function formatTeamLabel(teamName: string): string {
  const trimmed = teamName.trim();
  if (!trimmed) return '';
  return /^team\b/i.test(trimmed) ? trimmed : `Team ${trimmed}`;
}

export function resolveVideoSource(
  videoType: VideoType,
  rawUrl: string
): { mode: 'iframe' | 'video' | 'invalid'; src: string } {
  if (!rawUrl.trim()) return { mode: 'invalid', src: '' };
  if (videoType === 'youtube') {
    const embed = extractYouTubeEmbedUrl(rawUrl);
    return embed ? { mode: 'iframe', src: embed } : { mode: 'invalid', src: '' };
  }
  if (videoType === 'drive') {
    const embed = extractGoogleDriveEmbedUrl(rawUrl);
    return embed ? { mode: 'iframe', src: embed } : { mode: 'invalid', src: '' };
  }
  return { mode: 'video', src: withBasePath(rawUrl) };
}
