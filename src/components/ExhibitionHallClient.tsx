'use client';

import {
  ArrowRight,
  Award,
  BookOpen,
  FileText,
  Film,
  Search,
  Share2,
  Sparkles,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { withBasePath } from '@/lib/paths';
import type { ExhibitionSettings, HallStats, Project } from '@/lib/types';
import { ShareModal } from './ShareModal';

export function ExhibitionHallClient({
  settings,
  initialProjects,
  stats,
}: {
  settings: ExhibitionSettings;
  initialProjects: Project[];
  stats: HallStats;
}) {
  const [search, setSearch] = useState('');
  const [selectedTag, setSelectedTag] = useState<string>('ALL');
  const [shareOpen, setShareOpen] = useState(false);

  const availableTags = useMemo(() => {
    const set = new Set<string>();
    for (const p of initialProjects) {
      if (p.topicTag) set.add(p.topicTag);
    }
    return Array.from(set);
  }, [initialProjects]);

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialProjects.filter((p) => {
      if (selectedTag !== 'ALL' && p.topicTag !== selectedTag) {
        return false;
      }
      if (!q) return true;
      const inTitle = p.projectTitle.toLowerCase().includes(q);
      const inTeam = p.teamName.toLowerCase().includes(q);
      const inAbstract = p.abstract.toLowerCase().includes(q);
      const inTag = p.topicTag.toLowerCase().includes(q);
      const inMembers = p.members.some(
        (m) => m.name.toLowerCase().includes(q) || m.rollNo.toLowerCase().includes(q)
      );
      return inTitle || inTeam || inAbstract || inTag || inMembers;
    });
  }, [initialProjects, search, selectedTag]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {settings.bannerText && (
        <div className="mb-6 flex items-center gap-2.5 rounded-xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-sm text-amber-900 shadow-2xs">
          <Sparkles className="h-4 w-4 shrink-0 text-amber-600" />
          <p className="font-medium">{settings.bannerText}</p>
        </div>
      )}

      {/* Academic Symposium Hero Banner */}
      <section className="academic-card relative overflow-hidden rounded-2xl p-7 sm:p-10">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#0f2942] via-blue-700 to-sky-600" />
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-blue-50 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-blue-50/80 px-3.5 py-1 text-xs font-semibold tracking-wide text-[#0f2942]">
              <BookOpen className="h-3.5 w-3.5 text-blue-700" />
              <span>{settings.institution}</span>
            </div>

            <h1 className="font-editorial mt-4 text-3xl font-bold tracking-tight text-[#0f2942] sm:text-5xl">
              {settings.title}
            </h1>

            <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              {settings.subtitle}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setShareOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0f2942] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#173a5c]"
              >
                <Share2 className="h-4 w-4" />
                <span>Share Exhibition Hall</span>
              </button>
            </div>
          </div>

          {/* Exhibition Metrics */}
          <div className="grid grid-cols-3 gap-3 sm:gap-4 lg:shrink-0">
            <div className="rounded-xl border border-slate-200 bg-slate-50/90 px-4 py-3.5 text-center">
              <div className="font-editorial text-2xl font-bold text-[#0f2942]">
                {stats.boothCount}
              </div>
              <div className="mt-0.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Project Rooms
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/90 px-4 py-3.5 text-center">
              <div className="font-editorial text-2xl font-bold text-blue-700">
                {stats.totalMembers}
              </div>
              <div className="mt-0.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Presenters
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/90 px-4 py-3.5 text-center">
              <div className="font-editorial text-2xl font-bold text-amber-700">
                {stats.topicCount}
              </div>
              <div className="mt-0.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Tracks
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Search & Filter Bar */}
      <section className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects, teams, student names, or roll numbers..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 shadow-2xs placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
          />
        </div>

        {availableTags.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedTag('ALL')}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                selectedTag === 'ALL'
                  ? 'bg-[#0f2942] text-white shadow-2xs'
                  : 'border border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-[#0f2942]'
              }`}
            >
              All Rooms ({initialProjects.length})
            </button>
            {availableTags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedTag(tag)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  selectedTag === tag
                    ? 'bg-[#0f2942] text-white shadow-2xs'
                    : 'border border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-[#0f2942]'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Exhibition Booth Grid */}
      {initialProjects.length === 0 ? (
        <section className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-white/80 p-12 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-[#0f2942] ring-1 ring-blue-200/80">
            <Award className="h-7 w-7" />
          </div>
          <h2 className="font-editorial mt-4 text-2xl font-bold text-[#0f2942]">
            Exhibition Hall Opening Soon
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-slate-600">
            Add student project folders inside <code className="font-mono">projects/</code> and
            push to GitHub to publish booths automatically.
          </p>
        </section>
      ) : filteredProjects.length === 0 ? (
        <section className="academic-card mt-10 rounded-2xl p-10 text-center">
          <p className="text-sm font-medium text-slate-600">
            No project rooms match &ldquo;{search}&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setSelectedTag('ALL');
            }}
            className="mt-3 text-xs font-semibold text-blue-700 hover:underline"
          >
            Reset filters
          </button>
        </section>
      ) : (
        <section className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project) => {
            const boothLabel = `Booth #${String(project.boothNumber).padStart(2, '0')}`;
            const isPdfPoster = project.posterType === 'pdf';
            const posterSrc = withBasePath(project.posterUrl);

            return (
              <Link
                key={project.slug}
                href={`/projects/${project.slug}/`}
                className="academic-card group relative flex flex-col overflow-hidden rounded-2xl transition duration-300 hover:-translate-y-1 hover:border-blue-300 hover:shadow-lg"
              >
                {/* Booth Media Thumbnail Stage */}
                <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-slate-100 bg-slate-100">
                  {isPdfPoster ? (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50/70 to-slate-100 p-6 text-center">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-[#0f2942] shadow-xs ring-1 ring-slate-200">
                        <FileText className="h-6 w-6 text-blue-700" />
                      </div>
                      <span className="font-editorial mt-3 line-clamp-2 text-sm font-bold text-[#0f2942]">
                        {project.projectTitle}
                      </span>
                      <span className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-blue-700">
                        Interactive PDF Poster Inside
                      </span>
                    </div>
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={posterSrc}
                      alt={`${project.projectTitle} poster`}
                      loading="lazy"
                      className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-[1.03]"
                    />
                  )}

                  {/* Top Badges */}
                  <div className="absolute left-3 right-3 top-3 flex items-center justify-between gap-2">
                    <span className="rounded-lg bg-[#0f2942]/92 px-2.5 py-1 text-xs font-bold tracking-wider text-white shadow-xs backdrop-blur-xs">
                      {boothLabel}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-lg border border-slate-200/80 bg-white/92 px-2.5 py-1 text-[11px] font-semibold text-slate-700 shadow-xs backdrop-blur-xs">
                      <Film className="h-3 w-3 text-blue-700" />
                      Demo Video
                    </span>
                  </div>
                </div>

                {/* Booth Body */}
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="mb-2.5">
                      <span className="inline-block max-w-full truncate rounded-full border border-blue-200/80 bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-800">
                        {project.topicTag}
                      </span>
                    </div>

                    <h2 className="font-editorial line-clamp-2 text-lg font-bold leading-snug text-[#0f2942] transition group-hover:text-blue-700">
                      {project.projectTitle}
                    </h2>

                    <div className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                      <Users className="h-3.5 w-3.5 shrink-0 text-blue-700" />
                      <span className="truncate">{project.teamName}</span>
                      <span className="text-slate-300">•</span>
                      <span className="shrink-0 font-medium text-slate-500">
                        {project.members.length}{' '}
                        {project.members.length === 1 ? 'Member' : 'Members'}
                      </span>
                    </div>

                    <p className="mt-2.5 line-clamp-3 text-xs leading-relaxed text-slate-600">
                      {project.abstract}
                    </p>
                  </div>

                  {/* Card Footer */}
                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5">
                    <span className="truncate text-xs font-medium text-slate-500">
                      {project.mentorName ? `Guide: ${project.mentorName}` : 'Poster & Video Booth'}
                    </span>

                    <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-[#0f2942] transition group-hover:translate-x-0.5 group-hover:text-blue-700">
                      <span>Enter Room</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </section>
      )}

      <ShareModal
        isOpen={shareOpen}
        onClose={() => setShareOpen(false)}
        sharePath="/"
        title={settings.title}
        subtitle={settings.subtitle}
        exhibitionTitle={settings.title}
      />
    </div>
  );
}
