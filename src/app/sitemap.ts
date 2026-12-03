import type { MetadataRoute } from 'next';
import { getAllProjects } from '@/lib/catalog';
import { SITE_URL, withSiteUrl } from '@/lib/paths';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = SITE_URL || 'http://localhost:3000';
  const toUrl = (path: string) => {
    if (SITE_URL) return withSiteUrl(path);
    return `${baseUrl}${path.startsWith('/') ? path : `/${path}`}`;
  };

  const projects = getAllProjects();

  return [
    {
      url: toUrl('/'),
      changeFrequency: 'weekly',
      priority: 1,
    },
    ...projects.map((project) => ({
      url: toUrl(`/projects/${project.slug}/`),
      changeFrequency: 'weekly' as const,
      priority: 0.85,
    })),
  ];
}
