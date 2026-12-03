'use client';

import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Instagram,
  QrCode,
  Share2,
  Smartphone,
  X,
} from 'lucide-react';
import QRCode from 'qrcode';
import { useEffect, useRef, useState } from 'react';
import { formatTeamLabel, withBasePath } from '@/lib/paths';

export interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  sharePath: string;
  title: string;
  subtitle: string;
  exhibitionTitle: string;
  boothLabel?: string;
  teamName?: string;
  posterImageUrl?: string | null;
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];

  const lines: string[] = [];
  let current = '';

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) {
        let remainder = words.slice(i).join(' ');
        while (remainder.length > 3 && ctx.measureText(`${remainder}...`).width > maxWidth) {
          remainder = remainder.slice(0, -1).trimEnd();
        }
        lines.push(`${remainder}...`);
        return lines;
      }
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, maxLines);
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function ShareModal({
  isOpen,
  onClose,
  sharePath,
  title,
  subtitle,
  exhibitionTitle,
  boothLabel,
  teamName,
  posterImageUrl,
}: ShareModalProps) {
  const [copied, setCopied] = useState(false);
  const [storyDataUrl, setStoryDataUrl] = useState<string | null>(null);
  const [generatingCard, setGeneratingCard] = useState(false);
  const [resolvedUrl, setResolvedUrl] = useState('');
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const normalizedPath = withBasePath(sharePath);
      setResolvedUrl(`${window.location.origin}${normalizedPath}`);
    }
  }, [sharePath, isOpen]);

  useEffect(() => {
    if (!isOpen || !resolvedUrl) return;
    let cancelled = false;

    async function renderInviteCard() {
      setGeneratingCard(true);
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 1080;
        canvas.height = 1920;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Crisp light academic porcelain background
        const bgGrad = ctx.createLinearGradient(0, 0, 1080, 1920);
        bgGrad.addColorStop(0, '#f8fafc');
        bgGrad.addColorStop(0.55, '#ffffff');
        bgGrad.addColorStop(1, '#eff6ff');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, 1080, 1920);

        // Subtle architectural drafting grid
        ctx.strokeStyle = 'rgba(15, 41, 66, 0.045)';
        ctx.lineWidth = 1;
        for (let x = 0; x <= 1080; x += 60) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, 1920);
          ctx.stroke();
        }
        for (let y = 0; y <= 1920; y += 60) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(1080, y);
          ctx.stroke();
        }

        // Main white elevated academic card
        roundRectPath(ctx, 64, 72, 952, 1776, 36);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#cbd5e1';
        ctx.stroke();

        // Top Oxford Navy institutional banner inside card
        ctx.save();
        roundRectPath(ctx, 64, 72, 952, 220, 36);
        ctx.clip();
        ctx.fillStyle = '#0f2942';
        ctx.fillRect(64, 72, 952, 192);
        ctx.restore();

        // Accent gold hairline under header
        ctx.fillStyle = '#d97706';
        ctx.fillRect(64, 260, 952, 6);

        // Header text (keep concise brand name so long titles never squeeze horizontally)
        const shortExhibitionName = exhibitionTitle.includes(':')
          ? exhibitionTitle.split(':')[0].trim()
          : exhibitionTitle;
        const badgeText = (
          boothLabel ? `${shortExhibitionName}  •  ${boothLabel}` : shortExhibitionName
        ).toUpperCase();
        ctx.font = '700 24px system-ui, -apple-system, sans-serif';
        ctx.fillStyle = '#93c5fd';
        ctx.textAlign = 'center';
        ctx.fillText(badgeText, 540, 154, 860);

        ctx.font = '600 32px Georgia, Cambria, serif';
        ctx.fillStyle = '#ffffff';
        ctx.fillText('Virtual Academic Exhibition Invitation', 540, 214);

        // Poster visual mat frame (y: 316..876)
        roundRectPath(ctx, 120, 316, 840, 560, 24);
        ctx.fillStyle = '#f1f5f9';
        ctx.fill();
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 2;
        ctx.stroke();

        let drewPoster = false;
        if (posterImageUrl) {
          try {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            await new Promise<void>((res, rej) => {
              img.onload = () => res();
              img.onerror = () => rej(new Error('Image load error'));
              img.src = withBasePath(posterImageUrl);
            });
            ctx.save();
            roundRectPath(ctx, 132, 328, 816, 536, 18);
            ctx.clip();
            const scale = Math.min(816 / img.width, 536 / img.height);
            const drawW = img.width * scale;
            const drawH = img.height * scale;
            const drawX = 132 + (816 - drawW) / 2;
            const drawY = 328 + (536 - drawH) / 2;
            ctx.drawImage(img, drawX, drawY, drawW, drawH);
            ctx.restore();
            drewPoster = true;
          } catch {
            drewPoster = false;
          }
        }

        if (!drewPoster) {
          const innerGrad = ctx.createLinearGradient(120, 316, 960, 876);
          innerGrad.addColorStop(0, '#eff6ff');
          innerGrad.addColorStop(1, '#e2e8f0');
          ctx.save();
          roundRectPath(ctx, 132, 328, 816, 536, 18);
          ctx.fillStyle = innerGrad;
          ctx.fill();
          ctx.restore();

          ctx.fillStyle = '#0f2942';
          ctx.font = '700 50px Georgia, Cambria, serif';
          ctx.fillText(boothLabel || 'VIRTUAL EXHIBITION', 540, 576);
          ctx.fillStyle = '#1d4ed8';
          ctx.font = '600 30px system-ui, -apple-system, sans-serif';
          ctx.fillText('Interactive Poster  •  Demo Video  •  Live Q&A', 540, 636);
        }

        // Project Title
        ctx.fillStyle = '#0f2942';
        ctx.font = '700 52px Georgia, Cambria, serif';
        const titleLines = wrapCanvasText(ctx, title, 830, 3);
        let textY = 965;
        for (const line of titleLines) {
          ctx.fillText(line, 540, textY);
          textY += 66;
        }

        if (teamName) {
          ctx.fillStyle = '#1d4ed8';
          ctx.font = '700 34px system-ui, -apple-system, sans-serif';
          ctx.fillText(`Presented by ${formatTeamLabel(teamName)}`, 540, textY + 18);
          textY += 66;
        }

        // Subtitle snippet
        ctx.fillStyle = '#475569';
        ctx.font = '400 29px system-ui, -apple-system, sans-serif';
        const subLines = wrapCanvasText(ctx, subtitle, 820, 2);
        for (const line of subLines) {
          ctx.fillText(line, 540, textY + 14);
          textY += 42;
        }

        // QR Code Card at bottom
        roundRectPath(ctx, 144, 1368, 792, 404, 28);
        ctx.fillStyle = '#f8fafc';
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = '#cbd5e1';
        ctx.stroke();

        const qrDataUrl = await QRCode.toDataURL(resolvedUrl, {
          width: 316,
          margin: 1,
          color: { dark: '#0f2942', light: '#ffffff' },
        });
        const qrImg = new Image();
        await new Promise<void>((res, rej) => {
          qrImg.onload = () => res();
          qrImg.onerror = () => rej(new Error('QR error'));
          qrImg.src = qrDataUrl;
        });

        roundRectPath(ctx, 184, 1408, 324, 324, 16);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.drawImage(qrImg, 188, 1412, 316, 316);

        ctx.textAlign = 'left';
        ctx.fillStyle = '#0f2942';
        ctx.font = '700 38px Georgia, Cambria, serif';
        ctx.fillText('Scan to Visit', 544, 1498);
        ctx.fillText(boothLabel ? 'Our Project Room' : 'Exhibition Hall', 544, 1548);

        ctx.fillStyle = '#475569';
        ctx.font = '500 25px system-ui, -apple-system, sans-serif';
        ctx.fillText(
          boothLabel ? 'Explore our poster, watch' : 'Explore student posters,',
          544,
          1608
        );
        ctx.fillText(
          boothLabel ? 'the demo & ask questions.' : 'demos & project booths.',
          544,
          1644
        );

        ctx.fillStyle = '#1d4ed8';
        ctx.font = '600 22px system-ui, -apple-system, sans-serif';
        const cleanDisplayUrl = resolvedUrl.replace(/^https?:\/\//, '').replace(/\/+$/, '');
        ctx.fillText(cleanDisplayUrl, 544, 1702, 368);

        if (!cancelled) {
          setStoryDataUrl(canvas.toDataURL('image/png'));
        }
      } catch {
        // ignore canvas errors
      } finally {
        if (!cancelled) setGeneratingCard(false);
      }
    }

    renderInviteCard();
    return () => {
      cancelled = true;
    };
  }, [isOpen, resolvedUrl, title, subtitle, exhibitionTitle, boothLabel, teamName, posterImageUrl]);

  if (!isOpen) return null;

  const inviteMessage = boothLabel
    ? `You're invited to visit ${teamName ? `${formatTeamLabel(teamName)}'s` : 'our'} project "${title}" (${boothLabel}) at ${exhibitionTitle}! View our poster, watch the demo video, and ask questions:`
    : `Explore student research projects, posters, and demo videos at ${exhibitionTitle}:`;

  const whatsappHref = `https://api.whatsapp.com/send?text=${encodeURIComponent(
    `${inviteMessage} ${resolvedUrl}`
  )}`;
  const linkedinHref = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
    resolvedUrl
  )}`;
  const facebookHref = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
    resolvedUrl
  )}&quote=${encodeURIComponent(inviteMessage)}`;

  const handleCopyLink = async () => {
    let ok = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(resolvedUrl);
        ok = true;
      }
    } catch {
      ok = false;
    }

    if (!ok) {
      try {
        const temp = document.createElement('textarea');
        temp.value = resolvedUrl;
        temp.setAttribute('readonly', '');
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        ok = document.execCommand('copy');
        document.body.removeChild(temp);
      } catch {
        ok = false;
      }
    }

    if (ok) {
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleDownloadStory = () => {
    if (!storyDataUrl) return;
    const link = document.createElement('a');
    const safeSlug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 32);
    link.download = `${safeSlug || 'exhibition'}-instagram-invite.png`;
    link.href = storyDataUrl;
    link.click();
  };

  const handleInstagramShare = async () => {
    await handleCopyLink();
    if (storyDataUrl && typeof navigator !== 'undefined' && navigator.share) {
      try {
        const res = await fetch(storyDataUrl);
        const blob = await res.blob();
        const file = new File([blob], 'exhibition-invite-story.png', { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title,
            text: `${inviteMessage} ${resolvedUrl}`,
          });
          return;
        }
      } catch {
        // fall back to PNG download
      }
    }
    handleDownloadStory();
  };

  const handleNativeUrlShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title,
          text: inviteMessage,
          url: resolvedUrl,
        });
      } catch {
        // ignore cancel
      }
    } else {
      handleCopyLink();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-700">
              <Share2 className="h-3.5 w-3.5" />
              <span>
                {boothLabel
                  ? 'Invite Visitors & Share Project Room'
                  : 'Invite Visitors & Share Exhibition Hall'}
              </span>
            </div>
            <h2
              id="share-modal-title"
              className="font-editorial mt-1 text-lg font-bold text-[#0f2942] sm:text-xl"
            >
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share dialog"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-12">
          {/* Left column: Social buttons + Direct Link */}
          <div className="space-y-5 md:col-span-7">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                1-Click Social Media Invite
              </h3>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100/80"
                >
                  <span>WhatsApp</span>
                  <ExternalLink className="h-4 w-4 opacity-70" />
                </a>

                <a
                  href={linkedinHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-xl border border-sky-200 bg-sky-50/70 px-4 py-3 text-sm font-semibold text-sky-900 transition hover:bg-sky-100/80"
                >
                  <span>LinkedIn</span>
                  <ExternalLink className="h-4 w-4 opacity-70" />
                </a>

                <a
                  href={facebookHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-3 text-sm font-semibold text-blue-900 transition hover:bg-blue-100/80"
                >
                  <span>Facebook</span>
                  <ExternalLink className="h-4 w-4 opacity-70" />
                </a>

                <button
                  type="button"
                  onClick={handleInstagramShare}
                  className="flex items-center justify-between rounded-xl border border-pink-200 bg-gradient-to-r from-pink-50 via-rose-50 to-amber-50 px-4 py-3 text-sm font-semibold text-pink-900 transition hover:from-pink-100 hover:to-amber-100"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Instagram className="h-4 w-4 text-pink-700" />
                    Instagram
                  </span>
                  <QrCode className="h-4 w-4 opacity-70" />
                </button>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Direct Exhibition Link
              </h3>
              <div className="mt-2 flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={resolvedUrl}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-mono text-slate-700 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#0f2942] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#173a5c]"
                >
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  <span>{copied ? 'Copied!' : 'Copy'}</span>
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 text-xs text-slate-600">
              <p className="font-semibold text-[#0f2942]">Tip for Instagram Stories & Posts:</p>
              <p className="mt-1 leading-relaxed">
                Click <strong className="text-pink-700">Instagram</strong> or{' '}
                <strong className="text-slate-900">Download Story Card</strong> to save a crisp
                1080×1920 invitation graphic with a scannable QR code. Your room link is also copied
                automatically for Instagram Story Link Stickers!
              </p>
              <button
                type="button"
                onClick={handleNativeUrlShare}
                className="mt-2.5 inline-flex items-center gap-1.5 font-semibold text-blue-700 hover:underline"
              >
                <Smartphone className="h-3.5 w-3.5" />
                <span>Open device share sheet</span>
              </button>
            </div>
          </div>

          {/* Right column: Instagram Story / QR Invite Card Preview */}
          <div className="flex flex-col items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 p-4 md:col-span-5">
            <div className="text-xs font-semibold text-slate-700">
              Instagram Story / QR Invite Card
            </div>

            <div className="my-3 flex h-72 w-40 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white shadow-md">
              {generatingCard || !storyDataUrl ? (
                <div className="px-3 text-center text-xs text-slate-400">
                  Rendering QR Invite Card...
                </div>
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={storyDataUrl}
                  alt="Generated Instagram Story Invite Card"
                  className="h-full w-full object-contain"
                />
              )}
            </div>

            <button
              type="button"
              disabled={!storyDataUrl}
              onClick={handleDownloadStory}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0f2942] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#173a5c] disabled:opacity-50"
            >
              <Download className="h-4 w-4" />
              <span>Download Story Card (PNG)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
