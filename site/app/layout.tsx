import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/alexandria';
import './globals.css';
import { person } from '@/content';
import { SHARE, SITE, description, titleOf } from '@/lib/seo';


export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: titleOf(null),
  description,
  alternates: { canonical: SITE },
  openGraph: {
    type: 'website',
    url: SITE,
    siteName: person.name,
    title: titleOf(null),
    description,
    // Chat apps remember a picture by its address, so give a new picture a new name.
    images: [{ url: SHARE, width: 1200, height: 630, alt: 'A swimming pool from above, with Essam’s projects floating in it' }],
  },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = { themeColor: '#16131e' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="night" suppressHydrationWarning>
      <head>
        {/* Runs before the first paint, so the chosen theme never flashes. */}
        <script dangerouslySetInnerHTML={{ __html: "try{document.documentElement.dataset.theme=localStorage.getItem('theme')==='day'?'day':'night'}catch(e){}" }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
