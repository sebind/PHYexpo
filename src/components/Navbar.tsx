'use client';

import { Atom, LayoutGrid } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ExhibitionSettings } from '@/lib/types';

export function Navbar({ settings }: { settings: ExhibitionSettings }) {
  const pathname = usePathname();
  const isHome = pathname === '/' || pathname === '';

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/90 border-t-[3px] border-t-[#0f2942] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="group flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0f2942] text-white shadow-xs transition group-hover:bg-[#173a5c]">
            <Atom className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="font-editorial truncate text-base font-bold tracking-tight text-[#0f2942] sm:text-lg">
              {settings.title}
            </div>
            <div className="hidden truncate text-xs font-medium text-slate-500 sm:block">
              {[settings.department, settings.institution].filter(Boolean).join(' • ')}
            </div>
          </div>
        </Link>

        <nav className="flex items-center gap-2">
          <Link
            href="/"
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
              isHome
                ? 'bg-blue-50 text-[#0f2942] ring-1 ring-blue-200/80'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <LayoutGrid className="h-4 w-4 text-blue-700" />
            <span>Exhibition Hall</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
