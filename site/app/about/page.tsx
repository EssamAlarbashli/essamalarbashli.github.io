import type { Metadata } from 'next';
import { App } from '@/components/App';
import { JsonLd } from '@/components/JsonLd';
import { about } from '@/content';
import { SHARE, SITE, personData, titleOf } from '@/lib/seo';

const url = `${SITE}about/`;
const title = titleOf('about');

export const metadata: Metadata = {
  title,
  description: about.body,
  alternates: { canonical: url },
  openGraph: { type: 'profile', url, title, description: about.body, images: [SHARE] },
};

export default function AboutPage() {
  return (
    <>
      <JsonLd data={[{ '@type': 'ProfilePage', '@id': url, url, name: title, mainEntity: { '@id': personData['@id'] } }, personData]} />
      <App initial="about" />
    </>
  );
}
