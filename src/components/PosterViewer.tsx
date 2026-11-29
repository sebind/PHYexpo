'use client';

import {
  Download,
  ExternalLink,
  FileText,
  Maximize2,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { withBasePath } from '@/lib/paths';
import type { PosterType } from '@/lib/types';

export function PosterViewer({
  posterUrl,
  posterType,
  projectTitle,
}: {
  posterUrl: string;
  posterType: PosterType;
  projectTitle: string;
}) {
  const [zoom, setZoom] = useState(1);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxZoom, setLightboxZoom] = useState(1);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen]);

  const resolvedUrl = withBasePath(posterUrl);
  const isPdf = posterType === 'pdf';

  return (
    <>
      <div className="academic-card flex flex-col overflow-hidden rounded-2xl">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/90 px-4 py-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0f2942]">
            <FileText className="h-4 w-4 text-blue-700" />
            <span>Exhibition Poster</span>
          </div>

          <div className="flex items-center gap-1.5">
            {!isPdf && (
              <>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))))}
                  disabled={zoom <= 1}
                  title="Zoom out"
                  aria-label="Zoom out"
                  className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 transition hover:border-blue-300 hover:text-[#0f2942] disabled:opacity-40"
                >
                  <ZoomOut className="h-3.5 w-3.5" />
                </button>
                <span className="min-w-[3rem] text-center text-xs font-semibold text-slate-600">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(3, Number((z + 0.25).toFixed(2))))}
                  disabled={zoom >= 3}
                  title="Zoom in"
                  aria-label="Zoom in"
                  className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 transition hover:border-blue-300 hover:text-[#0f2942] disabled:opacity-40"
                >
                  <ZoomIn className="h-3.5 w-3.5" />
                </button>
                {zoom > 1 && (
                  <button
                    type="button"
                    onClick={() => setZoom(1)}
                    title="Reset zoom"
                    aria-label="Reset zoom"
                    className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 transition hover:border-blue-300 hover:text-[#0f2942]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setLightboxZoom(1);
                    setLightboxOpen(true);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-blue-800 transition hover:bg-blue-100"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                  <span>Fullscreen</span>
                </button>
              </>
            )}

            {isPdf && (
              <a
                href={resolvedUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-blue-800 transition hover:bg-blue-100"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Open Full PDF</span>
              </a>
            )}

            <a
              href={resolvedUrl}
              download
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-blue-300 hover:text-[#0f2942]"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Download</span>
            </a>
          </div>
        </div>

        {/* Poster Viewport */}
        {isPdf ? (
          <div className="h-[580px] w-full bg-slate-100">
            <iframe
              src={`${resolvedUrl}#view=FitH`}
              title={`${projectTitle} PDF Poster`}
              className="h-full w-full border-0"
            />
          </div>
        ) : (
          <div className="relative max-h-[640px] overflow-auto bg-slate-100/90 p-4">
            <div
              className="mx-auto transition-all duration-150"
              style={{ width: `${zoom * 100}%` }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={resolvedUrl}
                alt={`${projectTitle} Poster`}
                onClick={() => {
                  if (zoom === 1) {
                    setLightboxZoom(1);
                    setLightboxOpen(true);
                  }
                }}
                className={`mx-auto rounded-lg border border-slate-200/80 bg-white shadow-md ${
                  zoom === 1 ? 'max-h-[600px] w-auto cursor-zoom-in object-contain' : 'w-full'
                }`}
              />
            </div>
          </div>
        )}
      </div>

      {/* Fullscreen Image Lightbox */}
      {lightboxOpen && !isPdf && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-slate-900/80 backdrop-blur-sm"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 text-slate-900 shadow-xs"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="font-editorial truncate text-sm font-bold text-[#0f2942]">
              {projectTitle} — Poster Inspection
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setLightboxZoom((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))))
                }
                className="rounded-lg border border-slate-200 bg-slate-50 p-1.5 text-slate-700 hover:bg-slate-100"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <span className="min-w-[3.5rem] text-center text-xs font-semibold text-slate-700">
                {Math.round(lightboxZoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setLightboxZoom((z) => Math.min(4, Number((z + 0.25).toFixed(2))))}
                className="rounded-lg border border-slate-200 bg-slate-50 p-1.5 text-slate-700 hover:bg-slate-100"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
              <a
                href={resolvedUrl}
                download
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0f2942] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#173a5c]"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download</span>
              </a>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close fullscreen poster preview"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-auto p-6" onClick={(e) => e.stopPropagation()}>
            <div
              className="mx-auto transition-all duration-150"
              style={{
                width: `${lightboxZoom * 100}%`,
                maxWidth: lightboxZoom === 1 ? '1100px' : 'none',
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={resolvedUrl}
                alt={`${projectTitle} Fullscreen Poster`}
                className="mx-auto w-full rounded-lg bg-white shadow-2xl"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
