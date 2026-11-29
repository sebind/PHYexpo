import type { Metadata } from 'next';
import { Navbar } from '@/components/Navbar';
import { getSettings } from '@/lib/catalog';
import { SITE_URL, withSiteUrl } from '@/lib/paths';
import './globals.css';

export function generateMetadata(): Metadata {
  const settings = getSettings();
  const ogImage = withSiteUrl('/media/og-banner.png');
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
    openGraph: {
      title: settings.title,
      description,
      type: 'website',
      images: [{ url: ogImage, width: 1200, height: 630, alt: settings.title }],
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
        <Navbar settings={settings} />
        <main className="flex-1">{children}</main>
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
