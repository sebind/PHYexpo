import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProjectRoomClient } from '@/components/ProjectRoomClient';
import { getAllProjects, getProjectBySlug, getSettings } from '@/lib/catalog';
import { formatTeamLabel, SITE_URL, withSiteUrl } from '@/lib/paths';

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
  const cleanAbstract = project.abstract.replace(/\s+/g, ' ').trim();
  const description = `${formatTeamLabel(project.teamName)} • ${cleanAbstract.slice(0, 180)}${
    cleanAbstract.length > 180 ? '...' : ''
  }`;
  const pageUrl = withSiteUrl(`/projects/${project.slug}/`);
  const ogImageUrl =
    project.posterType === 'image'
      ? withSiteUrl(project.posterUrl)
      : withSiteUrl('/media/og-banner.png');

  return {
    title: fullTitle,
    description,
    ...(SITE_URL ? { alternates: { canonical: pageUrl } } : {}),
    openGraph: {
      title: `${fullTitle} | ${settings.title}`,
      description,
      siteName: settings.title,
      url: pageUrl,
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
  const allProjects = getAllProjects();
  const currentIndex = allProjects.findIndex((p) => p.slug === slug);
  const project = currentIndex >= 0 ? allProjects[currentIndex] : undefined;
  if (!project) {
    notFound();
  }

  const prevProject =
    currentIndex > 0
      ? {
          slug: allProjects[currentIndex - 1].slug,
          boothNumber: allProjects[currentIndex - 1].boothNumber,
          projectTitle: allProjects[currentIndex - 1].projectTitle,
        }
      : null;
  const nextProject =
    currentIndex < allProjects.length - 1
      ? {
          slug: allProjects[currentIndex + 1].slug,
          boothNumber: allProjects[currentIndex + 1].boothNumber,
          projectTitle: allProjects[currentIndex + 1].projectTitle,
        }
      : null;

  const settings = getSettings();
  return (
    <ProjectRoomClient
      project={project}
      settings={settings}
      prevProject={prevProject}
      nextProject={nextProject}
    />
  );
}
