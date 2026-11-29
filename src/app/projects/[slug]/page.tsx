import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProjectRoomClient } from '@/components/ProjectRoomClient';
import { getAllProjects, getProjectBySlug, getSettings } from '@/lib/catalog';
import { formatTeamLabel, withSiteUrl } from '@/lib/paths';

export function generateStaticParams() {
  return getAllProjects().map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  const settings = getSettings();

  if (!project) {
    return {
      title: 'Project Exhibition Room',
      description: settings.subtitle,
    };
  }

  const boothPrefix = `Booth #${String(project.boothNumber).padStart(2, '0')} — `;
  const fullTitle = `${boothPrefix}${project.projectTitle}`;
  const description = `${formatTeamLabel(project.teamName)} • ${project.abstract.slice(0, 180)}${
    project.abstract.length > 180 ? '...' : ''
  }`;
  const ogImageUrl =
    project.posterType === 'image'
      ? withSiteUrl(project.posterUrl)
      : withSiteUrl('/media/og-banner.png');

  return {
    title: fullTitle,
    description,
    openGraph: {
      title: `${fullTitle} | ${settings.title}`,
      description,
      type: 'article',
      images: [{ url: ogImageUrl, alt: project.projectTitle }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${fullTitle} | ${settings.title}`,
      description,
      images: [ogImageUrl],
    },
  };
}

export default async function ProjectRoomPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) {
    notFound();
  }

  const settings = getSettings();
  return <ProjectRoomClient project={project} settings={settings} />;
}
