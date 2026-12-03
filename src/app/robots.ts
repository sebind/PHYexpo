import type { MetadataRoute } from 'next';
import { SITE_URL, withSiteUrl } from '@/lib/paths';

export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
  const sitemapUrl = SITE_URL ? withSiteUrl('/sitemap.xml') : undefined;
  return {
    rules: {
      userAgent: '*',
      allow: '/',
    },
    ...(sitemapUrl ? { sitemap: sitemapUrl } : {}),
  };
}
