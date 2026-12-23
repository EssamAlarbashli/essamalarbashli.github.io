import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/alexandria';
import './globals.css';

const description =
  'Full-stack developer and UI/UX designer in Algiers. Websites with admin panels, designed in Figma and built with React and Next.js, in English and Arabic.';
const url = 'https://nightraven20x.github.io/essam-portfolio/';

export const metadata: Metadata = {
  title: 'Essam Alarbashli',
  description,
  alternates: { canonical: url },
  openGraph: {
    type: 'website',
    url,
    title: 'Essam Alarbashli, full-stack developer and UI/UX designer',
    description,
    // Chat apps remember a picture by its address, so give a new picture a new name.
    images: [{ url: `${url}img/pool-preview.jpg`, width: 1200, height: 630, alt: 'A swimming pool from above, with Essam’s projects floating in it' }],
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
