import type { Metadata, Viewport } from 'next';
import { Navbar } from '@/components/Navbar';
import { getSettings } from '@/lib/catalog';
import { SITE_URL, withSiteUrl } from '@/lib/paths';
import './globals.css';

export const viewport: Viewport = {
  themeColor: '#0f2942',
  width: 'device-width',
  initialScale: 1,
};

export function generateMetadata(): Metadata {
  const settings = getSettings();
  const ogImage = withSiteUrl('/media/og-banner.png');
  const pageUrl = withSiteUrl('/');
  const description = [settings.subtitle, settings.department, settings.institution]
    .filter(Boolean)
    .join(' • ');
  return {
    metadataBase: new URL(SITE_URL || 'http://localhost:3000'),
    title: {
      default: settings.title,
      template: `%s | ${settings.title}`,
    },
    description,
    ...(SITE_URL ? { alternates: { canonical: pageUrl } } : {}),
    openGraph: {
      title: settings.title,
      description,
      siteName: settings.title,
      url: pageUrl,
      type: 'website',
      images: [{ url: ogImage, width: 1200, height: 630, alt: settings.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: settings.title,
      description,
      images: [ogImage],
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = getSettings();

  return (
    <html lang="en">
      <body className="exhibition-bg flex min-h-screen flex-col text-slate-900 antialiased selection:bg-blue-100 selection:text-[#0f2942]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[#0f2942] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white focus:shadow-lg"
        >
          Skip to main content
        </a>
        <Navbar settings={settings} />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <footer className="mt-20 border-t border-slate-200 bg-white/90 py-7 text-center text-xs text-slate-500">
          <div className="mx-auto max-w-7xl px-4">
            <span className="font-semibold text-[#0f2942]">{settings.title}</span>
            {settings.department && (
              <>
                <span className="mx-2 text-slate-300">|</span>
                <span>{settings.department}</span>
              </>
            )}
            {settings.institution && (
              <>
                <span className="mx-2 text-slate-300">|</span>
                <span>{settings.institution}</span>
              </>
            )}
          </div>
        </footer>
      </body>
    </html>
  );
}
